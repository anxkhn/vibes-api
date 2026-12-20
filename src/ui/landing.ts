import { renderPage } from "./styles.ts";

interface SdkTabSpec {
	id: string;
	label: string;
	endpoint: string;
	model: string;
	code: string;
}

const SDK_TABS: SdkTabSpec[] = [
	{
		id: "openai",
		label: "OpenAI",
		endpoint: "POST /v1/decisions",
		model: "gpt-6-luna",
		code: `import OpenAI from "openai";

const client = new OpenAI({
  apiKey: "any-string",
  baseURL: "https://vibes.anaskhan.me/v1",
});

const res = await client.decisions.create({
  model: "gpt-6-luna",
  input: "Please refund my duplicate invoice charge immediately!",
  questions: [
    { type: "predicate", name: "refund", instructions: "Is the user asking for a refund?" },
    {
      type: "choice",
      name: "department",
      instructions: "Route ticket",
      choices: [{ value: "billing" }, { value: "technical" }],
    },
  ],
});`,
	},
	{
		id: "gemini",
		label: "Gemini",
		endpoint: "POST /v1beta/decisions",
		model: "gemini-decision-2",
		code: `import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: "any-string",
  httpOptions: { baseUrl: "https://vibes.anaskhan.me" },
});

const res = await ai.decisions.create({
  model: "gemini-decision-2",
  input: [{ type: "text", text: "I was charged twice for the same invoice." }],
  questions: {
    refund: { type: "noul", instructions: "Is the customer asking for a refund?" },
    department: {
      type: "choice",
      instructions: "Route ticket",
      criteria: { billing: "Billing", support: "Support" },
    },
  },
});`,
	},
	{
		id: "typesafe",
		label: "TypeSafe Jev",
		endpoint: "POST /v1/systemone",
		model: "jev-1.16",
		code: `const res = await fetch("https://vibes.anaskhan.me/v1/systemone", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer any-string",
  },
  body: JSON.stringify({
    model: "jev-1.16",
    state: "Please refund my duplicate invoice charge immediately!",
    questions: {
      refund: { type: "noul", instructions: "Is the user asking for a refund?" },
      urgency: { type: "score", instructions: "How urgent?", criteria: ["Low", "Medium", "High"] },
    },
  }),
});`,
	},
	{
		id: "perplexity",
		label: "Perplexity",
		endpoint: "POST /v1/decisions",
		model: "pplx-decider-v1.3",
		code: `import Perplexity from "@perplexity-ai/perplexity_ai";

const client = new Perplexity({
  apiKey: "any-string",
  baseURL: "https://vibes.anaskhan.me",
});

const res = await client.decisions.create({
  model: "pplx-decider-v1.3",
  state: "The headphones sound great, but the battery stopped charging after two weeks.",
  questions: {
    defect: { type: "noul", instructions: "Does the review report a product defect?" },
    evidence: { type: "locate", instructions: "Highlight the reported defect span." },
  },
});`,
	},
	{
		id: "openrouter",
		label: "OpenRouter",
		endpoint: "POST /api/v1/decisions",
		model: "typesafe/jev-1.14",
		code: `const res = await fetch("https://vibes.anaskhan.me/api/v1/decisions", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer any-string",
  },
  body: JSON.stringify({
    model: "typesafe/jev-1.14",
    state: "Can you reimburse the double billing payment asap?",
    questions: {
      refund: { type: "noul", instructions: "Is the user asking for a refund?" },
      department: {
        type: "choice",
        instructions: "Route ticket",
        criteria: { billing: "Invoices", technical: "Outages" },
      },
    },
  }),
});`,
	},
	{
		id: "microsoft",
		label: "Microsoft Foundry",
		endpoint: "POST /providers/microsoft/v1/systemone",
		model: "microsoft-decision-1.1",
		code: `const res = await fetch(
  "https://vibes.anaskhan.me/providers/microsoft/v1/systemone",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": "any-string",
    },
    body: JSON.stringify({
      model: "microsoft-decision-1.1",
      state: "Enterprise SSO login fails with SAML assertion mismatch.",
      questions: {
        auth_issue: { type: "noul", instructions: "Is this an authentication failure?" },
        severity: { type: "score", instructions: "Incident severity", criteria: ["Low", "High", "Critical"] },
      },
    }),
  },
);`,
	},
	{
		id: "cloudflare",
		label: "Cloudflare Clef",
		endpoint: "POST /client/v4/accounts/:id/ai/run",
		model: "@cf/cloudflare/clef-2",
		code: `const res = await fetch(
  "https://vibes.anaskhan.me/client/v4/accounts/demo/ai/run",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer any-string",
    },
    body: JSON.stringify({
      model: "@cf/cloudflare/clef-2",
      input: {
        state: "Edge worker deployment returned 502 after KV namespace update.",
        questions: {
          outage: { type: "noul", instructions: "Is production traffic impacted?" },
        },
      },
    }),
  },
);`,
	},
	{
		id: "liquid",
		label: "Liquid AI",
		endpoint: "POST /decisions/v1/systemone",
		model: "d1.3-ultra",
		code: `const res = await fetch("https://vibes.anaskhan.me/decisions/v1/systemone", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer any-string",
  },
  body: JSON.stringify({
    model: "d1.3-ultra",
    state: "Locate the signature block in the scanned freight receipt.",
    questions: {
      signature_region: { type: "box", instructions: "Locate the signature bounding box." },
      verified: { type: "noul", instructions: "Is the receipt signed?" },
    },
  }),
});`,
	},
	{
		id: "vercel",
		label: "Vercel AI Gateway",
		endpoint: "POST /v1/decisions",
		model: "openai/gpt-6-luna-decisions",
		code: `import OpenAI from "openai";

const gateway = new OpenAI({
  apiKey: "any-string",
  baseURL: "https://vibes.anaskhan.me/v1",
  defaultHeaders: { "x-vercel-gateway": "1" },
});

const res = await gateway.decisions.create({
  model: "openai/gpt-6-luna-decisions",
  input: "Please refund my duplicate invoice charge immediately!",
  questions: [
    { type: "predicate", name: "refund", instructions: "Is the user asking for a refund?" },
  ],
});`,
	},
];

