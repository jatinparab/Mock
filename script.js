const chatStream = document.querySelector("#chatStream");
const form = document.querySelector("#chatForm");
const input = document.querySelector("#questionInput");
const promptButtons = document.querySelectorAll("[data-question]");
const navButtons = document.querySelectorAll("[data-tab]");
const profileButton = document.querySelector("#profileButton");
const profileMenu = document.querySelector("#profileMenu");
const chatPanel = document.querySelector(".chat");
const workspace = document.querySelector(".workspace");
const historyToggle = document.querySelector("#historyToggle");

let activeDocumentId = "parental-leave";
let adminCharts = [];
const faqAnalytics = [
  {
    question: "Am I eligible for parental leave?",
    asked: 126,
    frequency: "28%",
    answered: 119,
    unanswered: 7,
    trend: "+14%",
    source: "Parental Leave Policy",
  },
  {
    question: "How long do I have to submit expenses?",
    asked: 94,
    frequency: "21%",
    answered: 87,
    unanswered: 7,
    trend: "+8%",
    source: "Expense Reimbursement Policy",
  },
  {
    question: "What approvals are needed for business travel?",
    asked: 73,
    frequency: "16%",
    answered: 66,
    unanswered: 7,
    trend: "+5%",
    source: "Business Travel Policy",
  },
  {
    question: "What should I complete during onboarding?",
    asked: 61,
    frequency: "14%",
    answered: 59,
    unanswered: 2,
    trend: "-3%",
    source: "New Joiner Handbook",
  },
];
let documents = [
  {
    id: "parental-leave",
    title: "Parental Leave Policy",
    owner: "HR Benefits",
    category: "Benefits",
    status: "Published",
    updated: "2026-06-02",
    fileName: "parental-leave-policy.pdf",
    fileType: "PDF",
    size: "214 KB",
    freshness: "Current",
    summary:
      "Eligibility, notice period, caregiver definitions, supporting documents, and application steps for parental leave.",
    content:
      "Parental leave eligibility depends on employment category, continuous service period, and caregiver type. Employees should submit expected leave dates, required supporting documents, and manager notification before the policy deadline.",
  },
  {
    id: "expense-policy",
    title: "Expense Reimbursement Policy",
    owner: "Finance Ops",
    category: "Expense and Travel",
    status: "Published",
    updated: "2026-05-18",
    fileName: "expense-reimbursement-policy.pdf",
    fileType: "PDF",
    size: "188 KB",
    freshness: "Review soon",
    summary: "Rules for receipts, business purpose, approval flow, reimbursement windows, and excluded expenses.",
    content:
      "Expense claims require itemized receipts, a clear business purpose, and approval before reimbursement. Claims should be submitted within the policy window and may be rejected if documentation is incomplete.",
  },
  {
    id: "travel-policy",
    title: "Business Travel Policy",
    owner: "People Operations",
    category: "Expense and Travel",
    status: "Published",
    updated: "2026-04-27",
    fileName: "business-travel-policy.pdf",
    fileType: "PDF",
    size: "241 KB",
    freshness: "Current",
    summary: "Pre-approval requirements, booking channels, travel classes, hotel limits, and post-trip claims.",
    content:
      "Business travel requires manager approval before booking. Employees should use approved channels where required, retain receipts, and submit travel-related expenses after the trip.",
  },
  {
    id: "new-joiner",
    title: "New Joiner Handbook",
    owner: "HR Service Centre",
    category: "Onboarding",
    status: "Draft",
    updated: "2026-06-10",
    fileName: "new-joiner-handbook.docx",
    fileType: "DOCX",
    size: "312 KB",
    freshness: "Current",
    summary: "First-week tasks, mandatory training, benefits timelines, workplace systems, and policy orientation.",
    content:
      "New joiners should complete HR profile setup, payroll details, mandatory training, policy acknowledgement, and benefits enrollment checks during onboarding.",
  },
  {
    id: "conduct",
    title: "Code of Conduct",
    owner: "Compliance",
    category: "Code of Conduct",
    status: "Published",
    updated: "2026-03-14",
    fileName: "code-of-conduct.pdf",
    fileType: "PDF",
    size: "426 KB",
    freshness: "Review soon",
    summary: "Expected workplace behavior, conflict disclosures, reporting channels, and ethics guidance.",
    content:
      "The Code of Conduct defines expected behavior, reporting responsibilities, conflict disclosure requirements, and escalation channels for sensitive workplace concerns.",
  },
  {
    id: "performance-guidelines",
    title: "Performance Management Guidelines",
    owner: "Talent Team",
    category: "Talent and Performance Management",
    status: "Published",
    updated: "2026-05-29",
    fileName: "performance-management-guidelines.pdf",
    fileType: "PDF",
    size: "276 KB",
    freshness: "Current",
    summary: "Goal setting, review cycles, manager check-ins, calibration, and development planning guidance.",
    content:
      "Performance management guidance covers goal setting, mid-year check-ins, year-end review expectations, feedback quality, and manager responsibilities during review cycles.",
  },
  {
    id: "career-mobility",
    title: "Internal Mobility Policy",
    owner: "Talent Team",
    category: "Talent and Performance Management",
    status: "Published",
    updated: "2026-04-08",
    fileName: "internal-mobility-policy.pdf",
    fileType: "PDF",
    size: "163 KB",
    freshness: "Current",
    summary: "Internal role eligibility, manager notification timing, application process, and transfer expectations.",
    content:
      "Internal mobility policy explains eligibility for open roles, manager notification expectations, interview process guidance, and transition planning after an accepted transfer.",
  },
];

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return entities[char];
  });
}

