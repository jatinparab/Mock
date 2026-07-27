const policies = [
	{
		id: "leave-policy",
		keywords: [
			"leave policy",
			"privilege leave",
			"casual leave",
			"sick leave",
			"time off",
			"24 pl",
			"8 cl",
			"7 sl",
		],
		answer:
			"Employees receive 24 Priviledge Leaves, 8 Casual leaves, and 7 Sick leaves each year. Time off is logged in Workday.",
		answerHtml:
			'Employees receive the following leave each year:<br><br><strong>24</strong> Priviledge Leaves<br><strong>8</strong> Casual leaves<br><strong>7</strong> Sick leaves<br><br>For the detailed leave policy, <button class="inline-action-link" type="button" data-open-leave-policy>click here</button>.<br><br>To log your time off, open <a class="inline-action-link" href="https://www.myworkday.com/russellinvestments/" target="_blank" rel="noopener noreferrer">Workday</a>.',
		citations: ["India Leave Policy"],
	},
	{
		id: "designation-reimbursement",
		keywords: [
			"designation reimbursement",
			"designation reimbursment",
			"designation request",
			"designation",
		],
		answer:
			"Employees with more than six months of tenure are eligible for designation reimbursement and can raise a request in Workday.",
		answerHtml:
			'Employees with <strong>more than six months of tenure</strong> are eligible for designation reimbursement. Raise a designation request in <a class="inline-action-link" href="https://www.myworkday.com/russellinvestments/" target="_blank" rel="noopener noreferrer">Workday</a>.<br><br><strong>Would you like step-by-step guidance?</strong><br>Visit <a class="inline-action-link" href="https://www.myworkday.com/russellinvestments/" target="_blank" rel="noopener noreferrer">Workday Central</a> to learn how to raise the request.',
		citations: ["Designation Reimbursement Policy"],
	},
	{
		id: "parental",
		keywords: [
			"parental",
			"maternity",
			"paternity",
			"caregiver",
			"adoption",
			"child",
		],
		answer:
			"Eligibility depends on your employee category, continuous service period, and whether you are applying as the primary or secondary caregiver.",
		steps: [
			"Confirm your employment category.",
			"Check the minimum continuous service period in the policy.",
			"Review the notice period and supporting documents before applying.",
		],
		citations: ["Parental Leave Policy, sec. 2.1", "Benefits Guide, p. 14"],
		checklist: {
			title: "Parental leave checklist",
			items: [
				"Eligible employee type",
				"Service period met",
				"Caregiver type selected",
				"Leave dates ready",
			],
		},
	},
	{
		id: "expense",
		keywords: [
			"expense",
			"claim",
			"reimbursement",
			"relocation",
			"receipt",
			"invoice",
		],
		answer:
			"Expense claims should be submitted with valid receipts, business purpose, and manager approval within the policy window.",
		steps: [
			"Attach itemized receipts or invoices.",
			"Add the business purpose for each claim.",
			"Submit the claim before the reimbursement deadline.",
		],
		citations: [
			"Expense Reimbursement Policy, sec. 3",
			"Travel and Expense Guide, p. 9",
		],
		checklist: {
			title: "Expense claim checklist",
			items: [
				"Receipt attached",
				"Business purpose added",
				"Manager approval available",
				"Submitted within policy window",
			],
		},
	},
	{
		id: "travel",
		keywords: ["travel", "flight", "hotel", "booking", "trip", "visa"],
		answer:
			"Business travel usually requires pre-approval, policy-compliant booking, and expense submission after the trip.",
		steps: [
			"Get manager approval before booking.",
			"Use preferred booking channels where required.",
			"Keep receipts for reimbursable expenses.",
		],
		citations: [
			"Business Travel Policy, sec. 1.2",
			"Expense Reimbursement Policy, sec. 5",
		],
		checklist: {
			title: "Travel readiness checklist",
			items: [
				"Manager approval received",
				"Policy-compliant booking",
				"Travel dates confirmed",
				"Receipts will be retained",
			],
		},
	},
	{
		id: "onboarding",
		keywords: [
			"onboarding",
			"new joiner",
			"joiner",
			"probation",
			"first week",
			"orientation",
		],
		answer:
			"New joiners should complete required onboarding tasks, review key policies, and confirm access to HR and workplace systems.",
		steps: [
			"Complete identity, payroll, and mandatory training tasks.",
			"Review the handbook and conduct policy.",
			"Confirm benefits enrollment timelines with HR.",
		],
		citations: ["New Joiner Handbook, p. 4", "Code of Conduct, sec. 1"],
		checklist: {
			title: "New joiner checklist",
			items: [
				"HR profile completed",
				"Mandatory training started",
				"Policies reviewed",
				"Benefits timeline checked",
			],
		},
	},
	{
		id: "conduct",
		keywords: [
			"conduct",
			"ethics",
			"conflict",
			"harassment",
			"discipline",
			"complaint",
		],
		answer:
			"Conduct questions should be checked against the Code of Conduct and, where sensitive, verified with HR before taking action.",
		steps: [
			"Identify the relevant conduct category.",
			"Review the reporting or disclosure process.",
			"Contact HR if the situation involves a sensitive or urgent concern.",
		],
		citations: [
			"Code of Conduct, sec. 2",
			"Workplace Behaviour Policy, sec. 4",
		],
	},
];

const fallback = {
	answer:
		"I could not find a strong policy-backed answer in the mock document set. Please reach out to your HRBP or email the HR Service Centre for a confirmed answer.",
	citations: ["No high-confidence policy match"],
};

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
const openAskRiaButton = document.querySelector("#openAskRia");
const closeAskRiaButton = document.querySelector("#closeAskRia");
const openInsightsButton = document.querySelector("#openInsights");
const askRiaWidget = document.querySelector("#askRiaWidget");
const closeAskRiaWidgetButton = document.querySelector("#closeAskRiaWidget");
const expandAskRiaButton = document.querySelector("#expandAskRia");
const widgetChatForm = document.querySelector("#widgetChatForm");
const widgetQuestionInput = document.querySelector("#widgetQuestionInput");
const widgetThread = document.querySelector("#widgetThread");
const intranetHome = document.querySelector("#intranetHome");
const appFrame = document.querySelector(".app-frame");

const activeDocumentId = "parental-leave";
let dashboardAssistantCollapsed = false;
let currentAppMode = null;
let adminCharts = [];
let reportInsightChart = null;
const dashboardFilters = {
	region: "global",
	businessUnit: "all",
	time: "month",
	reportInsight: "attrition",
};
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

const dashboardFilterOptions = {
	region: [
		{ value: "global", label: "Global" },
		{ value: "emea", label: "EMEA" },
		{ value: "india", label: "India" },
		{ value: "apac", label: "APAC" },
		{ value: "north-america", label: "North America" },
	],
	businessUnit: [
		{ value: "all", label: "All business units" },
		{ value: "investment", label: "Investment Division" },
		{ value: "technology", label: "Global Technology" },
		{ value: "solutions", label: "Global Solutions" },
		{ value: "gtm", label: "GTM" },
		{ value: "hr", label: "Global Human Resources" },
	],
	time: [
		{ value: "month", label: "Monthly" },
		{ value: "quarter", label: "Quarterly" },
		{ value: "year", label: "Yearly" },
	],
	reportInsight: [
		{ value: "attrition", label: "Attrition Analysis" },
		{ value: "gender", label: "Gender Diversity" },
		{ value: "headcount", label: "Total headcount" },
		{ value: "hires", label: "New hires" },
	],
};

const monthLabels = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Oct",
	"Nov",
	"Dec",
];
const quarterLabels = ["Q1 26", "Q2 26", "Q3 26", "Q4 26"];
const yearLabels = ["2021", "2022", "2023", "2024", "2025", "2026"];

const reportInsightConfig = {
	attrition: {
		title: "Attrition Analysis",
		chartType: "bar",
		chartLabel: "Attrition rate",
		summary: "Attrition rate for the selected reporting scope.",
		metric: "attrition",
		suffix: "%",
	},
	gender: {
		title: "Gender Diversity",
		chartType: "pie",
		chartLabel: "Employees",
		summary: "Workforce composition by gender representation.",
		metric: "gender",
		suffix: "%",
	},
	headcount: {
		title: "Total headcount",
		chartType: "line",
		chartLabel: "Employees",
		summary: "Headcount trend across the selected reporting period.",
		metric: "headcount",
		suffix: "",
	},
	hires: {
		title: "New hires",
		chartType: "bar",
		chartLabel: "New hires",
		summary: "New hire volume for the selected reporting period.",
		metric: "hires",
		suffix: "",
	},
};

