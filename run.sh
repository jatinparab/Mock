#!/usr/bin/env bash
set -euo pipefail

HOST="${ASKRIA_HOST:-127.0.0.1}"
PORT="${ASKRIA_PORT:-8000}"
URL="http://${HOST}:${PORT}"

echo "Starting AskRIA at ${URL}"
exec python3 server.py --host "${HOST}" --port "${PORT}"