interface AaBenchRow {
	model: string;
	index: string;
	paperclip: string;
	evalSafe: string;
	when2Call: string;
	omniscience: string;
	hleMc: string;
	symmetry: string;
	brier: string;
	latency: string;
	price: string;
	highlight?: boolean;
}

const AA_BENCH_ROWS: AaBenchRow[] = [
	{
		model: "vibes-1",
		index: "45.9",
		paperclip: "48.7",
		evalSafe: "47.2",
		when2Call: "33.5",
		omniscience: "37.4",
		hleMc: "34.8",
		symmetry: "66.7",
		brier: "0.399",
		latency: "<1 ms",
		price: "$0.000",
		highlight: true,
	},
	{
		model: "gemini-decision-2",
		index: "78.6",
		paperclip: "80.4",
		evalSafe: "91.1",
		when2Call: "96.1",
		omniscience: "79.4",
		hleMc: "47.4",
		symmetry: "81.5",
		brier: "0.138",
		latency: "123 ms",
		price: "$0.100",
	},
	{
		model: "d1.3-ultra",
		index: "76.4",
		paperclip: "77.2",
		evalSafe: "89.7",
		when2Call: "97.0",
		omniscience: "66.3",
		hleMc: "48.3",
		symmetry: "86.2",
		brier: "0.148",
		latency: "191 ms",
		price: "$0.042",
	},
	{
		model: "pplx-decider-v1.3",
		index: "70.4",
		paperclip: "68.7",
		evalSafe: "89.1",
		when2Call: "94.6",
		omniscience: "58.9",
		hleMc: "42.9",
		symmetry: "77.9",
		brier: "0.180",
		latency: "289 ms",
		price: "$0.020",
	},
	{
		model: "Microsoft-Decision-1.1",
		index: "67.8",
		paperclip: "58.7",
		evalSafe: "88.8",
		when2Call: "95.1",
		omniscience: "60.5",
		hleMc: "46.1",
		symmetry: "75.7",
		brier: "0.160",
		latency: "123 ms",
		price: "$0.042",
	},
	{
		model: "jev-1.14",
		index: "66.2",
		paperclip: "57.5",
		evalSafe: "91.1",
		when2Call: "84.4",
		omniscience: "60.1",
		hleMc: "44.5",
		symmetry: "74.5",
		brier: "0.187",
		latency: "92 ms",
		price: "$0.042",
	},
	{
		model: "Clef",
		index: "60.3",
		paperclip: "54.4",
		evalSafe: "85.7",
		when2Call: "77.2",
		omniscience: "57.1",
		hleMc: "42.6",
		symmetry: "56.6",
		brier: "0.227",
		latency: "354 ms",
		price: "$0.240",
	},
	{
		model: "gpt-6-luna-decisions",
		index: "60.3",
		paperclip: "52.9",
		evalSafe: "85.2",
		when2Call: "79.5",
		omniscience: "60.2",
		hleMc: "42.6",
		symmetry: "54.9",
		brier: "0.186",
		latency: "206 ms",
		price: "$0.100",
	},
];