const workforceMockData = {
	investment: {
		headcount: [312, 316, 319, 323, 328, 331, 334, 338, 342, 345, 349, 352],
		hires: [6, 8, 7, 9, 11, 10, 8, 9, 12, 10, 9, 11],
		attrition: [5.8, 6.1, 6.4, 6.2, 6.9, 6.6, 6.4, 6.8, 7.1, 6.9, 6.7, 6.5],
		women: 42,
		unansweredBase: 6,
		queryBase: 126,
	},
	technology: {
		headcount: [256, 262, 268, 274, 281, 288, 294, 301, 309, 315, 321, 328],
		hires: [10, 12, 11, 13, 15, 14, 13, 15, 16, 14, 13, 15],
		attrition: [7.2, 7.4, 7.8, 7.5, 8.1, 8.3, 8.0, 8.4, 8.6, 8.2, 8.0, 7.9],
		women: 38,
		unansweredBase: 8,
		queryBase: 118,
	},
	solutions: {
		headcount: [221, 224, 228, 231, 235, 238, 241, 244, 247, 251, 254, 258],
		hires: [5, 7, 6, 7, 9, 8, 7, 7, 9, 8, 7, 8],
		attrition: [6.6, 6.8, 7.0, 6.9, 7.3, 7.1, 7.0, 7.2, 7.5, 7.3, 7.1, 6.9],
		women: 45,
		unansweredBase: 5,
		queryBase: 94,
	},
	gtm: {
		headcount: [188, 190, 193, 196, 201, 204, 208, 212, 216, 219, 222, 226],
		hires: [7, 8, 8, 9, 12, 11, 10, 11, 12, 10, 9, 11],
		attrition: [8.0, 8.3, 8.7, 8.4, 9.1, 8.8, 8.6, 8.9, 9.4, 9.0, 8.7, 8.5],
		women: 49,
		unansweredBase: 7,
		queryBase: 102,
	},
	hr: {
		headcount: [84, 85, 86, 88, 89, 90, 91, 92, 94, 95, 96, 98],
		hires: [2, 2, 2, 3, 3, 2, 2, 3, 3, 3, 2, 3],
		attrition: [4.8, 5.0, 5.1, 4.9, 5.4, 5.2, 5.0, 5.3, 5.5, 5.2, 5.1, 4.9],
		women: 58,
		unansweredBase: 3,
		queryBase: 72,
	},
};

const regionFactors = {
	global: { volume: 1, attrition: 1 },
	emea: { volume: 0.72, attrition: 0.94, womenOverride: 47 },
	india: { volume: 0.58, attrition: 0.88, womenOverride: 61 },
	apac: { volume: 0.66, attrition: 1.05, womenOverride: 54 },
	"north-america": { volume: 0.76, attrition: 1.08, womenOverride: 20 },
};

const businessUnitKeys = Object.keys(workforceMockData);

const adminUsers = [
	{
		id: "u-priya",
		name: "Priya Gadkari",
		email: "pgadkari@russellinvestments.com",
		role: "Admin",
		status: "Enabled",
		lastLogin: "Today, 10:42",
	},
	{
		id: "u-rakshit",
		name: "Rakshit Negi",
		email: "rakshit.negi@russellinvestments.com",
		role: "Admin",
		status: "Enabled",
		lastLogin: "Today, 09:55",
	},
	{
		id: "u-caroline",
		name: "Caroline Pipes",
		email: "caroline.pipes@russellinvestments.com",
		role: "HR",
		status: "Enabled",
		lastLogin: "Today, 09:18",
	},
	{
		id: "u-scott",
		name: "Scott Novotny",
		email: "scott.novotny@russellinvestments.com",
		role: "Manager",
		status: "Enabled",
		lastLogin: "Yesterday",
	},
	{
		id: "u-jenny",
		name: "Jenny Proctor",
		email: "jenny.proctor@russellinvestments.com",
		role: "Executive",
		status: "Enabled",
		lastLogin: "Jul 25",
	},
];

const conversationLogs = [
	{
		id: "c-1048",
		question: "How do I report an incident?",
		role: "Employee",
		status: "Escalated",
		confidence: "Medium",
		route: "ERIndia@russellinvestments.com",
		source: "Employee Relations escalation workflow",
		time: "11:32",
	},
	{
		id: "c-1047",
		question: "Can my manager approve regional leave exceptions?",
		role: "Manager",
		status: "Low confidence",
		confidence: "Low",
		route: "HR manual review",
		source: "Parental Leave Policy",
		time: "10:58",
	},
	{
		id: "c-1046",
		question: "How do I update bank details in Workday?",
		role: "Employee",
		status: "Answered",
		confidence: "High",
		route: "None",
		source: "Workday Guidance",
		time: "10:11",
	},
	{
		id: "c-1045",
		question: "Show quarterly attrition by department.",
		role: "HR",
		status: "Unanswered",
		confidence: "Low",
		route: "Analytics dataset missing",
		source: "No matched report",
		time: "09:44",
	},
];

const adminServices = [
	{
		name: "Authentication",
		state: "Healthy",
		detail: "Password auth responding in 114 ms",
	},
	{
		name: "Redis policies",
		state: "Healthy",
		detail: "7 policy documents available",
	},
	{
		name: "Redis workforce data",
		state: "Warning",
		detail: "Leave balance refresh delayed 18 min",
	},
	{ name: "Chat Service", state: "Healthy", detail: "p95 response 3.8 sec" },
	{
		name: "RAG Engine",
		state: "Healthy",
		detail: "Source attribution enabled",
	},
	{
		name: "Email escalation",
		state: "Healthy",
		detail: "HR and Employee Relations routing online",
	},
];

const feedbackItems = [
	{
		id: "f-201",
		score: "Negative",
		comment: "Answer missed regional leave exception.",
		owner: "HR Ops",
		status: "Open",
	},
	{
		id: "f-200",
		score: "Positive",
		comment: "Workday address update steps were clear.",
		owner: "HR Service Centre",
		status: "Reviewed",
	},
	{
		id: "f-199",
		score: "Negative",
		comment: "Expense deadline answer needs source date.",
		owner: "Finance Ops",
		status: "Open",
	},
];

const escalationItems = [
	{
		id: "e-118",
		type: "Employee Relations",
		route: "ERIndia@russellinvestments.com",
		status: "Routed",
		detail: "Sensitive incident text hidden",
	},
	{
		id: "e-117",
		type: "HR Service Centre",
		route: "hrsvc@russellinvestments.com",
		status: "Pending review",
		detail: "Policy confidence below threshold",
	},
	{
		id: "e-116",
		type: "HR Operations",
		route: "HR manual queue",
		status: "Assigned",
		detail: "Repeated unanswered topic",
	},
];

const adminRoles = ["Employee", "Manager", "HR", "Executive", "Admin"];
const documents = [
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
		summary:
			"Rules for receipts, business purpose, approval flow, reimbursement windows, and excluded expenses.",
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
		summary:
			"Pre-approval requirements, booking channels, travel classes, hotel limits, and post-trip claims.",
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
		summary:
			"First-week tasks, mandatory training, benefits timelines, workplace systems, and policy orientation.",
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
		summary:
			"Expected workplace behavior, conflict disclosures, reporting channels, and ethics guidance.",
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
		summary:
			"Goal setting, review cycles, manager check-ins, calibration, and development planning guidance.",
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
		summary:
			"Internal role eligibility, manager notification timing, application process, and transfer expectations.",
		content:
			"Internal mobility policy explains eligibility for open roles, manager notification expectations, interview process guidance, and transition planning after an accepted transfer.",
	},
];

const policyCategories = [
	{
		id: "benefits",
		name: "Benefits",
		icon: "fa-heart-pulse",
		description: "Leave, wellbeing, insurance and employee support",
	},
	{
		id: "learning-development",
		name: "Learning and Development",
		icon: "fa-graduation-cap",
		description: "Learning, performance and career growth",
	},
	{
		id: "conduct-regulatory",
		name: "Conduct and Regulatory",
		icon: "fa-scale-balanced",
		description: "Workplace standards, ethics and compliance",
	},
	{
		id: "payroll-compensation",
		name: "Payroll and Compensation",
		icon: "fa-wallet",
		description: "Pay, reimbursements and compensation guidance",
	},
];

const documentPolicyCategories = {
	"parental-leave": "benefits",
	"expense-policy": "payroll-compensation",
	"travel-policy": "conduct-regulatory",
	"new-joiner": "learning-development",
	conduct: "conduct-regulatory",
	"performance-guidelines": "learning-development",
	"career-mobility": "learning-development",
};

let activePolicyCategory = "all";
let policySearchQuery = "";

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