function scrollToBottom() {
  chatStream.scrollTop = chatStream.scrollHeight;
}

function clearEmptyState() {
  const emptyState = document.querySelector("#emptyState");
  if (emptyState) {
    emptyState.remove();
  }
}

function setActiveTab(tab) {
  navButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === tab);
  });
}

function prepareChatForQuestion() {
  setActiveTab("chat");
  document.body.classList.remove("page-scroll");
  document.querySelector(".app-frame").classList.remove("page-scroll-frame");
  chatPanel.classList.remove("admin-mode", "utility-mode");
  workspace.classList.remove("admin-workspace");
  if (chatStream.querySelector(".tab-panel, .sources-screen, .admin-screen")) {
    chatStream.innerHTML = "";
  }
  clearEmptyState();
}

function renderUserMessage(question) {
  prepareChatForQuestion();
  const message = document.createElement("article");
  message.className = "message question";
  message.innerHTML = `<p>${escapeHtml(question)}</p>`;
  chatStream.append(message);
  scrollToBottom();
}

function renderTyping() {
  const typing = document.createElement("article");
  typing.className = "message typing";
  typing.setAttribute("aria-label", "AskRIA is searching policy documents");
  typing.innerHTML = "<span></span><span></span><span></span>";
  chatStream.append(typing);
  scrollToBottom();
  return typing;
}

function renderPlainAnswer(data) {
  const answer = document.createElement("article");
  answer.className = "message answer";
  const rendered = renderMarkdown(data.answer || "AskRIA did not return an answer.");
  answer.innerHTML = `
    <div class="markdown-body">${rendered}</div>
    <p class="source-note">${escapeHtml(data.sourceNote || "Answered by AskRIA")}</p>
  `;
  chatStream.append(answer);
  scrollToBottom();
}

function renderMarkdown(value) {
  const raw = window.marked ? marked.parse(value) : escapeHtml(value);
  return window.DOMPurify ? DOMPurify.sanitize(raw) : raw;
}

function createStreamingAnswer() {
  const answer = document.createElement("article");
  answer.className = "message answer streaming-answer";
  answer.innerHTML = `
    <div class="markdown-body"></div>
    <p class="source-note">Streaming from AskRIA</p>
  `;
  chatStream.append(answer);
  scrollToBottom();
  return answer;
}

