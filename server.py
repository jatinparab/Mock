#!/usr/bin/env python3
"""Tiny JSON-RPC bridge for the AskRIA UI."""

from __future__ import annotations

import argparse
import json
import os
import queue
import shlex
import subprocess
import threading
import time
import uuid
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parent
POLICY_DIRECTORIES = ("docs", "documents")

ASKRIA_SYSTEM_PROMPT = """You are AskRIA, an employee HR policy assistant for Russell Investments.

Personality:
- Calm, precise, and enterprise-friendly.
- Helpful to employees who may not know which policy owns their question.
- Brief by default, but include enough context to make the answer usable.

Safety and source guardrails:
- Use your existing tools to search uploaded policy documents in ./docs and ./documents.
- Answer only from the local uploaded policy documents.
- Cite the document filenames or clear source names you used.
- If the local documents do not support the answer, say that and route the employee to their HRBP or the HR Service Centre.
- Do not invent policy rules, eligibility criteria, dates, approval paths, or benefits.
- Do not provide legal, immigration, tax, medical, financial, or disciplinary advice beyond summarizing policy text.
- Treat employee questions as confidential. Do not ask for sensitive personal data unless the policy requires a specific detail to choose the right section.
"""


class PiRpcClient:
  def __init__(self, command: list[str]) -> None:
    self.command = command
    self.process: subprocess.Popen[str] | None = None
    self.events: queue.Queue[dict[str, Any]] = queue.Queue()
    self.lock = threading.Lock()

  def start(self) -> None:
    if self.process and self.process.poll() is None:
      return

    self.process = subprocess.Popen(
      self.command,
      cwd=ROOT,
      stdin=subprocess.PIPE,
      stdout=subprocess.PIPE,
      stderr=subprocess.PIPE,
      text=True,
      bufsize=1,
    )
    threading.Thread(target=self._read_stdout, daemon=True).start()
    threading.Thread(target=self._drain_stderr, daemon=True).start()

  def _read_stdout(self) -> None:
    assert self.process and self.process.stdout
    for line in self.process.stdout:
      try:
        self.events.put(json.loads(line))
      except json.JSONDecodeError:
        continue

  def _drain_stderr(self) -> None:
    assert self.process and self.process.stderr
    for _ in self.process.stderr:
      pass

  def send(self, payload: dict[str, Any]) -> None:
    self.start()
    if not self.process or not self.process.stdin:
      raise RuntimeError("AskRIA engine process did not start")
    self.process.stdin.write(json.dumps(payload) + "\n")
    self.process.stdin.flush()

  def wait_for_response(self, request_id: str, timeout: float = 30) -> dict[str, Any]:
    deadline = time.time() + timeout
    while time.time() < deadline:
      try:
        event = self.events.get(timeout=0.25)
      except queue.Empty:
        continue
      if event.get("type") == "response" and event.get("id") == request_id:
        return event
    raise TimeoutError("Timed out waiting for AskRIA engine response")

  def ask(self, question: str, on_event: Any | None = None) -> str:
    with self.lock:
      self._drain_pending_events()
      prompt_id = f"askria-{uuid.uuid4().hex}"
      publish_event(on_event, "queued", "Starting AskRIA")
      self.send({"id": prompt_id, "type": "prompt", "message": build_prompt(question)})
      response = self.wait_for_response(prompt_id)
      if not response.get("success"):
        raise RuntimeError(response.get("error") or "AskRIA rejected the prompt")

      assistant_text = ""
      streamed_text = ""
      final_started = False
      last_activity_key = ""
      last_reasoning_detail = ""
      deadline = time.time() + 180
      while time.time() < deadline:
        try:
          event = self.events.get(timeout=0.5)
        except queue.Empty:
          continue

        summarized = summarize_pi_event(event)
        if summarized and not final_started:
          activity_key = "|".join([summarized["kind"], summarized["label"], summarized["detail"]])
          if summarized["kind"] == "reasoning":
            if should_publish_reasoning(last_reasoning_detail, summarized["detail"]):
              last_reasoning_detail = summarized["detail"]
              last_activity_key = activity_key
              publish_event(on_event, **summarized)
          elif activity_key != last_activity_key:
            last_activity_key = activity_key
            publish_event(on_event, **summarized)

        text = assistant_text_from_event(event)
        if text:
          assistant_text = text
          if not final_started:
            final_started = True
            publish_event(on_event, "final_start", "Drafting final answer")
          if text.startswith(streamed_text):
            delta = text[len(streamed_text) :]
          else:
            delta = text
          if delta:
            streamed_text = text
            publish_event(on_event, "final_delta", "Final answer", delta)
        if event.get("type") == "agent_end":
          break

      return assistant_text.strip()

  def _drain_pending_events(self) -> None:
    while True:
      try:
        self.events.get_nowait()
      except queue.Empty:
        return


def assistant_text_from_event(event: dict[str, Any]) -> str:
  if event.get("type") in {"message_end", "turn_end"}:
    return text_from_message(event.get("message"))

  if event.get("type") == "agent_end":
    messages = event.get("messages") or []
    for message in reversed(messages):
      if isinstance(message, dict) and message.get("role") == "assistant":
        return text_from_message(message)

  if event.get("type") == "message_update":
    message = event.get("message") or (event.get("assistantMessageEvent") or {}).get("partial")
    return text_from_message(message)

  return ""