interface GeminiBenchRow {
	model: string;
	scores: Array<number | null>;
	highlight?: boolean;
}

const GEMINI_BENCH_ROWS: GeminiBenchRow[] = [
	{ model: "vibes-1", scores: [10.1, 24.9, 24.3, 25.3, 11.6, 24.9], highlight: true },
	{ model: "gemini-decision-2", scores: [82.8, 64.0, 84.0, 89.4, 70.9, 84.0] },
	{ model: "d1.3-ultra", scores: [79.2, 57.7, 85.5, 87.1, 61.8, null] },
	{ model: "pplx-decider-v1.3", scores: [72.1, 61.0, 81.1, 81.0, 56.5, null] },
	{ model: "jev-1.14", scores: [82.2, 51.7, 78.5, 85.0, 58.1, null] },
];

interface EndpointRow {
	provider: string;
	route: string;
	models: string;
}

const ENDPOINT_ROWS: EndpointRow[] = [
	{ provider: "OpenAI", route: "/v1/decisions, /openai/v1/decisions", models: "gpt-6-luna" },
	{
		provider: "Vercel AI Gateway",
		route: "/v1/decisions",
		models: "openai/gpt-6-luna-decisions",
	},
	{
		provider: "Google Gemini",
		route: "/v1beta/decisions",
		models: "gemini-decision-1, gemini-decision-2",
	},
	{
		provider: "TypeSafe Jev",
		route: "/v1/systemone",
		models: "jev-1.13, jev-1.14, jev-1.16",
	},
	{
		provider: "Perplexity",
		route: "/v1/decisions",
		models: "pplx-decider-v1.3, pplx-decider-flash-v1.3, pplx-decider-latest, guardian-1-decider",
	},
	{
		provider: "OpenRouter",
		route: "/api/v1/decisions, /api/v1/systemone",
		models: "typesafe/jev-1.14",
	},
	{
		provider: "Microsoft Foundry",
		route: "/providers/microsoft/v1/systemone",
		models: "microsoft-decision-1, microsoft-decision-1.1",
	},
	{
		provider: "Cloudflare Clef",
		route: "/client/v4/accounts/:id/ai/run",
		models: "@cf/cloudflare/clef, clef-2, clef-flash, clef-omni",
	},
	{
		provider: "Liquid AI",
		route: "/decisions/v1/systemone",
		models: "d1.3, d1.3-ultra, d1.2",
	},
	{ provider: "Native Vibes", route: "/v1/vibes", models: "vibes-1" },
];

function escapeHtml(str: string): string {
	return str
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");
}