function updateStreamingAnswer(answer, text, sourceNote = "Answered by AskRIA") {
  answer.classList.toggle("streaming-answer", sourceNote === "Streaming from AskRIA");
  const body = answer.querySelector(".markdown-body");
  const note = answer.querySelector(".source-note");
  if (body) {
    body.innerHTML = renderMarkdown(text || "");
  }
  if (note) {
    note.textContent = sourceNote;
  }
  scrollToBottom();
}

function renderActivityPanel() {
  const panel = document.createElement("article");
  panel.className = "activity-panel";
  panel.setAttribute("aria-label", "AskRIA activity");
  panel.innerHTML = `
    <div class="activity-head">
      <span>AskRIA is working</span>
      <small>live</small>
    </div>
    <div class="activity-events"></div>
  `;
  chatStream.append(panel);
  scrollToBottom();
  return panel;
}

function addActivityEvent(panel, event) {
  const events = panel.querySelector(".activity-events");
  if (!events) return;
  const item = document.createElement("div");
  item.className = `activity-event ${event.kind || "thinking"}`;
  item.innerHTML = `
    <span></span>
    <div>
      <strong>${escapeHtml(event.label || "Working")}</strong>
      <small>${escapeHtml(event.detail || "")}</small>
    </div>
  `;
  events.append(item);
  while (events.children.length > 3) {
    events.firstElementChild.remove();
  }
  [...events.children].forEach((child, index, children) => {
    child.style.opacity = String(0.46 + (index + 1) / children.length * 0.42);
  });
  scrollToBottom();
}

async function askPolicyServer(question, streamId) {
  const response = await fetch("/rpc", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: `askria-${Date.now()}`,
      method: "ask",
      params: { question, streamId },
    }),
  });

  if (!response.ok) {
    throw new Error("Policy server request failed");
  }

  const payload = await response.json();
  if (payload.error) {
    throw new Error(payload.error.message || "Policy server returned an error");
  }

  return payload.result;
}