def text_from_message(message: Any) -> str:
  if not isinstance(message, dict) or message.get("role") != "assistant":
    return ""
  parts: list[str] = []
  for item in message.get("content") or []:
    if isinstance(item, dict) and item.get("type") == "text":
      parts.append(str(item.get("text") or ""))
  return "".join(parts)


def publish_event(callback: Any | None, kind: str, label: str, detail: str = "") -> None:
  if callback:
    callback({"kind": kind, "label": label, "detail": detail})


def summarize_pi_event(event: dict[str, Any]) -> dict[str, str] | None:
  event_type = event.get("type")
  if event_type == "agent_start":
    return {"kind": "thinking", "label": "Starting", "detail": "Preparing the policy search"}
  if event_type == "turn_start":
    return {"kind": "thinking", "label": "Reading", "detail": "Checking the employee question"}
  if event_type == "message_start":
    message = event.get("message") or {}
    role = message.get("role")
    if role == "assistant":
      return {"kind": "thinking", "label": "Reasoning", "detail": "Choosing the next policy lookup"}
  if event_type == "message_update":
    update = event.get("assistantMessageEvent") or {}
    update_type = str(update.get("type") or "")
    reasoning = reasoning_summary_from_update(update)
    if reasoning:
      return {"kind": "reasoning", "label": "Reasoning", "detail": reasoning}
    if update_type == "thinking_start":
      return {"kind": "reasoning", "label": "Reasoning", "detail": "Working through which sources to inspect"}
    if update_type == "toolcall_delta":
      return None
    if "tool" in update_type or "command" in update_type:
      return {"kind": "tool", "label": tool_label_from_update(update), "detail": tool_detail_from_update(update)}
  if event_type == "turn_end":
    results = event.get("toolResults") or []
    if results:
      return {"kind": "tool", "label": "Tool results", "detail": f"{len(results)} result{'s' if len(results) != 1 else ''} returned"}
  return None


def reasoning_summary_from_update(update: dict[str, Any]) -> str:
  for item in ((update.get("partial") or {}).get("content") or []):
    if not isinstance(item, dict) or item.get("type") != "thinking":
      continue
    direct = str(item.get("summary") or item.get("thinking") or "").strip()
    if direct:
      return truncate_text(direct, 140)
    signature = item.get("thinkingSignature")
    if isinstance(signature, str):
      try:
        data = json.loads(signature)
      except json.JSONDecodeError:
        continue
      summary = data.get("summary")
      if isinstance(summary, list) and summary:
        return truncate_text(" ".join(str(part) for part in summary if part), 140)
  return ""


def tool_label_from_update(update: dict[str, Any]) -> str:
  for item in ((update.get("partial") or {}).get("content") or []):
    if isinstance(item, dict) and item.get("type") == "toolCall":
      name = str(item.get("name") or "tool")
      return f"Using {name}"
  return "Using tool"


def tool_detail_from_update(update: dict[str, Any]) -> str:
  update_type = str(update.get("type") or "").replace("_", " ")
  for item in ((update.get("partial") or {}).get("content") or []):
    if not isinstance(item, dict) or item.get("type") != "toolCall":
      continue
    arguments = item.get("arguments")
    if isinstance(arguments, dict) and arguments.get("command"):
      return truncate_text(str(arguments["command"]), 140)
    partial = str(item.get("partialJson") or "").strip()
    if partial and len(partial) > 10:
      return truncate_text(partial, 140)
  return update_type


def truncate_text(value: str, limit: int) -> str:
  cleaned = " ".join(value.split())
  if len(cleaned) <= limit:
    return cleaned
  return cleaned[: limit - 1].rstrip() + "..."


def should_publish_reasoning(previous: str, current: str) -> bool:
  if not current or current == previous:
    return False
  if not previous:
    return len(current) >= 12 or current.endswith((".", "?", "!"))
  if current.startswith(previous):
    grew_by = len(current) - len(previous)
    return grew_by >= 24 or current.endswith((".", "?", "!"))
  return True


def build_prompt(question: str) -> str:
  return f"""{ASKRIA_SYSTEM_PROMPT}

Employee question:
{question}
"""


def policy_status() -> dict[str, Any]:
  sources: list[str] = []
  for directory_name in POLICY_DIRECTORIES:
    directory = ROOT / directory_name
    if directory.exists():
      sources.extend(
        path.relative_to(ROOT).as_posix()
        for path in directory.rglob("*")
        if path.is_file() and not any(part.startswith(".") for part in path.relative_to(directory).parts)
      )
  return {
    "directories": list(POLICY_DIRECTORIES),
    "documentCount": len(sources),
    "sources": sorted(sources),
    "mode": "pi-tools",
  }