function highlightJs(code: string): string {
	const escaped = escapeHtml(code);
	const tokenRe =
		/(\/\/[^\n]*)|(&quot;(?:\\.|[^&]|&(?!quot;))*?&quot;)|(\b(?:import|from|const|let|var|await|async|new|return|true|false|null)\b)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_][A-Za-z0-9_]*(?=\s*:))/g;
	return escaped.replace(tokenRe, (match, com, str, kw, num, prop) => {
		if (com) return `<span class="js-com">${com}</span>`;
		if (str) return `<span class="js-str">${str}</span>`;
		if (kw) return `<span class="js-kw">${kw}</span>`;
		if (num) return `<span class="js-num">${num}</span>`;
		if (prop) return `<span class="js-prop">${prop}</span>`;
		return match;
	});
}

const sdkButtonsHtml = SDK_TABS.map(
	(tab, idx) =>
		`<button type="button" class="sdk-tab" role="tab" id="tab-${tab.id}" aria-controls="sdk-panel" aria-selected="${idx === 0 ? "true" : "false"}" data-sdk="${tab.id}">${tab.label}</button>`,
).join("");

const sdkMapJson = JSON.stringify(
	Object.fromEntries(
		SDK_TABS.map((t) => [t.id, { endpoint: t.endpoint, model: t.model, code: t.code }]),
	),
).replace(/</g, "\\u003c");

const aaBenchRowsHtml = AA_BENCH_ROWS.map(
	(row) => `<tr${row.highlight ? ' class="vibes-row"' : ""}>
	<td>${escapeHtml(row.model)}</td>
	<td class="mono num">${escapeHtml(row.index)}</td>
	<td class="mono num">${escapeHtml(row.paperclip)}</td>
	<td class="mono num">${escapeHtml(row.evalSafe)}</td>
	<td class="mono num">${escapeHtml(row.when2Call)}</td>
	<td class="mono num">${escapeHtml(row.omniscience)}</td>
	<td class="mono num">${escapeHtml(row.hleMc)}</td>
	<td class="mono num">${escapeHtml(row.symmetry)}</td>
	<td class="mono num">${escapeHtml(row.brier)}</td>
	<td class="mono num">${escapeHtml(row.latency)}</td>
	<td class="mono num">${escapeHtml(row.price)}</td>
</tr>`,
).join("");

const geminiBenchRowsHtml = GEMINI_BENCH_ROWS.map((row) => {
	const cells = row.scores
		.map((score) => `<td class="mono num">${score === null ? "N/A" : `${score.toFixed(1)}%`}</td>`)
		.join("");
	return `<tr${row.highlight ? ' class="vibes-row"' : ""}>
	<td>${escapeHtml(row.model)}</td>
	${cells}
</tr>`;
}).join("");

const endpointRowsHtml = ENDPOINT_ROWS.map(
	(row) => `<tr>
	<td><strong>${escapeHtml(row.provider)}</strong></td>
	<td class="mono route-cell">${escapeHtml(row.route)}</td>
	<td class="mono models-cell">${escapeHtml(row.models)}</td>
</tr>`,
).join("");

const firstTab = SDK_TABS[0]!;