function formatAnswer(data) {
	if (data.answerHtml) return data.answerHtml;
	return escapeHtml(data.answer).replace(
		"email the HR Service Centre for a confirmed answer",
		'<a class="inline-action-link" href="mailto:HRSVC@russellinvestments.com">email the HR Service Centre for a confirmed answer</a>',
	);
}

function findPolicy(question) {
	const normalized = question.toLowerCase();
	let bestPolicy = null;
	let bestScore = 0;

	for (const policy of policies) {
		const score = policy.keywords.reduce((count, keyword) => {
			return normalized.includes(keyword) ? count + 1 : count;
		}, 0);

		if (score > bestScore) {
			bestScore = score;
			bestPolicy = policy;
		}
	}

	return bestScore > 0 ? bestPolicy : null;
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
	if (
		chatStream.querySelector(
			".tab-panel, .sources-screen, .policies-screen, .admin-screen",
		)
	) {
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

function renderAnswer(policy) {
	const isFallback = !policy;
	const data = policy || fallback;
	const answer = document.createElement("article");
	answer.className = `message ${isFallback ? "fallback" : "answer"}`;

	const steps = data.steps
		? `<ol>${data.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>`
		: "";
	const citations = data.citations
		.map(
			(citation) =>
				`<a href="#" aria-label="Citation: ${escapeHtml(citation)}">${escapeHtml(citation)}</a>`,
		)
		.join("");

	answer.innerHTML = `
    <p>${formatAnswer(data)}</p>
    ${steps}
    <div class="citations" aria-label="Citations">${citations}</div>
    <p class="source-note">${isFallback ? "Needs verification" : "Answered from mock vector document search"}</p>
  `;
	chatStream.append(answer);

	if (policy?.checklist) {
		renderChecklist(policy.checklist);
	}

	scrollToBottom();
}

function renderChecklist(checklist) {
	const helper = document.createElement("article");
	helper.className = "policy-helper";
	helper.setAttribute("aria-label", checklist.title);
	const items = checklist.items
		.map(
			(item, index) => `
        <label>
          <input type="checkbox" ${index < 2 ? "checked" : ""} />
          ${escapeHtml(item)}
        </label>
      `,
		)
		.join("");

	helper.innerHTML = `
    <div class="helper-title">
      <span>${escapeHtml(checklist.title)}</span>
      <small>Interactive</small>
    </div>
    ${items}
    <p class="helper-progress"></p>
  `;
	chatStream.append(helper);
	updateChecklistProgress(helper);
}

function updateChecklistProgress(helper) {
	const boxes = [...helper.querySelectorAll("input")];
	const checked = boxes.filter((box) => box.checked).length;
	const progress = helper.querySelector(".helper-progress");
	progress.textContent =
		checked === boxes.length
			? "All checks complete. You are ready to review the policy steps."
			: `${checked} of ${boxes.length} checks complete.`;
}

async function askQuestion(question) {
	const trimmed = question.trim();
	if (!trimmed) return;

	input.value = "";
	renderUserMessage(trimmed);
	const typing = renderTyping();

	await new Promise((resolve) => setTimeout(resolve, 650));
	typing.remove();
	renderAnswer(findPolicy(trimmed));
}

function showTab(tab) {
	const isReportPage = tab === "admin" || tab === "dashboards";
	setActiveTab(tab);
	chatPanel.classList.toggle("admin-mode", isReportPage);
	chatPanel.classList.toggle("utility-mode", tab !== "chat");
	workspace.classList.toggle("admin-workspace", isReportPage);
	document.body.classList.toggle("page-scroll", isReportPage);
	document
		.querySelector(".app-frame")
		.classList.toggle("page-scroll-frame", isReportPage);
	chatStream.innerHTML = "";

	if (tab === "chat") {
		chatStream.innerHTML = `
      <section class="empty-state" id="emptyState">
        <span>AskRIA</span>
        <h1>Hi Priya</h1>
        <h2>How can I help you today?</h2>
        <p>Searches HR policies, documents with cited answers, and leave balance.</p>
        <div class="quick-prompts">
          <button type="button" data-question="Am I eligible for parental leave as a new joiner?">Parental leave eligibility</button>
          <button type="button" data-question="What is my current leave balance?">Leave Balance</button>
          <button type="button" data-question="What should I complete during onboarding?">New joiner checklist</button>
        </div>
      </section>
    `;
		chatStream.querySelectorAll("[data-question]").forEach((button) => {
			button.addEventListener("click", () =>
				askQuestion(button.dataset.question),
			);
		});
		return;
	}

	if (tab === "admin") {
		renderAdmin();
		return;
	}

	if (tab === "dashboards") {
		renderDashboards();
		return;
	}

	if (tab === "policies") {
		renderPolicies();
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
			id: name
				.toLowerCase()
				.replace(/[^a-z0-9]+/g, "-")
				.replace(/(^-|-$)/g, ""),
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
		folder.addEventListener("dblclick", () =>
			renderSourceCategory(folder.dataset.category),
		);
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

	document
		.querySelector("#backToFolders")
		.addEventListener("click", renderSourceFolders);
	chatStream.querySelectorAll(".source-policy").forEach((row) => {
		row.addEventListener("dblclick", () =>
			openDocumentPreview(
				documents.find((document) => document.id === row.dataset.id),
			),
		);
	});
	chatStream.querySelectorAll("[data-preview-source]").forEach((button) => {
		button.addEventListener("click", () => {
			openDocumentPreview(
				documents.find(
					(document) => document.id === button.dataset.previewSource,
				),
			);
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

function getPolicyCategoryId(document) {
	return document.policyCategory || documentPolicyCategories[document.id] || "conduct-regulatory";
}

function getPoliciesForView() {
	const normalizedQuery = policySearchQuery.trim().toLowerCase();
	return documents.filter((document) => {
		const matchesCategory =
			activePolicyCategory === "all" ||
			getPolicyCategoryId(document) === activePolicyCategory;
		const matchesSearch =
			!normalizedQuery ||
			[document.title, document.owner, document.fileName]
				.join(" ")
				.toLowerCase()
				.includes(normalizedQuery);
		return matchesCategory && matchesSearch;
	});
}

function renderPolicies(categoryId = activePolicyCategory) {
	activePolicyCategory = categoryId;
	const visiblePolicies = getPoliciesForView();
	const selectedCategory = policyCategories.find(
		(category) => category.id === activePolicyCategory,
	);
	const viewTitle = selectedCategory ? selectedCategory.name : "All policies";

	chatStream.innerHTML = `
    <section class="policies-screen" aria-label="Policy management">
      <div class="policies-hero">
        <div>
          <span>Policy centre</span>
          <h1>Policies, clearly organised.</h1>
          <p>Upload, categorise and review the policies employees rely on for trusted answers.</p>
        </div>
        <button class="policy-upload-button" type="button" id="uploadPolicyButton">
          <i class="fa-solid fa-arrow-up-from-bracket" aria-hidden="true"></i>
          Upload policy
        </button>
      </div>

      <div class="policy-category-grid" aria-label="Policy categories">
        ${policyCategories
			.map((category) => {
				const count = documents.filter(
					(document) => getPolicyCategoryId(document) === category.id,
				).length;
				return `
              <button class="policy-category-card ${activePolicyCategory === category.id ? "active" : ""}" type="button" data-policy-category="${category.id}">
                <span class="policy-category-icon"><i class="fa-solid ${category.icon}" aria-hidden="true"></i></span>
                <strong>${escapeHtml(category.name)}</strong>
                <small>${escapeHtml(category.description)}</small>
                <em>${count} ${count === 1 ? "policy" : "policies"}</em>
              </button>
            `;
			})
			.join("")}
      </div>

      <div class="policy-toolbar">
        <button class="policy-all-filter ${activePolicyCategory === "all" ? "active" : ""}" type="button" data-policy-category="all">
          All policies <span>${documents.length}</span>
        </button>
        <label class="policy-search">
          <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
          <input id="policySearch" type="search" value="${escapeHtml(policySearchQuery)}" placeholder="Search policy name, owner or file..." aria-label="Search policies" />
        </label>
      </div>

      <section class="policy-list-panel" aria-live="polite">
        <div class="policy-list-head">
          <div>
            <span>Library</span>
            <h2>${escapeHtml(viewTitle)}</h2>
          </div>
          <small id="policyResultCount">${visiblePolicies.length} ${visiblePolicies.length === 1 ? "document" : "documents"}</small>
        </div>
        <div class="policy-library-list">
          ${renderPolicyLibraryRows(visiblePolicies)}
        </div>
      </section>
    </section>
  `;

	chatStream.querySelectorAll("[data-policy-category]").forEach((button) => {
		button.addEventListener("click", () => {
			policySearchQuery = "";
			renderPolicies(button.dataset.policyCategory);
		});
	});

	chatStream.querySelector("#uploadPolicyButton").addEventListener("click", openPolicyUploadDialog);
	chatStream.querySelector("#policySearch").addEventListener("input", (event) => {
		policySearchQuery = event.target.value;
		const policies = getPoliciesForView();
		chatStream.querySelector(".policy-library-list").innerHTML = renderPolicyLibraryRows(policies);
		const resultCount = chatStream.querySelector("#policyResultCount");
		resultCount.textContent = `${policies.length} ${policies.length === 1 ? "document" : "documents"}`;
		bindPolicyPreviewButtons();
	});
	bindPolicyPreviewButtons();
}

function renderPolicyLibraryRows(policyDocuments) {
	if (!policyDocuments.length) {
		return `
      <div class="policy-empty-state">
        <i class="fa-regular fa-folder-open" aria-hidden="true"></i>
        <strong>No policies found</strong>
        <p>Try another search or upload a policy to this category.</p>
      </div>
    `;
	}

	return policyDocuments
		.map((document) => {
			const category = policyCategories.find(
				(item) => item.id === getPolicyCategoryId(document),
			);
			return `
        <article class="policy-library-row">
          <span class="policy-type">${escapeHtml(document.fileType)}</span>
          <div class="policy-library-copy">
            <h3>${escapeHtml(document.title)}</h3>
            <p>${escapeHtml(category?.name || "Policy")} · ${escapeHtml(document.owner)}</p>
          </div>
          <div class="policy-library-status">
            <span class="${document.status === "Published" ? "published" : "processing"}">${escapeHtml(document.status)}</span>
            <small>Updated ${escapeHtml(document.updated)}</small>
          </div>
          <button type="button" data-policy-preview="${escapeHtml(document.id)}">View policy</button>
        </article>
      `;
		})
		.join("");
}

function bindPolicyPreviewButtons() {
	chatStream.querySelectorAll("[data-policy-preview]").forEach((button) => {
		button.addEventListener("click", () => {
			openDocumentPreview(
				documents.find((document) => document.id === button.dataset.policyPreview),
			);
		});
	});
}

function openPolicyUploadDialog() {
	closeActiveModal();
	const modal = window.document.createElement("section");
	modal.className = "modal-backdrop";
	modal.innerHTML = `
    <div class="document-modal policy-upload-modal" role="dialog" aria-modal="true" aria-labelledby="uploadPolicyTitle">
      <header>
        <div>
          <span>Add to policy centre</span>
          <h2 id="uploadPolicyTitle">Upload a policy</h2>
        </div>
        <button type="button" data-modal-close aria-label="Close upload dialog">Close</button>
      </header>
      <form class="policy-upload-form" id="policyUploadForm">
        <label class="policy-file-drop">
          <i class="fa-solid fa-file-arrow-up" aria-hidden="true"></i>
          <strong>Select a policy document</strong>
          <span>PDF, DOC or DOCX</span>
          <input id="policyFile" type="file" accept=".pdf,.doc,.docx" required />
        </label>
        <div class="policy-upload-fields">
          <label>
            <span>Policy title</span>
            <input id="policyTitle" type="text" placeholder="e.g. Medical Benefits Policy" required />
          </label>
          <label>
            <span>Category</span>
            <select id="policyCategory" required>
              ${policyCategories.map((category) => `<option value="${category.id}">${escapeHtml(category.name)}</option>`).join("")}
            </select>
          </label>
        </div>
        <label>
          <span>Policy owner</span>
          <input id="policyOwner" type="text" value="People Operations" required />
        </label>
        <div class="incident-actions">
          <button type="button" data-modal-close>Cancel</button>
          <button type="submit">Upload policy</button>
        </div>
      </form>
    </div>
  `;
	window.document.body.append(modal);

	const uploadForm = modal.querySelector("#policyUploadForm");
	const fileInput = modal.querySelector("#policyFile");
	const titleInput = modal.querySelector("#policyTitle");
	fileInput.focus();

	fileInput.addEventListener("change", () => {
		const file = fileInput.files[0];
		if (!file || titleInput.value.trim()) return;
		titleInput.value = file.name
			.replace(/\.[^.]+$/, "")
			.replace(/[-_]+/g, " ")
			.replace(/\b\w/g, (letter) => letter.toUpperCase());
	});

	modal.addEventListener("click", (event) => {
		if (event.target === modal || event.target.closest("[data-modal-close]")) modal.remove();
	});

	uploadForm.addEventListener("submit", (event) => {
		event.preventDefault();
		const file = fileInput.files[0];
		if (!file) return;
		const categoryId = modal.querySelector("#policyCategory").value;
		const fileExtension = file.name.split(".").pop()?.toUpperCase() || "FILE";
		const size = file.size >= 1024 * 1024
			? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
			: `${Math.max(1, Math.round(file.size / 1024))} KB`;
		const title = titleInput.value.trim();
		documents.unshift({
			id: `uploaded-${Date.now()}`,
			title,
			owner: modal.querySelector("#policyOwner").value.trim(),
			category: policyCategories.find((category) => category.id === categoryId).name,
			policyCategory: categoryId,
			status: "Processing",
			updated: new Date().toISOString().slice(0, 10),
			fileName: file.name,
			fileType: fileExtension,
			size,
			freshness: "Current",
			summary: "Newly uploaded policy document awaiting indexing and publication.",
			content: `${title} has been uploaded successfully. Its contents will be available after indexing is complete.`,
		});
		activePolicyCategory = categoryId;
		policySearchQuery = "";
		modal.remove();
		renderPolicies(categoryId);
	});
}

function renderDashboards() {
	chatStream.innerHTML = `
    <section class="admin-screen">
      <div class="dashboard-shell">
        <div class="dashboard-main">
          <div class="admin-hero">
            <div>
            <span>HR Workspace</span>
              <h1>HR Analytics</h1>
            </div>
          </div>

          <section class="dashboard-filter-panel" aria-label="Workforce report filters">
            ${renderDashboardFilter("region", "Region")}
            ${renderDashboardFilter("businessUnit", "Business Unit")}
            ${renderDashboardFilter("time", "Time")}
            ${renderDashboardFilter("reportInsight", "Report Insight")}
          </section>

          <section class="dashboard-report-grid" aria-label="Workforce reporting">
            <article class="admin-panel report-panel">
              <div class="panel-head">
                <div>
                  <h2>Workforce analytics</h2>
                  <p>Monthly, quarterly, and yearly reporting signals for HR and executive users.</p>
                </div>
                <span id="reportPeriodBadge">${escapeHtml(getDashboardFilterLabel("time"))}</span>
              </div>
              <div class="report-metrics" id="reportMetrics">
                ${renderWorkforceMetrics()}
              </div>
              <div class="report-chart-block">
                <div>
                  <h3 id="reportInsightTitle">Attrition Analysis</h3>
                  <p id="reportInsightSummary">Attrition rate for the selected reporting scope.</p>
                </div>
                <div class="chart-card report-chart-card">
                  <canvas id="reportInsightChart" aria-label="Selected workforce report chart" role="img"></canvas>
                </div>
              </div>
            </article>
          </section>

          <div class="admin-hero">
            <div>
              <h1>AskRIA Analytics</h1>
            </div>
          </div>

          <section class="stats-grid" aria-label="HR analytics stats">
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
          </section>

          <section class="admin-summary">
            <article class="faq-panel">
              <div class="panel-head">
                <div>
                  <h2>Frequently asked questions</h2>
                  <p>Ranked by employee demand across the last 30 days.</p>
                </div>
                <span id="faqTotalBadge">${getFaqTotal()} total queries</span>
              </div>
              <div class="faq-analytics">
                <div class="chart-card">
                  <canvas id="faqVolumeChart" aria-label="FAQ volume chart" role="img"></canvas>
                </div>
                <div class="chart-card compact-chart">
                  <canvas id="answerRateChart" aria-label="Answer rate chart" role="img"></canvas>
                </div>
              </div>
              <div class="faq-list" id="faqList">
                ${renderFaqList()}
              </div>
            </article>
          </section>
        </div>

        <aside class="dashboard-assistant ${dashboardAssistantCollapsed ? "is-collapsed" : ""}" aria-label="Dashboard assistant">
          <header>
            <div>
              <i class="fa-solid fa-chart-column" aria-hidden="true"></i>
              <strong>Dashboard assistant</strong>
            </div>
            <button
              class="dashboard-assistant-toggle"
              id="dashboardAssistantToggle"
              type="button"
              aria-label="${dashboardAssistantCollapsed ? "Expand dashboard assistant" : "Collapse dashboard assistant"}"
              aria-expanded="${String(!dashboardAssistantCollapsed)}"
            >
              <i class="fa-solid ${dashboardAssistantCollapsed ? "fa-chevron-up" : "fa-chevron-down"}" aria-hidden="true"></i>
            </button>
          </header>
          <div class="assistant-thread" id="dashboardAssistantThread">
            <p>Ask about dashboard trends, unanswered questions, policy gaps, or workforce reporting.</p>
          </div>
          <form class="assistant-composer" id="dashboardAssistantForm">
            <input id="dashboardAssistantInput" type="text" autocomplete="off" placeholder="Ask about trends, gaps, or unanswered questions..." />
            <button type="submit" aria-label="Send dashboard question">
              <i class="fa-solid fa-paper-plane" aria-hidden="true"></i>
            </button>
          </form>
        </aside>
      </div>
    </section>
  `;

	bindFloatingAssistant(
		"Parental leave is the highest-demand policy gap: 126 asks, 7 unanswered, and +14% trend. Update that FAQ first.",
	);
	renderAdminCharts();
}

function renderAdmin() {
	chatStream.innerHTML = `
    <section class="admin-screen">
      <div class="dashboard-shell">
        <div class="dashboard-main">
          <div class="admin-hero">
            <div>
              <span>Administrator workspace</span>
              <h1>Admin Console</h1>
              <p>Manage platform access, troubleshoot Ask RIA, maintain Redis-backed knowledge, and monitor operations.</p>
            </div>
          </div>

          <section class="stats-grid admin-kpi-grid" aria-label="Admin operational status">
            <article>
              <span>Uptime</span>
              <strong>99.9%</strong>
              <small>last 30 days</small>
            </article>
            <article>
              <span>API performance</span>
              <strong>3.8s</strong>
              <small>p95 chat response</small>
            </article>
            <article>
              <span>Failed conversations</span>
              <strong>14</strong>
              <small>needs review</small>
            </article>
            <article>
              <span>Indexed documents</span>
              <strong>${documents.length}</strong>
              <small>${documents.filter((doc) => doc.freshness === "Current").length} current</small>
            </article>
          </section>

          <section class="admin-health-strip" aria-label="Integration health">
            ${adminServices.map(renderServiceStatus).join("")}
          </section>

          <section class="admin-console-grid">
            <article class="admin-panel user-panel">
              <div class="panel-head">
                <div>
                  <h2>User management</h2>
                  <p>Assign roles, permissions, and account access.</p>
                </div>
                <span>${adminUsers.length} users</span>
              </div>
              <div class="admin-table user-table">
                ${adminUsers.map(renderAdminUser).join("")}
              </div>
            </article>

            <article class="admin-panel log-panel">
              <div class="panel-head">
                <div>
                  <h2>Conversation troubleshooting</h2>
                  <p>Search failures, escalations, and low-confidence answers.</p>
                </div>
                <span>Live logs</span>
              </div>
              <div class="admin-toolbar">
                <input id="conversationSearch" type="search" placeholder="Search conversations..." />
                <select id="conversationFilter" aria-label="Filter conversations">
                  <option value="all">All statuses</option>
                  <option value="failed">Failed / unanswered</option>
                  <option value="escalated">Escalated</option>
                  <option value="low">Low confidence</option>
                </select>
              </div>
              <div class="conversation-list" id="conversationList">
                ${conversationLogs.map(renderConversationLog).join("")}
              </div>
            </article>
          </section>

          <section class="admin-console-grid lower-grid">
            <article class="admin-panel knowledge-panel">
              <div class="panel-head">
                <div>
                  <h2>Knowledge management</h2>
                  <p>Refresh Redis, validate ingestion, and re-index policy sources.</p>
                </div>
                <span>Redis source</span>
              </div>
              <div class="knowledge-actions">
                <button type="button" data-admin-action="refresh-redis">Refresh Redis content</button>
                <button type="button" data-admin-action="reindex">Re-index repository</button>
                <button type="button" data-admin-action="validate">Validate ingestion</button>
              </div>
              <p class="save-state" id="knowledgeState">Last Redis refresh completed 12 minutes ago.</p>
              <div class="knowledge-list">
                ${documents.map(renderKnowledgeDocument).join("")}
              </div>
            </article>

            <article class="admin-panel feedback-panel">
              <div class="panel-head">
                <div>
                  <h2>Feedback & escalations</h2>
                  <p>Review satisfaction signals and routing outcomes.</p>
                </div>
                <span>${feedbackItems.filter((item) => item.status === "Open").length} open</span>
              </div>
              <div class="feedback-stack">
                ${feedbackItems.map(renderFeedbackItem).join("")}
              </div>
              <div class="escalation-stack">
                ${escalationItems.map(renderEscalationItem).join("")}
              </div>
            </article>
          </section>
        </div>

        <aside class="dashboard-assistant ${dashboardAssistantCollapsed ? "is-collapsed" : ""}" aria-label="Admin assistant">
          <header>
            <div>
              <i class="fa-solid fa-screwdriver-wrench" aria-hidden="true"></i>
              <strong>Admin assistant</strong>
            </div>
            <button
              class="dashboard-assistant-toggle"
              id="dashboardAssistantToggle"
              type="button"
              aria-label="${dashboardAssistantCollapsed ? "Expand dashboard assistant" : "Collapse dashboard assistant"}"
              aria-expanded="${String(!dashboardAssistantCollapsed)}"
            >
              <i class="fa-solid ${dashboardAssistantCollapsed ? "fa-chevron-up" : "fa-chevron-down"}" aria-hidden="true"></i>
            </button>
          </header>
          <div class="assistant-thread" id="dashboardAssistantThread">
            <p>Ask about system health, failed conversations, indexing, access issues, or escalation routing.</p>
          </div>
          <form class="assistant-composer" id="dashboardAssistantForm">
            <input id="dashboardAssistantInput" type="text" autocomplete="off" placeholder="Ask about system health, logs, indexing, or access..." />
            <button type="submit" aria-label="Send admin question">
              <i class="fa-solid fa-paper-plane" aria-hidden="true"></i>
            </button>
          </form>
        </aside>
      </div>
    </section>
  `;

	bindAdminEvents();
	renderAdminCharts();
}

function renderServiceStatus(service) {
	return `
    <article class="service-status ${service.state.toLowerCase()}">
      <span></span>
      <div>
        <strong>${escapeHtml(service.name)}</strong>
        <small>${escapeHtml(service.detail)}</small>
      </div>
      <em>${escapeHtml(service.state)}</em>
    </article>
  `;
}

function renderAdminUser(user) {
	return `
    <article class="admin-row user-row" data-user-id="${escapeHtml(user.id)}">
      <div>
        <strong>${escapeHtml(user.name)}</strong>
        <small>${escapeHtml(user.email)}</small>
      </div>
      <select aria-label="Role for ${escapeHtml(user.name)}" data-user-role="${escapeHtml(user.id)}">
        ${adminRoles.map((role) => `<option value="${role}" ${role === user.role ? "selected" : ""}>${role}</option>`).join("")}
      </select>
      <span class="status ${user.status.toLowerCase()}">${escapeHtml(user.status)}</span>
      <small class="last-login">Last login · ${escapeHtml(user.lastLogin)}</small>
      <button type="button" data-admin-action="toggle-user" data-id="${escapeHtml(user.id)}">
        ${user.status === "Enabled" ? "Disable" : "Enable"}
      </button>
    </article>
  `;
}

function renderConversationLog(log) {
	const statusClass = log.status.toLowerCase().replace(/[^a-z0-9]+/g, "-");
	return `
    <article class="conversation-row" data-status="${escapeHtml(statusClass)}" data-query="${escapeHtml(`${log.question} ${log.role} ${log.status} ${log.route}`.toLowerCase())}">
      <div>
        <strong>${escapeHtml(log.question)}</strong>
        <small>${escapeHtml(log.id)} · ${escapeHtml(log.role)} · ${escapeHtml(log.time)}</small>
      </div>
      <span class="status ${escapeHtml(statusClass)}">${escapeHtml(log.status)}</span>
      <dl>
        <div><dt>Confidence</dt><dd>${escapeHtml(log.confidence)}</dd></div>
        <div><dt>Route</dt><dd>${escapeHtml(log.route)}</dd></div>
        <div><dt>Source</dt><dd>${escapeHtml(log.source)}</dd></div>
      </dl>
    </article>
  `;
}

function renderKnowledgeDocument(document) {
	const freshnessClass = document.freshness
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-");
	return `
    <article class="knowledge-row">
      <div class="policy-filemark">${escapeHtml(document.fileType)}</div>
      <div>
        <strong>${escapeHtml(document.title)}</strong>
        <small>${escapeHtml(document.owner)} · updated ${escapeHtml(document.updated)}</small>
      </div>
      <span class="status ${escapeHtml(freshnessClass)}">${escapeHtml(document.freshness)}</span>
      <button type="button" data-admin-action="preview" data-id="${escapeHtml(document.id)}">Preview</button>
    </article>
  `;
}

function renderFeedbackItem(item) {
	return `
    <article class="feedback-row">
      <span class="status ${item.score.toLowerCase()}">${escapeHtml(item.score)}</span>
      <div>
        <strong>${escapeHtml(item.comment)}</strong>
        <small>${escapeHtml(item.owner)} · ${escapeHtml(item.status)}</small>
      </div>
    </article>
  `;
}

function renderEscalationItem(item) {
	return `
    <article class="escalation-row ${item.type.toLowerCase()}">
      <div>
        <strong>${escapeHtml(item.type)} escalation</strong>
        <small>${escapeHtml(item.detail)}</small>
      </div>
      <span>${escapeHtml(item.route)}</span>
      <em>${escapeHtml(item.status)}</em>
    </article>
  `;
}

function getBusinessUnitDataset() {
	if (dashboardFilters.businessUnit !== "all") {
		return (
			workforceMockData[dashboardFilters.businessUnit] ||
			workforceMockData.investment
		);
	}

	const totals = businessUnitKeys.reduce(
		(combined, key) => {
			const unit = workforceMockData[key];
			unit.headcount.forEach((value, index) => {
				combined.headcount[index] += value;
				combined.hires[index] += unit.hires[index];
				combined.attritionWeight[index] += unit.attrition[index] * value;
			});
			combined.weightedWomen += unit.women * unit.headcount.at(-1);
			combined.finalHeadcount += unit.headcount.at(-1);
			combined.unansweredBase += unit.unansweredBase;
			combined.queryBase += unit.queryBase;
			return combined;
		},
		{
			headcount: Array(monthLabels.length).fill(0),
			hires: Array(monthLabels.length).fill(0),
			attritionWeight: Array(monthLabels.length).fill(0),
			weightedWomen: 0,
			finalHeadcount: 0,
			unansweredBase: 0,
			queryBase: 0,
		},
	);

	return {
		headcount: totals.headcount,
		hires: totals.hires,
		attrition: totals.attritionWeight.map((value, index) =>
			Number((value / Math.max(1, totals.headcount[index])).toFixed(1)),
		),
		women: Math.round(
			totals.weightedWomen / Math.max(1, totals.finalHeadcount),
		),
		unansweredBase: totals.unansweredBase,
		queryBase: totals.queryBase,
	};
}

function average(values) {
	return (
		values.reduce((sum, value) => sum + value, 0) / Math.max(1, values.length)
	);
}

function getQuarterlySeries(base, factor) {
	return quarterLabels.map((label, quarterIndex) => {
		const start = quarterIndex * 3;
		const monthIndexes = [start, start + 1, start + 2];
		const quarterHeadcount = Math.round(
			base.headcount[monthIndexes.at(-1)] * factor.volume,
		);
		const quarterHires = monthIndexes.reduce(
			(sum, index) =>
				sum + Math.max(1, Math.round(base.hires[index] * factor.volume)),
			0,
		);
		const quarterAttrition = Number(
			(
				average(monthIndexes.map((index) => base.attrition[index])) *
				factor.attrition
			).toFixed(1),
		);

		return {
			label,
			headcount: quarterHeadcount,
			hires: quarterHires,
			attrition: quarterAttrition,
		};
	});
}

function getAnnualSeries(base, factor) {
	const closingHeadcount = base.headcount.at(-1);
	const annualHires = base.hires.reduce((sum, value) => sum + value, 0);
	const averageAttrition = average(base.attrition);
	const headcountGrowth = [0.72, 0.78, 0.84, 0.9, 0.96, 1];
	const hiresGrowth = [0.62, 0.7, 0.78, 0.9, 1.08, 1.18];
	const attritionShift = [-1.1, -0.4, 0.5, 1.2, 0.4, 0];

	return yearLabels.map((label, index) => ({
		label,
		headcount: Math.round(
			closingHeadcount * headcountGrowth[index] * factor.volume,
		),
		hires: Math.max(
			1,
			Math.round(annualHires * hiresGrowth[index] * factor.volume),
		),
		attrition: Number(
			Math.max(
				0.8,
				averageAttrition * factor.attrition + attritionShift[index],
			).toFixed(1),
		),
	}));
}

function getSelectedWorkforceData() {
	const base = getBusinessUnitDataset();
	const factor = regionFactors[dashboardFilters.region] || regionFactors.global;
	const monthlySeries = monthLabels.map((label, index) => ({
		label,
		headcount: Math.round(base.headcount[index] * factor.volume),
		hires: Math.max(1, Math.round(base.hires[index] * factor.volume)),
		attrition: Number((base.attrition[index] * factor.attrition).toFixed(1)),
	}));
	const series =
		dashboardFilters.time === "quarter"
			? getQuarterlySeries(base, factor)
			: dashboardFilters.time === "year"
				? getAnnualSeries(base, factor)
				: monthlySeries;

	const women = Math.min(75, Math.max(15, factor.womenOverride ?? base.women));
	const labels = series.map((item) => item.label);
	const headcount = series.map((item) => item.headcount);
	const hires = series.map((item) => item.hires);
	const attrition = series.map((item) => item.attrition);

	return {
		labels,
		headcount,
		hires,
		attrition,
		gender: [women, 100 - women - 3, 3],
		totalHeadcount: headcount.at(-1),
		totalHires: hires.reduce((sum, value) => sum + value, 0),
		averageAttrition: Number(
			(
				attrition.reduce((sum, value) => sum + value, 0) / attrition.length
			).toFixed(1),
		),
		women,
	};
}

function formatNumber(value) {
	return Number(value).toLocaleString("en-US");
}

function renderWorkforceMetrics() {
	const data = getSelectedWorkforceData();
	const timeLabel = getDashboardFilterLabel("time");
	return `
    <article><span>Total headcount</span><strong>${formatNumber(data.totalHeadcount)}</strong><small>${escapeHtml(timeLabel)} close</small></article>
    <article><span>New hires</span><strong>${formatNumber(data.totalHires)}</strong><small>${escapeHtml(timeLabel)} total</small></article>
    <article><span>Attrition</span><strong>${data.averageAttrition}%</strong><small>${escapeHtml(timeLabel)} average</small></article>
    <article><span>Diversity</span><strong>${data.women}%</strong><small>women representation</small></article>
  `;
}

function getFilteredFaqAnalytics() {
	const base = getBusinessUnitDataset();
	const factor = regionFactors[dashboardFilters.region] || regionFactors.global;
	const timeFactor =
		dashboardFilters.time === "month"
			? 0.36
			: dashboardFilters.time === "quarter"
				? 0.62
				: 1;
	const queryScale = (base.queryBase / 126) * factor.volume * timeFactor;
	const unansweredScale =
		(base.unansweredBase / 6) * factor.attrition * timeFactor;
	const totalAsked = faqAnalytics.reduce((sum, item) => sum + item.asked, 0);

	return faqAnalytics.map((item, index) => {
		const asked = Math.max(
			8,
			Math.round(item.asked * queryScale * (1 - index * 0.04)),
		);
		const unanswered = Math.max(
			1,
			Math.round(item.unanswered * unansweredScale),
		);
		const answered = Math.max(0, asked - unanswered);
		return {
			...item,
			asked,
			answered,
			unanswered,
			frequency: `${Math.round((asked / Math.max(1, Math.round(totalAsked * queryScale))) * 100)}%`,
			trend:
				index === 0
					? "+12%"
					: index === 1
						? "+7%"
						: index === 2
							? "+4%"
							: "-2%",
		};
	});
}

function getFaqTotal() {
	return getFilteredFaqAnalytics().reduce((sum, item) => sum + item.asked, 0);
}

function renderFaqList() {
	return getFilteredFaqAnalytics()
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
		.join("");
}

function renderDashboardFilter(name, label) {
	return `
    <label class="dashboard-filter">
      <span>${escapeHtml(label)}</span>
      <select data-dashboard-filter="${escapeHtml(name)}">
        ${dashboardFilterOptions[name]
					.map(
						(option) => `
              <option value="${escapeHtml(option.value)}" ${dashboardFilters[name] === option.value ? "selected" : ""}>
                ${escapeHtml(option.label)}
              </option>
            `,
					)
					.join("")}
      </select>
    </label>
  `;
}

function getDashboardFilterLabel(name) {
	return (
		dashboardFilterOptions[name].find(
			(option) => option.value === dashboardFilters[name],
		)?.label || dashboardFilters[name]
	);
}

function destroyAdminCharts() {
	adminCharts.forEach((chart) => chart.destroy());
	adminCharts = [];
	if (reportInsightChart) {
		reportInsightChart.destroy();
		reportInsightChart = null;
	}
}

function renderAdminCharts() {
	destroyAdminCharts();
	renderFaqCharts();
	renderReportInsightChart();
	bindDashboardReportFilters();
}

function renderFaqCharts() {
	if (!window.Chart) return;

	const volumeCanvas = document.querySelector("#faqVolumeChart");
	const answerRateCanvas = document.querySelector("#answerRateChart");
	if (!volumeCanvas || !answerRateCanvas) return;
	adminCharts.forEach((chart) => chart.destroy());
	adminCharts = [];

	const theme = {
		navy: "#000060",
		blue: "#165eda",
		orange: "#e4761b",
		grid: "rgba(217, 225, 236, 0.8)",
		text: "#667085",
	};
	const analytics = getFilteredFaqAnalytics();

	adminCharts.push(
		new Chart(volumeCanvas, {
			type: "bar",
			data: {
				labels: analytics.map((item) => item.question.replace("?", "")),
				datasets: [
					{
						label: "Times asked",
						data: analytics.map((item) => item.asked),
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
						ticks: {
							color: theme.text,
							maxRotation: 0,
							callback: (_value, index) => `Q${index + 1}`,
						},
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

	const answered = analytics.reduce((sum, item) => sum + item.answered, 0);
	const unanswered = analytics.reduce((sum, item) => sum + item.unanswered, 0);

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

function renderReportInsightChart() {
	if (!window.Chart) return;

	const canvas = document.querySelector("#reportInsightChart");
	const title = document.querySelector("#reportInsightTitle");
	const summary = document.querySelector("#reportInsightSummary");
	if (!canvas || !title || !summary) return;

	if (reportInsightChart) {
		reportInsightChart.destroy();
		reportInsightChart = null;
	}

	const theme = {
		navy: "#000060",
		blue: "#165eda",
		orange: "#e4761b",
		grid: "rgba(217, 225, 236, 0.8)",
		text: "#667085",
	};
	const insight =
		reportInsightConfig[dashboardFilters.reportInsight] ||
		reportInsightConfig.attrition;
	const data = getSelectedWorkforceData();
	const context = `${getDashboardFilterLabel("region")} · ${getDashboardFilterLabel("businessUnit")} · ${getDashboardFilterLabel("time")}`;
	const chartLabels =
		insight.metric === "gender"
			? ["Women", "Men", "Non-disclosed"]
			: data.labels;
	const chartData =
		insight.metric === "gender" ? data.gender : data[insight.metric];

	title.textContent = insight.title;
	summary.textContent = `${insight.summary} ${context}.`;

	const sharedOptions = {
		maintainAspectRatio: false,
		plugins: {
			legend: {
				display: insight.chartType === "pie",
				position: "bottom",
				labels: { color: theme.text },
			},
			tooltip: {
				callbacks: {
					label: (context) =>
						`${context.dataset.label || context.label}: ${context.raw}${insight.suffix}`,
				},
			},
		},
	};

	const scaleOptions =
		insight.chartType === "pie"
			? {}
			: {
					scales: {
						x: { grid: { display: false }, ticks: { color: theme.text } },
						y: {
							beginAtZero: true,
							grid: { color: theme.grid },
							ticks: { color: theme.text },
						},
					},
				};

	reportInsightChart = new Chart(canvas, {
		type: insight.chartType,
		data: {
			labels: chartLabels,
			datasets: [
				{
					label: insight.chartLabel,
					data: chartData,
					backgroundColor:
						insight.chartType === "pie"
							? [theme.navy, theme.blue, theme.orange]
							: [
									theme.navy,
									theme.blue,
									theme.orange,
									"#9fb7df",
									"#52a3a7",
									"#ffc857",
								],
					borderColor: insight.chartType === "line" ? theme.blue : "#ffffff",
					borderWidth: insight.chartType === "pie" ? 4 : 2,
					borderRadius: insight.chartType === "bar" ? 8 : 0,
					borderSkipped: false,
					fill: insight.chartType === "line",
					tension: 0.35,
					pointBackgroundColor: theme.blue,
					pointRadius: 4,
				},
			],
		},
		options: { ...sharedOptions, ...scaleOptions },
	});
}

function bindDashboardReportFilters() {
	document.querySelectorAll("[data-dashboard-filter]").forEach((select) => {
		select.addEventListener("change", (event) => {
			const name = event.target.dataset.dashboardFilter;
			dashboardFilters[name] = event.target.value;
			updateDashboardContent();
		});
	});
}

function updateDashboardContent() {
	const periodBadge = document.querySelector("#reportPeriodBadge");
	const reportMetrics = document.querySelector("#reportMetrics");
	const faqTotalBadge = document.querySelector("#faqTotalBadge");
	const faqList = document.querySelector("#faqList");

	if (periodBadge) periodBadge.textContent = getDashboardFilterLabel("time");
	if (reportMetrics) reportMetrics.innerHTML = renderWorkforceMetrics();
	if (faqTotalBadge)
		faqTotalBadge.textContent = `${getFaqTotal()} total queries`;
	if (faqList) faqList.innerHTML = renderFaqList();

	renderFaqCharts();
	renderReportInsightChart();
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
	const conversationSearch = document.querySelector("#conversationSearch");
	const conversationFilter = document.querySelector("#conversationFilter");
	const conversationList = document.querySelector("#conversationList");
	const userTable = document.querySelector(".user-table");
	const knowledgeState = document.querySelector("#knowledgeState");
	const assistantForm = document.querySelector("#dashboardAssistantForm");
	const assistantInput = document.querySelector("#dashboardAssistantInput");
	const assistantThread = document.querySelector("#dashboardAssistantThread");
	const assistant = document.querySelector(".dashboard-assistant");
	const assistantToggle = document.querySelector("#dashboardAssistantToggle");

	function applyConversationFilters() {
		const query = conversationSearch.value.toLowerCase();
		const status = conversationFilter.value;
		conversationList.querySelectorAll(".conversation-row").forEach((row) => {
			const matchesQuery = row.dataset.query.includes(query);
			const matchesStatus =
				status === "all" ||
				(status === "failed" &&
					["unanswered", "low-confidence"].includes(row.dataset.status)) ||
				(status === "escalated" && row.dataset.status === "escalated") ||
				(status === "low" && row.dataset.status === "low-confidence");
			row.hidden = !(matchesQuery && matchesStatus);
		});
	}

	conversationSearch.addEventListener("input", applyConversationFilters);
	conversationFilter.addEventListener("change", applyConversationFilters);

	userTable.addEventListener("change", (event) => {
		const roleSelect = event.target.closest("[data-user-role]");
		if (!roleSelect) return;
		const user = adminUsers.find(
			(item) => item.id === roleSelect.dataset.userRole,
		);
		if (user) {
			user.role = roleSelect.value;
		}
	});

	document.querySelector(".admin-screen").addEventListener("click", (event) => {
		const actionButton = event.target.closest("[data-admin-action]");
		if (!actionButton) return;
		const action = actionButton.dataset.adminAction;
		const id = actionButton.dataset.id;

		if (action === "preview") {
			openDocumentPreview(documents.find((document) => document.id === id));
		}

		if (action === "toggle-user") {
			const user = adminUsers.find((item) => item.id === id);
			if (!user) return;
			user.status = user.status === "Enabled" ? "Disabled" : "Enabled";
			userTable.innerHTML = adminUsers.map(renderAdminUser).join("");
		}

		if (action === "refresh-redis") {
			knowledgeState.textContent =
				"Redis content refreshed from policy and workforce datasets.";
		}

		if (action === "reindex") {
			knowledgeState.textContent =
				"Repository re-index queued. Mock status: all policy embeddings rebuilt.";
		}

		if (action === "validate") {
			knowledgeState.textContent =
				"Document ingestion validated. 6 current, 1 review-soon source detected.";
		}
	});

	assistantToggle.addEventListener("click", () => {
		dashboardAssistantCollapsed = !dashboardAssistantCollapsed;
		assistant.classList.toggle("is-collapsed", dashboardAssistantCollapsed);
		assistantToggle.setAttribute(
			"aria-expanded",
			String(!dashboardAssistantCollapsed),
		);
		assistantToggle.setAttribute(
			"aria-label",
			dashboardAssistantCollapsed
				? "Expand dashboard assistant"
				: "Collapse dashboard assistant",
		);
		const icon = assistantToggle.querySelector("i");
		icon.classList.toggle("fa-chevron-down", !dashboardAssistantCollapsed);
		icon.classList.toggle("fa-chevron-up", dashboardAssistantCollapsed);
	});

	assistantForm.addEventListener("submit", (event) => {
		event.preventDefault();
		const question = assistantInput.value.trim();
		if (!question) return;
		assistantInput.value = "";
		assistantThread.insertAdjacentHTML(
			"beforeend",
			`<p class="assistant-question">${escapeHtml(question)}</p>`,
		);
		assistantThread.insertAdjacentHTML(
			"beforeend",
			`<p>Redis workforce data is the only warning: leave balance refresh is delayed 18 minutes. Chat Service and escalation routing are healthy.</p>`,
		);
		assistantThread.scrollTop = assistantThread.scrollHeight;
	});
}

function bindFloatingAssistant(responseText) {
	const assistantForm = document.querySelector("#dashboardAssistantForm");
	const assistantInput = document.querySelector("#dashboardAssistantInput");
	const assistantThread = document.querySelector("#dashboardAssistantThread");
	const assistant = document.querySelector(".dashboard-assistant");
	const assistantToggle = document.querySelector("#dashboardAssistantToggle");
	if (
		!assistantForm ||
		!assistantInput ||
		!assistantThread ||
		!assistant ||
		!assistantToggle
	)
		return;

	assistantToggle.addEventListener("click", () => {
		dashboardAssistantCollapsed = !dashboardAssistantCollapsed;
		assistant.classList.toggle("is-collapsed", dashboardAssistantCollapsed);
		assistantToggle.setAttribute(
			"aria-expanded",
			String(!dashboardAssistantCollapsed),
		);
		assistantToggle.setAttribute(
			"aria-label",
			dashboardAssistantCollapsed
				? "Expand dashboard assistant"
				: "Collapse dashboard assistant",
		);
		const icon = assistantToggle.querySelector("i");
		icon.classList.toggle("fa-chevron-down", !dashboardAssistantCollapsed);
		icon.classList.toggle("fa-chevron-up", dashboardAssistantCollapsed);
	});

	assistantForm.addEventListener("submit", (event) => {
		event.preventDefault();
		const question = assistantInput.value.trim();
		if (!question) return;
		assistantInput.value = "";
		assistantThread.insertAdjacentHTML(
			"beforeend",
			`<p class="assistant-question">${escapeHtml(question)}</p>`,
		);
		assistantThread.insertAdjacentHTML(
			"beforeend",
			`<p>${escapeHtml(responseText)}</p>`,
		);
		assistantThread.scrollTop = assistantThread.scrollHeight;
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

function closeActiveModal() {
	const existing = window.document.querySelector(".modal-backdrop");
	if (existing) existing.remove();
}

function openIncidentDialog() {
	closeActiveModal();

	const modal = window.document.createElement("section");
	modal.className = "modal-backdrop";
	modal.innerHTML = `
    <div class="document-modal incident-modal" role="dialog" aria-modal="true" aria-labelledby="incidentReportTitle">
      <header>
        <div>
          <span>Confidential report</span>
          <h2 id="incidentReportTitle">Report an Incident</h2>
        </div>
        <button type="button" data-modal-close aria-label="Close incident report">Close</button>
      </header>
      <form class="incident-form" id="incidentReportForm">
        <p>
          Share only what you are comfortable documenting right now. This report will be routed confidentially to Employee Relations.
        </p>
        <label>
          <span>Incident narrative</span>
          <textarea
            id="incidentNarrative"
            required
            rows="8"
            placeholder="Describe what happened, when it happened, who was involved, and any immediate support needed."
          ></textarea>
        </label>
        <p class="incident-routing"><strong>Employee Relations</strong><br />ERIndia@russellinvestments.com</p>
        <div class="incident-actions">
          <button type="button" data-modal-close>Cancel</button>
          <button type="submit">Send securely</button>
        </div>
      </form>
    </div>
  `;

	window.document.body.append(modal);
	const form = modal.querySelector("#incidentReportForm");
	const textarea = modal.querySelector("#incidentNarrative");
	textarea.focus();

	modal.addEventListener("click", (event) => {
		if (event.target === modal || event.target.closest("[data-modal-close]")) {
			modal.remove();
		}
	});

	form.addEventListener("submit", (event) => {
		event.preventDefault();
		if (!textarea.value.trim()) {
			textarea.focus();
			return;
		}

		modal.querySelector(".incident-modal").innerHTML = `
      <div class="incident-confirmation" role="status">
        <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
        <h2>Sent to Employee Relations</h2>
        <p>Your report has been routed confidentially to ERIndia@russellinvestments.com. If there is any immediate safety concern, contact local emergency support or your HR partner directly.</p>
        <button type="button" data-modal-close>Close</button>
      </div>
    `;
		modal.querySelector("[data-modal-close]").focus();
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

document
	.querySelector(".incident-action")
	.addEventListener("click", openIncidentDialog);

historyToggle.addEventListener("click", () => {
	const collapsed = chatPanel.classList.toggle("history-collapsed");
	const icon = historyToggle.querySelector("i");
	icon.classList.toggle("fa-chevron-left", !collapsed);
	icon.classList.toggle("fa-chevron-right", collapsed);
	historyToggle.setAttribute("aria-expanded", String(!collapsed));
	historyToggle.setAttribute(
		"aria-label",
		collapsed ? "Expand previous chats" : "Collapse previous chats",
	);
});

chatStream.addEventListener("change", (event) => {
	const helper = event.target.closest(".policy-helper");
	if (helper) {
		updateChecklistProgress(helper);
	}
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
        <p>This is a mock logout state for the prototype. Refresh the page to start again.</p>
      </section>
    `;
	}
});

document.addEventListener("click", () => {
	setProfileMenu(false);
});

document.addEventListener("keydown", (event) => {
	if (event.key !== "Escape") return;
	if (!askRiaWidget.hidden) {
		setChatWidgetOpen(false);
		return;
	}
	setProfileMenu(false);
	if (currentAppMode) profileButton.focus();
});

function setChatWidgetOpen(open) {
	askRiaWidget.hidden = !open;
	document.body.classList.toggle("chat-widget-open", open);
	openAskRiaButton.setAttribute("aria-expanded", String(open));
	if (open) {
		widgetQuestionInput.focus();
	} else {
		openAskRiaButton.focus();
	}
}

function askWidgetQuestion(question) {
	const trimmed = question.trim();
	if (!trimmed) return;
	const policy = findPolicy(trimmed);
	const data = policy || fallback;
	const citation = data.citations[0];
	widgetThread.insertAdjacentHTML(
		"beforeend",
		`<article class="widget-message user"><p>${escapeHtml(trimmed)}</p></article>`,
	);
	widgetThread.insertAdjacentHTML(
		"beforeend",
		`<article class="widget-message assistant"><p>${formatAnswer(data)}</p><span class="widget-citation">${escapeHtml(citation)}</span></article>`,
	);
	widgetQuestionInput.value = "";
	widgetThread.scrollTop = widgetThread.scrollHeight;
}

function setAppMode(mode) {
	const previousMode = currentAppMode;
	const opening = mode === "askria" || mode === "insights";
	currentAppMode = opening ? mode : null;
	document.body.classList.toggle("askria-open", mode === "askria");
	document.body.classList.toggle("insights-open", mode === "insights");
	intranetHome.setAttribute("aria-hidden", String(opening));
	appFrame.setAttribute("aria-hidden", String(!opening));

	if (opening) {
		setChatWidgetOpen(false);
		showTab(mode === "insights" ? "dashboards" : "chat");
		window.scrollTo({ top: 0, behavior: "instant" });
		closeAskRiaButton.focus();
		return;
	}

	closeActiveModal();
	setProfileMenu(false);
	window.scrollTo({ top: 0, behavior: "instant" });
	if (mode === null) {
		(previousMode === "insights" ? openInsightsButton : openAskRiaButton).focus();
	}
}

openAskRiaButton.addEventListener("click", () => setChatWidgetOpen(true));
closeAskRiaWidgetButton.addEventListener("click", () => setChatWidgetOpen(false));
expandAskRiaButton.addEventListener("click", () => setAppMode("askria"));
openInsightsButton.addEventListener("click", () => setAppMode("insights"));
closeAskRiaButton.addEventListener("click", () => setAppMode(null));

widgetChatForm.addEventListener("submit", (event) => {
	event.preventDefault();
	askWidgetQuestion(widgetQuestionInput.value);
});

askRiaWidget.querySelectorAll("[data-widget-question]").forEach((button) => {
	button.addEventListener("click", () => askWidgetQuestion(button.dataset.widgetQuestion));
});

widgetThread.addEventListener("click", (event) => {
	if (!event.target.closest("[data-open-leave-policy]")) return;
	setAppMode("insights");
	showTab("policies");
});

const initialTab = new URLSearchParams(window.location.search).get("tab");
showTab(
	["chat", "sources", "admin", "dashboards", "policies"].includes(initialTab)
		? initialTab
		: "chat",
);