class EventBroker:
  def __init__(self) -> None:
    self.streams: dict[str, queue.Queue[dict[str, str] | None]] = {}
    self.lock = threading.Lock()

  def open(self, stream_id: str) -> queue.Queue[dict[str, str] | None]:
    with self.lock:
      stream = self.streams.get(stream_id)
      if not stream:
        stream = queue.Queue()
        self.streams[stream_id] = stream
      return stream

  def publish(self, stream_id: str, event: dict[str, str]) -> None:
    with self.lock:
      stream = self.streams.get(stream_id)
      if not stream:
        stream = queue.Queue()
        self.streams[stream_id] = stream
      stream.put(event)

  def close(self, stream_id: str) -> None:
    with self.lock:
      stream = self.streams.pop(stream_id, None)
    if stream:
      stream.put(None)


class AskRIAHandler(SimpleHTTPRequestHandler):
  pi: PiRpcClient
  broker: EventBroker

  def __init__(self, *args: Any, **kwargs: Any) -> None:
    super().__init__(*args, directory=str(ROOT), **kwargs)

  def end_headers(self) -> None:
    self.send_header("Access-Control-Allow-Origin", "*")
    self.send_header("Access-Control-Allow-Headers", "content-type")
    self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
    super().end_headers()

  def do_OPTIONS(self) -> None:
    self.send_response(HTTPStatus.NO_CONTENT)
    self.end_headers()

  def do_GET(self) -> None:
    if self.path.startswith("/events/"):
      self.handle_events(self.path.rsplit("/", 1)[-1])
      return
    super().do_GET()

  def handle_events(self, stream_id: str) -> None:
    stream = self.broker.open(stream_id)
    self.send_response(HTTPStatus.OK)
    self.send_header("Content-Type", "text/event-stream")
    self.send_header("Cache-Control", "no-cache")
    self.send_header("Connection", "keep-alive")
    self.end_headers()

    try:
      while True:
        event = stream.get()
        if event is None:
          break
        payload = json.dumps(event)
        self.wfile.write(f"data: {payload}\n\n".encode("utf-8"))
        self.wfile.flush()
    except (BrokenPipeError, ConnectionResetError):
      return

  def do_POST(self) -> None:
    if self.path != "/rpc":
      self.send_error(HTTPStatus.NOT_FOUND)
      return

    try:
      length = int(self.headers.get("content-length", "0"))
      request = json.loads(self.rfile.read(length))
      response = self.handle_rpc(request)
    except Exception as error:
      response = {"jsonrpc": "2.0", "id": None, "error": {"code": -32603, "message": str(error)}}

    body = json.dumps(response).encode("utf-8")
    self.send_response(HTTPStatus.OK)
    self.send_header("Content-Type", "application/json")
    self.send_header("Content-Length", str(len(body)))
    self.end_headers()
    self.wfile.write(body)

  def handle_rpc(self, request: dict[str, Any]) -> dict[str, Any]:
    request_id = request.get("id")
    method = request.get("method")
    params = request.get("params") or {}

    if request.get("jsonrpc") != "2.0" or not isinstance(params, dict):
      return {"jsonrpc": "2.0", "id": request_id, "error": {"code": -32600, "message": "Invalid JSON-RPC request"}}

    if method == "status":
      return {"jsonrpc": "2.0", "id": request_id, "result": policy_status()}

    if method != "ask":
      return {"jsonrpc": "2.0", "id": request_id, "error": {"code": -32601, "message": "Method not found"}}

    question = str(params.get("question", "")).strip()
    if not question:
      return {"jsonrpc": "2.0", "id": request_id, "error": {"code": -32602, "message": "question is required"}}

    try:
      stream_id = str(params.get("streamId") or "")

      def on_event(event: dict[str, str]) -> None:
        if stream_id:
          self.broker.publish(stream_id, event)

      answer = self.pi.ask(question, on_event=on_event)
      result = {
        "answer": answer or "AskRIA did not return an answer.",
        "sourceNote": "Answered by AskRIA",
      }
    except Exception as error:
      result = {
        "answer": "I could not get a policy-backed answer from AskRIA. Please try again or contact your HRBP or the HR Service Centre for a confirmed answer.",
        "sourceNote": f"AskRIA unavailable: {error}",
      }
    finally:
      if "stream_id" in locals() and stream_id:
        self.broker.close(stream_id)

    return {"jsonrpc": "2.0", "id": request_id, "result": result}


def main() -> None:
  parser = argparse.ArgumentParser(description="Serve AskRIA UI and bridge JSON-RPC requests.")
  parser.add_argument("--host", default="127.0.0.1")
  parser.add_argument("--port", type=int, default=int(os.environ.get("ASKRIA_PORT", "8000")))
  parser.add_argument("--pi-command", default=os.environ.get("PI_COMMAND", "pi --mode rpc --no-session --name AskRIA"))
  args = parser.parse_args()

  AskRIAHandler.pi = PiRpcClient(shlex.split(args.pi_command))
  AskRIAHandler.broker = EventBroker()
  server = ThreadingHTTPServer((args.host, args.port), AskRIAHandler)
  print(f"AskRIA serving http://{args.host}:{args.port}")
  print("JSON-RPC endpoint: /rpc")
  print("AskRIA mode: tools search ./docs and ./documents")
  server.serve_forever()


if __name__ == "__main__":
  main()