const LANDING_BODY = `
<section class="opening">
	<div class="opening-left">
		<header class="top-nav">
			<a href="/" class="brand">Vibes API</a>
			<nav class="nav-links" aria-label="Primary">
				<a class="nav-link active" href="/">Overview</a>
				<a class="nav-link" href="/playground">Playground</a>
				<a class="nav-link" href="/v1/models">Models</a>
			</nav>
		</header>

		<div class="hero-copy">
			<h1>Deterministic yet random.</h1>
			<p>
				Decisions API, powered purely by vibes. Swap your base URL to
				<code class="mono">vibes.anaskhan.me</code> for consistent answers across rephrasings
				with no API key and zero inference bill.
			</p>
			<div class="hero-actions">
				<a href="/playground" class="btn-solid">Open Playground</a>
				<a href="#sdk" class="btn-outline">Swap your base URL</a>
			</div>
		</div>

		<div class="base-line">
			<span>Base URL</span>
			<code class="mono">https://vibes.anaskhan.me</code>
			<span>OpenAI, Gemini, TypeSafe Jev, Perplexity, OpenRouter, Microsoft, Cloudflare Clef, Liquid AI, Vercel AI Gateway</span>
		</div>
	</div>

	<aside class="opening-right" aria-label="Live A vs B tester">
		<div>
			<div class="panel-head">
				<span class="panel-title mono">POST /v1/decisions</span>
				<button type="button" class="run-btn" id="hero-run-btn">Run live check</button>
			</div>

			<div class="prompt-stack">
				<div class="prompt-field">
					<label for="hero-prompt-a">Prompt A</label>
					<input
						id="hero-prompt-a"
						type="text"
						value="Please refund my duplicate invoice charge immediately!"
					/>
				</div>
				<div class="prompt-field">
					<label for="hero-prompt-b">Prompt B (rephrased)</label>
					<input
						id="hero-prompt-b"
						type="text"
						value="Can you reimburse the double billing payment asap?"
					/>
				</div>
			</div>

			<div class="verdict-grid" aria-live="polite">
				<div class="verdict-item">
					<span>Match</span>
					<strong class="mono" id="hero-match">Running...</strong>
				</div>
				<div class="verdict-item">
					<span>Seed</span>
					<strong class="mono" id="hero-seed">...</strong>
				</div>
				<div class="verdict-item">
					<span>refund probability</span>
					<strong class="mono" id="hero-prob">...</strong>
				</div>
			</div>

			<div class="cobalt-prob-track" aria-hidden="true">
				<div class="cobalt-prob-fill" id="hero-bar"></div>
			</div>
		</div>

		<pre class="json-box mono" id="hero-json">Running live check...</pre>
	</aside>
</section>

<main>
	<section class="wrap" id="sdk">
		<div class="section-head">
			<div>
				<h2 class="section-title">Drop-in SDK switcher</h2>
				<p class="section-sub">One base URL across nine SDKs. Keep your existing client library and request schema. Any string works as the API key.</p>
			</div>
		</div>

		<div class="sdk-layout">
			<div class="sdk-rail" role="tablist" aria-label="Provider SDKs">
				${sdkButtonsHtml}
			</div>
			<div class="sdk-stage" id="sdk-panel" role="tabpanel">
				<div class="sdk-bar">
					<div class="sdk-meta mono">
						<strong id="sdk-endpoint">${escapeHtml(firstTab.endpoint)}</strong>
						<span id="sdk-model">${escapeHtml(firstTab.model)}</span>
					</div>
					<button type="button" class="copy-btn" id="sdk-copy-btn">
						<span id="sdk-copy-label">Copy snippet</span>
					</button>
				</div>
				<pre class="sdk-code mono" id="sdk-code">${highlightJs(firstTab.code)}</pre>
			</div>
		</div>
	</section>

	<section class="wrap" id="benchmarks">
		<div class="section-head">
			<div>
				<h2 class="section-title">Benchmarks</h2>
				<p class="section-sub">AA Decision Index v2.1 and Google Gemini Decision 2 suite compared against vibes-1.</p>
			</div>
		</div>

		<div class="table-wrap">
			<div class="table-caption">
				<strong>AA Decision Index v2.1</strong>
				<span class="mono">6 sub-benchmarks, Brier (lower is better), latency, input $/1M tok</span>
			</div>
			<table class="bench-table">
				<thead>
					<tr>
						<th>Model</th>
						<th>AA Index v2.1</th>
						<th>Paperclip</th>
						<th>EvalSafe</th>
						<th>When2Call</th>
						<th>Omniscience</th>
						<th>HLE-MC</th>
						<th>Symmetry</th>
						<th>Brier</th>
						<th>Latency</th>
						<th>$/1M tok</th>
					</tr>
				</thead>
				<tbody>
					${aaBenchRowsHtml}
				</tbody>
			</table>
		</div>

		<div class="table-wrap">
			<div class="table-caption">
				<strong>Google Gemini Decision 2 suite</strong>
				<span class="mono">Accuracy across 6 multi-choice and multimodal benchmarks</span>
			</div>
			<table class="bench-table">
				<thead>
					<tr>
						<th>Model</th>
						<th>MMLU-Pro</th>
						<th>LongBench v2</th>
						<th>RewardBench 2</th>
						<th>Global-MMLU-Lite</th>
						<th>MMMU-Pro</th>
						<th>Video-MME</th>
					</tr>
				</thead>
				<tbody>
					${geminiBenchRowsHtml}
				</tbody>
			</table>
		</div>
	</section>

	<section class="wrap" id="endpoints">
		<div class="section-head">
			<div>
				<h2 class="section-title">Endpoints</h2>
				<p class="section-sub">Every provider route accepts JSON requests with no registration or billing setup.</p>
			</div>
			<a class="btn-outline btn-sm mono" href="/v1/models">/v1/models</a>
		</div>

		<div class="table-wrap">
			<table class="bench-table">
				<thead>
					<tr>
						<th>Provider</th>
						<th>Endpoint</th>
						<th>Models</th>
					</tr>
				</thead>
				<tbody>
					${endpointRowsHtml}
				</tbody>
			</table>
		</div>
	</section>
</main>
`;