async function askQuestion(question) {
  const trimmed = question.trim();
  if (!trimmed) return;

  input.value = "";
  renderUserMessage(trimmed);
  const activityPanel = renderActivityPanel();
  const streamId = `askria-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const events = new EventSource(`/events/${streamId}`);
  let finalText = "";
  let streamingAnswer = null;

  events.onmessage = (message) => {
    const event = JSON.parse(message.data);
    if (event.kind === "final_start") {
      activityPanel.remove();
      streamingAnswer = createStreamingAnswer();
      return;
    }
    if (event.kind === "final_delta") {
      if (!streamingAnswer) {
        activityPanel.remove();
        streamingAnswer = createStreamingAnswer();
      }
      finalText += event.detail || "";
      updateStreamingAnswer(streamingAnswer, finalText, "Streaming from AskRIA");
      return;
    }
    if (activityPanel.isConnected) {
      addActivityEvent(activityPanel, event);
    }
  };

  try {
    const result = await askPolicyServer(trimmed, streamId);
    events.close();
    activityPanel.remove();
    if (streamingAnswer) {
      updateStreamingAnswer(streamingAnswer, result.answer || finalText || "AskRIA did not return an answer.", result.sourceNote || "Answered by AskRIA");
    } else {
      renderPlainAnswer(result);
    }
  } catch (error) {
    events.close();
    activityPanel.remove();
    if (streamingAnswer) {
      updateStreamingAnswer(streamingAnswer, finalText || "AskRIA stopped before returning a complete answer.", "AskRIA bridge error");
    } else {
      renderPlainAnswer({
        answer: "AskRIA is not available right now. Start the Python server and try again.",
        sourceNote: error.message || "Request failed",
      });
    }
  }
}

function showTab(tab) {
  setActiveTab(tab);
  chatPanel.classList.toggle("admin-mode", tab === "admin");
  chatPanel.classList.toggle("utility-mode", tab !== "chat");
  workspace.classList.toggle("admin-workspace", tab === "admin");
  document.body.classList.toggle("page-scroll", tab === "admin");
  document.querySelector(".app-frame").classList.toggle("page-scroll-frame", tab === "admin");
  chatStream.innerHTML = "";

  if (tab === "chat") {
    chatStream.innerHTML = `
      <section class="empty-state" id="emptyState">
        <span>AskRIA</span>
        <h1>Ask a policy question.</h1>
        <p>Searches HR policies and documents, then answers with citations.</p>
        <div class="quick-prompts">
          <button type="button" data-question="Am I eligible for parental leave as a new joiner?">Parental leave eligibility</button>
          <button type="button" data-question="Can I claim relocation or travel expenses?">Expense rules</button>
          <button type="button" data-question="What should I complete during onboarding?">Onboarding requirements</button>
        </div>
      </section>
    `;
    chatStream.querySelectorAll("[data-question]").forEach((button) => {
      button.addEventListener("click", () => askQuestion(button.dataset.question));
    });
    return;
  }

  if (tab === "admin") {
    renderAdmin();
    return;
  }

  if (tab === "sources") {
    renderSourceFolders();
  }
}

function getSourceCategories() {
  const categoryMap = documents.reduce((map, document) => {
    if (!map.has(document.category)) {
      map.set(document.category, []);
    }
    map.get(document.category).push(document);
    return map;
  }, new Map());

  return [...categoryMap.entries()]
    .map(([name, categoryDocuments]) => ({
      id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
      name,
      documents: categoryDocuments,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function renderSourceFolders() {
  const categories = getSourceCategories();
  chatStream.innerHTML = `
    <section class="sources-screen" aria-label="Source policy folders">
      <div class="sources-head">
        <div>
          <span>Sources</span>
          <h1>Policy library</h1>
          <p>Browse the policy categories AskRIA can cite from. Double-click a folder to open its policies.</p>
        </div>
        <div class="source-count">
          <strong>${documents.length}</strong>
          <small>indexed files</small>
        </div>
      </div>

      <div class="folder-grid">
        ${categories.map((category) => renderSourceFolder(category)).join("")}
      </div>
    </section>
  `;

  chatStream.querySelectorAll(".source-folder").forEach((folder) => {
    folder.addEventListener("dblclick", () => renderSourceCategory(folder.dataset.category));
    folder.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        renderSourceCategory(folder.dataset.category);
      }
    });
  });
}

function renderSourceFolder(category) {
  const latest = category.documents
    .map((document) => document.updated)
    .sort()
    .at(-1);

  return `
    <button class="source-folder" type="button" data-category="${escapeHtml(category.id)}">
      <span class="folder-icon" aria-hidden="true"></span>
      <span class="folder-copy">
        <strong>${escapeHtml(category.name)}</strong>
        <small>${category.documents.length} ${category.documents.length === 1 ? "policy" : "policies"} · updated ${escapeHtml(latest)}</small>
      </span>
      <span class="folder-open">Double-click</span>
    </button>
  `;
}

function renderSourceCategory(categoryId) {
  const category = getSourceCategories().find((item) => item.id === categoryId);
  if (!category) return;

  chatStream.innerHTML = `
    <section class="sources-screen" aria-label="${escapeHtml(category.name)} policies">
      <div class="sources-head category-head">
        <button class="back-button" type="button" id="backToFolders">Back</button>
        <div>
          <span>Policy category</span>
          <h1>${escapeHtml(category.name)}</h1>
          <p>${category.documents.length} indexed ${category.documents.length === 1 ? "policy" : "policies"} available for cited answers.</p>
        </div>
      </div>

      <div class="source-policy-list">
        ${category.documents.map((document) => renderSourcePolicy(document)).join("")}
      </div>
    </section>
  `;

  document.querySelector("#backToFolders").addEventListener("click", renderSourceFolders);
  chatStream.querySelectorAll(".source-policy").forEach((row) => {
    row.addEventListener("dblclick", () => openDocumentPreview(documents.find((document) => document.id === row.dataset.id)));
  });
  chatStream.querySelectorAll("[data-preview-source]").forEach((button) => {
    button.addEventListener("click", () => {
      openDocumentPreview(documents.find((document) => document.id === button.dataset.previewSource));
    });
  });
}

function renderSourcePolicy(document) {
  return `
    <article class="source-policy" data-id="${escapeHtml(document.id)}">
      <div class="policy-filemark">${escapeHtml(document.fileType)}</div>
      <div>
        <h2>${escapeHtml(document.title)}</h2>
        <p>${escapeHtml(document.summary)}</p>
        <div class="policy-meta">
          <span>${escapeHtml(document.fileName)}</span>
          <span>${escapeHtml(document.owner)}</span>
          <span>Updated ${escapeHtml(document.updated)}</span>
          <span>${escapeHtml(document.status)}</span>
        </div>
      </div>
      <button type="button" data-preview-source="${escapeHtml(document.id)}">Preview</button>
    </article>
  `;
}

function renderAdmin() {
  const activeDocument = documents.find((document) => document.id === activeDocumentId) || documents[0];
  activeDocumentId = activeDocument.id;

  chatStream.innerHTML = `
    <section class="admin-screen">
      <div class="admin-hero">
        <div>
          <span>Admin interface</span>
          <h1>Source document control</h1>
        </div>
        <button type="button" class="primary-action" data-admin-action="add">Upload file</button>
      </div>

      <section class="stats-grid" aria-label="Application stats">
        <article>
          <span>Queries answered</span>
          <strong>450</strong>
          <small>+18% this week</small>
        </article>
        <article>
          <span>Unanswered</span>
          <strong>32</strong>
          <small>6.6% needs review</small>
        </article>
        <article>
          <span>Source files</span>
          <strong>${documents.length}</strong>
          <small>${documents.filter((doc) => doc.status === "Published").length} published</small>
        </article>
        <article>
          <span>Freshness</span>
          <strong>${documents.filter((doc) => doc.freshness === "Current").length}/${documents.length}</strong>
          <small>current documents</small>
        </article>
      </section>

      <section class="admin-summary">
        <article class="faq-panel">
          <div class="panel-head">
            <div>
              <h2>Frequently asked questions</h2>
              <p>Ranked by employee demand across the last 30 days.</p>
            </div>
            <span>450 total queries</span>
          </div>
          <div class="faq-analytics">
            <div class="chart-card">
              <canvas id="faqVolumeChart" aria-label="FAQ volume chart" role="img"></canvas>
            </div>
            <div class="chart-card compact-chart">
              <canvas id="answerRateChart" aria-label="Answer rate chart" role="img"></canvas>
            </div>
          </div>
          <div class="faq-list">
            ${faqAnalytics
              .map(
                (item, index) => `
                  <article>
                    <div>
                      <span>${index + 1}</span>
                      <p>${escapeHtml(item.question)}</p>
                      <small>${escapeHtml(item.source)}</small>
                    </div>
                    <dl>
                      <div><dt>Asked</dt><dd>${item.asked}</dd></div>
                      <div><dt>Frequency</dt><dd>${item.frequency}</dd></div>
                      <div><dt>Unanswered</dt><dd>${item.unanswered}</dd></div>
                      <div><dt>Trend</dt><dd>${item.trend}</dd></div>
                    </dl>
                  </article>
                `,
              )
              .join("")}
          </div>
        </article>
        <article class="query-panel">
          <h2>Query health</h2>
          <p><strong>Top gap:</strong> regional leave exceptions</p>
          <p><strong>Suggested action:</strong> update parental leave policy FAQ.</p>
        </article>
      </section>

      <section class="document-manager">
        <div class="manager-head">
          <div>
            <h2>Database management</h2>
            <p>Upload, replace, preview, and publish HR policy files.</p>
          </div>
          <div class="manager-tools">
            <input id="documentSearch" type="search" placeholder="Search documents..." />
            <select id="categoryFilter" aria-label="Filter by category">
              <option value="all">All categories</option>
              ${[...new Set(documents.map((doc) => doc.category))]
                .map((category) => `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`)
                .join("")}
            </select>
          </div>
        </div>

        <div class="manager-grid">
          <div class="document-list" id="documentList">
            ${documents.map((document) => renderDocumentRow(document, document.id === activeDocumentId)).join("")}
          </div>

          <form class="document-editor file-editor" id="documentEditor">
            <input type="hidden" name="id" value="${escapeHtml(activeDocument.id)}" />
            <div class="upload-zone">
              <span>${escapeHtml(activeDocument.fileType)}</span>
              <strong>${escapeHtml(activeDocument.fileName)}</strong>
              <small>${escapeHtml(activeDocument.size)} · updated ${escapeHtml(activeDocument.updated)}</small>
              <label class="file-input-label">
                Replace uploaded file
                <input id="policyFileInput" name="file" type="file" accept=".pdf,.doc,.docx,.txt" />
              </label>
            </div>
            <div class="editor-row">
              <label>
                Owner
                <input name="owner" value="${escapeHtml(activeDocument.owner)}" />
              </label>
              <label>
                Status
                <select name="status">
                  ${["Published", "Draft", "Archived"]
                    .map(
                      (status) =>
                        `<option value="${status}" ${status === activeDocument.status ? "selected" : ""}>${status}</option>`,
                    )
                    .join("")}
                </select>
              </label>
            </div>
            <label>
              Category
              <input name="category" value="${escapeHtml(activeDocument.category)}" />
            </label>
            <label>
              Search summary
              <textarea name="summary" rows="4">${escapeHtml(activeDocument.summary)}</textarea>
            </label>
            <div class="editor-actions">
              <button type="button" data-admin-action="preview" data-id="${escapeHtml(activeDocument.id)}">Preview</button>
              <button type="submit">Save file metadata</button>
            </div>
            <p class="save-state" id="saveState">Managing uploaded file for ${escapeHtml(activeDocument.title)}</p>
          </form>
        </div>
      </section>
    </section>
  `;

  bindAdminEvents();
  renderAdminCharts();
}

function destroyAdminCharts() {
  adminCharts.forEach((chart) => chart.destroy());
  adminCharts = [];
}

function renderAdminCharts() {
  destroyAdminCharts();
  if (!window.Chart) return;

  const volumeCanvas = document.querySelector("#faqVolumeChart");
  const answerRateCanvas = document.querySelector("#answerRateChart");
  if (!volumeCanvas || !answerRateCanvas) return;

  const theme = {
    navy: "#000060",
    blue: "#165eda",
    orange: "#e4761b",
    grid: "rgba(217, 225, 236, 0.8)",
    text: "#667085",
  };

  adminCharts.push(
    new Chart(volumeCanvas, {
      type: "bar",
      data: {
        labels: faqAnalytics.map((item) => item.question.replace("?", "")),
        datasets: [
          {
            label: "Times asked",
            data: faqAnalytics.map((item) => item.asked),
            backgroundColor: [theme.navy, theme.blue, theme.orange, "#9fb7df"],
            borderRadius: 8,
            borderSkipped: false,
          },
        ],
      },
      options: {
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (context) => `${context.raw} employee questions`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: theme.text, maxRotation: 0, callback: (_value, index) => `Q${index + 1}` },
          },
          y: {
            beginAtZero: true,
            grid: { color: theme.grid },
            ticks: { color: theme.text, precision: 0 },
          },
        },
      },
    }),
  );

  const answered = faqAnalytics.reduce((sum, item) => sum + item.answered, 0);
  const unanswered = faqAnalytics.reduce((sum, item) => sum + item.unanswered, 0);

  adminCharts.push(
    new Chart(answerRateCanvas, {
      type: "doughnut",
      data: {
        labels: ["Answered", "Unanswered"],
        datasets: [
          {
            data: [answered, unanswered],
            backgroundColor: [theme.navy, theme.orange],
            borderColor: "#ffffff",
            borderWidth: 4,
          },
        ],
      },
      options: {
        cutout: "68%",
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "bottom",
            labels: { color: theme.text, boxWidth: 10, boxHeight: 10 },
          },
        },
      },
    }),
  );
}

function renderDocumentRow(document, active) {
  return `
    <article class="document-row ${active ? "active" : ""}" data-id="${escapeHtml(document.id)}">
      <button type="button" data-admin-action="select" data-id="${escapeHtml(document.id)}">
        <span>${escapeHtml(document.title)}</span>
        <small>${escapeHtml(document.fileName)} · ${escapeHtml(document.category)} · ${escapeHtml(document.updated)}</small>
      </button>
      <div>
        <small>${escapeHtml(document.fileType)} · ${escapeHtml(document.size)}</small>
        <span class="status ${document.status.toLowerCase()}">${escapeHtml(document.status)}</span>
        <button type="button" data-admin-action="preview" data-id="${escapeHtml(document.id)}">Preview</button>
      </div>
    </article>
  `;
}

function bindAdminEvents() {
  const search = document.querySelector("#documentSearch");
  const filter = document.querySelector("#categoryFilter");
  const editor = document.querySelector("#documentEditor");

  function applyFilters() {
    const query = search.value.toLowerCase();
    const category = filter.value;
    document.querySelectorAll(".document-row").forEach((row) => {
      const document = documents.find((item) => item.id === row.dataset.id);
      const matchesQuery = document.title.toLowerCase().includes(query) || document.owner.toLowerCase().includes(query);
      const matchesCategory = category === "all" || document.category === category;
      row.hidden = !(matchesQuery && matchesCategory);
    });
  }

  search.addEventListener("input", applyFilters);
  filter.addEventListener("change", applyFilters);

  document.querySelector(".admin-screen").addEventListener("click", (event) => {
    const actionButton = event.target.closest("[data-admin-action]");
    if (!actionButton) return;
    const action = actionButton.dataset.adminAction;
    const id = actionButton.dataset.id;

    if (action === "select") {
      activeDocumentId = id;
      renderAdmin();
    }

    if (action === "preview") {
      openDocumentPreview(documents.find((document) => document.id === id));
    }

    if (action === "add") {
      const nextId = `document-${documents.length + 1}`;
      documents = [
        ...documents,
        {
          id: nextId,
          title: "Uploaded Policy File",
          owner: "HR Service Centre",
          category: "General",
          status: "Draft",
          updated: "2026-06-16",
          fileName: "uploaded-policy-file.pdf",
          fileType: "PDF",
          size: "0 KB",
          freshness: "Current",
          summary: "New uploaded source file awaiting review and indexing.",
          content: "This preview represents uploaded file content extracted for search indexing.",
        },
      ];
      activeDocumentId = nextId;
      renderAdmin();
    }
  });

  editor.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(editor);
    documents = documents.map((document) => {
      if (document.id !== data.get("id")) return document;
      const file = data.get("file");
      const hasUploadedFile = file && file.name;
      const nextFileName = hasUploadedFile ? file.name : document.fileName;
      const extension = nextFileName.split(".").pop().toUpperCase();
      return {
        ...document,
        title: nextFileName.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase()),
        owner: data.get("owner"),
        category: data.get("category"),
        status: data.get("status"),
        summary: data.get("summary"),
        fileName: nextFileName,
        fileType: extension || document.fileType,
        size: hasUploadedFile ? `${Math.max(1, Math.round(file.size / 1024))} KB` : document.size,
        updated: "2026-06-16",
      };
    });
    document.querySelector("#saveState").textContent = "Saved uploaded file metadata locally.";
    document.querySelector(".document-list").innerHTML = documents
      .map((document) => renderDocumentRow(document, document.id === activeDocumentId))
      .join("");
  });
}

function openDocumentPreview(sourceDocument) {
  if (!sourceDocument) return;
  const existing = window.document.querySelector(".modal-backdrop");
  if (existing) existing.remove();

  const modal = window.document.createElement("section");
  modal.className = "modal-backdrop";
  modal.innerHTML = `
    <div class="document-modal" role="dialog" aria-modal="true" aria-label="${escapeHtml(sourceDocument.title)} preview">
      <header>
        <div>
          <span>${escapeHtml(sourceDocument.category)} · ${escapeHtml(sourceDocument.status)}</span>
          <h2>${escapeHtml(sourceDocument.title)}</h2>
        </div>
        <button type="button" data-modal-close aria-label="Close preview">Close</button>
      </header>
      <dl>
        <div><dt>Owner</dt><dd>${escapeHtml(sourceDocument.owner)}</dd></div>
        <div><dt>File</dt><dd>${escapeHtml(sourceDocument.fileName)}</dd></div>
        <div><dt>Type</dt><dd>${escapeHtml(sourceDocument.fileType)}</dd></div>
        <div><dt>Updated</dt><dd>${escapeHtml(sourceDocument.updated)}</dd></div>
        <div><dt>Size</dt><dd>${escapeHtml(sourceDocument.size)}</dd></div>
      </dl>
      <h3>Summary</h3>
      <p>${escapeHtml(sourceDocument.summary)}</p>
      <h3>File preview</h3>
      <div class="file-preview">
        <span>${escapeHtml(sourceDocument.fileType)}</span>
        <p>${escapeHtml(sourceDocument.content)}</p>
      </div>
    </div>
  `;
  window.document.body.append(modal);
  modal.querySelector("[data-modal-close]").focus();
  modal.addEventListener("click", (event) => {
    if (event.target === modal || event.target.closest("[data-modal-close]")) {
      modal.remove();
    }
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  askQuestion(input.value);
});

promptButtons.forEach((button) => {
  button.addEventListener("click", () => askQuestion(button.dataset.question));
});

navButtons.forEach((button) => {
  button.addEventListener("click", () => {
    showTab(button.dataset.tab);
  });
});

document.querySelectorAll("[data-new-chat]").forEach((button) => {
  button.addEventListener("click", () => {
    showTab("chat");
    input.focus();
  });
});

historyToggle.addEventListener("click", () => {
  const collapsed = chatPanel.classList.toggle("history-collapsed");
  const icon = historyToggle.querySelector("i");
  icon.classList.toggle("fa-chevron-left", !collapsed);
  icon.classList.toggle("fa-chevron-right", collapsed);
  historyToggle.setAttribute("aria-expanded", String(!collapsed));
  historyToggle.setAttribute("aria-label", collapsed ? "Expand previous chats" : "Collapse previous chats");
});

function setProfileMenu(open) {
  profileMenu.hidden = !open;
  profileButton.setAttribute("aria-expanded", String(open));
}

profileButton.addEventListener("click", (event) => {
  event.stopPropagation();
  setProfileMenu(profileMenu.hidden);
});

profileMenu.addEventListener("click", (event) => {
  event.stopPropagation();
  if (event.target.textContent.trim().toLowerCase() === "logout") {
    setProfileMenu(false);
    showTab("chat");
    chatStream.innerHTML = `
      <section class="tab-panel">
        <h2>Logged out</h2>
        <p>You are logged out. Refresh the page to start again.</p>
      </section>
    `;
  }
});

document.addEventListener("click", () => {
  setProfileMenu(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setProfileMenu(false);
    profileButton.focus();
  }
});