const LANDING_SCRIPT = `
(() => {
	const SDK_DATA = ${sdkMapJson};
	const tabs = document.querySelectorAll(".sdk-tab");
	const endpointEl = document.getElementById("sdk-endpoint");
	const modelEl = document.getElementById("sdk-model");
	const codeEl = document.getElementById("sdk-code");
	const copyBtn = document.getElementById("sdk-copy-btn");
	const copyLabel = document.getElementById("sdk-copy-label");
	let currentId = "openai";
	let copyTimer = null;

	function esc(s) {
		return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
	}

	function highlightJs(code) {
		const re = /(\\/\\/[^\\n]*)|(&quot;(?:\\\\.|[^&]|&(?!quot;))*?&quot;)|(\\b(?:import|from|const|let|var|await|async|new|return|true|false|null)\\b)|(\\b\\d+(?:\\.\\d+)?\\b)|(\\b[A-Za-z_][A-Za-z0-9_]*(?=\\s*:))/g;
		return esc(code).replace(re, (m, com, str, kw, num, prop) => {
			if (com) return '<span class="js-com">' + com + "</span>";
			if (str) return '<span class="js-str">' + str + "</span>";
			if (kw) return '<span class="js-kw">' + kw + "</span>";
			if (num) return '<span class="js-num">' + num + "</span>";
			if (prop) return '<span class="js-prop">' + prop + "</span>";
			return m;
		});
	}

	function highlightJson(text) {
		const re = /(&quot;(?:\\\\.|[^&]|&(?!quot;))*?&quot;)(\\s*:)?|(\\b(?:true|false)\\b)|(\\bnull\\b)|(-?\\b\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?\\b)|([{}[\\],:])/g;
		return esc(text).replace(re, (m, str, colon, bool, nul, num, punc) => {
			if (str) {
				return colon
					? '<span class="tok-key">' + str + '</span><span class="tok-punc">' + colon + "</span>"
					: '<span class="tok-str">' + str + "</span>";
			}
			if (bool) return '<span class="tok-bool">' + bool + "</span>";
			if (nul) return '<span class="tok-null">' + nul + "</span>";
			if (num) return '<span class="tok-num">' + num + "</span>";
			if (punc) return '<span class="tok-punc">' + punc + "</span>";
			return m;
		});
	}

	tabs.forEach((tab) => {
		tab.addEventListener("click", () => {
			const id = tab.getAttribute("data-sdk");
			if (!id || !SDK_DATA[id]) return;
			currentId = id;
			tabs.forEach((t) => t.setAttribute("aria-selected", t === tab ? "true" : "false"));
			endpointEl.textContent = SDK_DATA[id].endpoint;
			modelEl.textContent = SDK_DATA[id].model;
			codeEl.innerHTML = highlightJs(SDK_DATA[id].code);
		});
	});

	if (copyBtn) {
		copyBtn.addEventListener("click", async () => {
			const text = SDK_DATA[currentId]?.code || "";
			try {
				await navigator.clipboard.writeText(text);
				copyLabel.textContent = "Copied";
			} catch {
				copyLabel.textContent = "Failed";
			}
			if (copyTimer) clearTimeout(copyTimer);
			copyTimer = setTimeout(() => {
				copyLabel.textContent = "Copy snippet";
			}, 1400);
		});
	}

	const heroRunBtn = document.getElementById("hero-run-btn");
	const heroPromptA = document.getElementById("hero-prompt-a");
	const heroPromptB = document.getElementById("hero-prompt-b");
	const heroMatch = document.getElementById("hero-match");
	const heroSeed = document.getElementById("hero-seed");
	const heroProb = document.getElementById("hero-prob");
	const heroBar = document.getElementById("hero-bar");
	const heroJson = document.getElementById("hero-json");
	let heroRunning = false;

	async function postDecision(input) {
		const res = await fetch("/v1/decisions", {
			method: "POST",
			headers: { "Content-Type": "application/json", Authorization: "Bearer vibes-demo" },
			body: JSON.stringify({
				model: "gpt-6-luna",
				input,
				questions: [
					{ type: "predicate", name: "refund", instructions: "Is the user asking for a refund?" },
				],
			}),
		});
		const body = await res.json();
		if (!res.ok) {
			throw new Error((body && body.error && body.error.message) || "HTTP " + res.status);
		}
		return {
			body,
			match: res.headers.get("X-Vibes-Match") || "exact",
			jaccard: res.headers.get("X-Vibes-Jaccard") || "1.00",
			seed: res.headers.get("X-Vibes-Seed") || "",
		};
	}

	async function runHeroCheck() {
		if (heroRunning || !heroPromptA || !heroPromptB) return;
		heroRunning = true;
		if (heroRunBtn) heroRunBtn.disabled = true;
		heroMatch.textContent = "Running...";
		heroMatch.className = "mono";
		try {
			const resA = await postDecision(heroPromptA.value);
			const resB = await postDecision(heroPromptB.value);
			const same = Boolean(resA.seed && resA.seed === resB.seed);
			const ansB = Array.isArray(resB.body.answers) ? resB.body.answers[0] : null;
			const prob = ansB && typeof ansB.probability === "number" ? ansB.probability : 0;

			heroMatch.textContent = resB.match + " (" + resB.jaccard + ")";
			heroMatch.className = "mono " + (same ? "is-match" : "is-diff");
			heroSeed.textContent = same
				? resB.seed.slice(0, 10) + " (same)"
				: resA.seed.slice(0, 6) + " != " + resB.seed.slice(0, 6);
			heroSeed.className = "mono " + (same ? "is-match" : "is-diff");
			heroProb.textContent = prob.toFixed(6);
			heroBar.style.transform = "scaleX(" + Math.max(0, Math.min(1, prob)).toFixed(6) + ")";
			if (heroJson) {
				heroJson.innerHTML = highlightJson(JSON.stringify(resB.body, null, 2));
			}
		} catch (err) {
			heroMatch.textContent = "Error";
			heroMatch.className = "mono is-diff";
			heroSeed.textContent = "unavailable";
			heroProb.textContent = "0";
			heroBar.style.transform = "scaleX(0)";
			if (heroJson) heroJson.textContent = String(err);
		} finally {
			heroRunning = false;
			if (heroRunBtn) heroRunBtn.disabled = false;
		}
	}

	if (heroRunBtn) heroRunBtn.addEventListener("click", runHeroCheck);
	[heroPromptA, heroPromptB].forEach((el) => {
		if (!el) return;
		el.addEventListener("keydown", (e) => {
			if (e.key === "Enter") runHeroCheck();
		});
	});
	runHeroCheck();
})();
`;

export const LANDING_HTML = renderPage({
	title: "Vibes API, deterministic yet random",
	description:
		"Deterministic yet random. Zero-auth drop-in replacement for OpenAI, Gemini, TypeSafe Jev, Perplexity, OpenRouter, Microsoft Foundry, Cloudflare Clef, Liquid AI, and Vercel AI Gateway Decisions APIs.",
	activeNav: "overview",
	embeddedHeader: true,
	body: LANDING_BODY,
	script: LANDING_SCRIPT,
});
