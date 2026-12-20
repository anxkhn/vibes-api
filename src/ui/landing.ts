import { renderPage } from "./styles.ts";

const COPY_SVG = `<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
	<rect x="5" y="5" width="9" height="9" rx="1" stroke="currentColor" stroke-width="1.4"/>
	<path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5" stroke="currentColor" stroke-width="1.4"/>
</svg>`;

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
		/(\/\/[^\n]*)|(&quot;(?:\\.|[^&]|&(?!quot;))*?&quot;)|(\b(?:import|from|const|let|var|await|async|new|return|true|false|null)\b)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_][A-Za-z0-9_]*(?=\s*:))|([{}[\](),;])/g;
	return escaped.replace(tokenRe, (match, com, str, kw, num, prop, punc) => {
		if (com) return `<span class="tok-com">${com}</span>`;
		if (str) return `<span class="tok-str">${str}</span>`;
		if (kw) return `<span class="tok-kw">${kw}</span>`;
		if (num) return `<span class="tok-num">${num}</span>`;
		if (prop) return `<span class="tok-prop">${prop}</span>`;
		if (punc) return `<span class="tok-punc">${punc}</span>`;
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

const firstTab = SDK_TABS[0]!;

const LANDING_BODY = `
<section class="hero-section">
	<div>
		<h1 class="hero-title">Decisions API, powered purely by vibes.</h1>
		<p class="hero-lead">Deterministic yet random. Zero-auth drop-in replacement for 2026 Decisions SDKs at <span class="mono">vibes.anaskhan.me</span>.</p>
		<div class="hero-actions">
			<a class="btn btn-primary" href="/playground">Open Playground</a>
			<a class="btn btn-secondary" href="#sdk-swap">SDK examples</a>
		</div>
	</div>

	<aside class="live-check" aria-label="Live stability check">
		<div class="live-check-head">
			<span>POST /v1/decisions</span>
			<button type="button" class="btn btn-ghost btn-sm" id="hero-run-btn">Run live check</button>
		</div>
		<div class="live-check-body">
			<div class="live-prompt-row">
				<span class="live-tag">A</span>
				<input type="text" class="live-input" id="hero-prompt-a" aria-label="Prompt A" value="Please refund my duplicate invoice charge immediately!" />
			</div>
			<div class="live-prompt-row">
				<span class="live-tag">B</span>
				<input type="text" class="live-input" id="hero-prompt-b" aria-label="Prompt B" value="Can you reimburse the double billing payment asap?" />
			</div>
			<div class="live-readout" aria-live="polite">
				<div class="live-readout-row">
					<span class="live-readout-key">X-Vibes-Match</span>
					<span class="live-readout-val" id="hero-match">Running...</span>
				</div>
				<div class="live-readout-row">
					<span class="live-readout-key">X-Vibes-Seed</span>
					<span class="live-readout-val" id="hero-seed">...</span>
				</div>
				<div class="live-readout-row">
					<span class="live-readout-key">answers.refund</span>
					<span class="live-readout-val" id="hero-prob">...</span>
				</div>
				<div class="live-bar-track" aria-hidden="true">
					<div class="live-bar-fill" id="hero-bar"></div>
				</div>
				<pre class="live-json" id="hero-json"></pre>
			</div>
		</div>
	</aside>
</section>

<section class="landing-section" id="sdk-swap">
	<div class="section-head">
		<h2 class="section-title">Drop-in SDK switcher</h2>
	</div>

	<div class="sdk-shell">
		<div class="sdk-tabs" role="tablist" aria-label="Provider SDK examples">
			${sdkButtonsHtml}
		</div>
		<div id="sdk-panel" role="tabpanel">
			<div class="sdk-meta-bar">
				<div class="sdk-meta-info">
					<span class="sdk-endpoint" id="sdk-endpoint">${escapeHtml(firstTab.endpoint)}</span>
					<span class="sdk-model" id="sdk-model">${escapeHtml(firstTab.model)}</span>
				</div>
				<button type="button" class="sdk-copy-btn" id="sdk-copy-btn">
					${COPY_SVG}
					<span id="sdk-copy-label">Copy</span>
				</button>
			</div>
			<div class="sdk-code-wrap">
				<pre class="sdk-code" id="sdk-code">${highlightJs(firstTab.code)}</pre>
			</div>
		</div>
	</div>
</section>

<section class="landing-section" id="benchmarks">
	<div class="section-head">
		<h2 class="section-title">Benchmarks</h2>
		<span class="mono" style="font-size:12px;color:var(--ink-muted)">AA Decision Index v2.1 + Google Gemini Decision 2 suite</span>
	</div>

	<div class="matrix-wrap">
		<table class="matrix-table">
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
				<tr class="bench-row-vibes">
					<td class="matrix-provider">vibes-1</td>
					<td class="mono">45.9</td>
					<td class="mono">48.7</td>
					<td class="mono">47.2</td>
					<td class="mono">33.5</td>
					<td class="mono">37.4</td>
					<td class="mono">34.8</td>
					<td class="mono">66.7</td>
					<td class="mono">0.399</td>
					<td class="mono">&lt;1 ms</td>
					<td class="mono">$0.000</td>
				</tr>
				<tr>
					<td class="matrix-provider">gemini-decision-2</td>
					<td class="mono">78.6</td>
					<td class="mono">80.4</td>
					<td class="mono">91.1</td>
					<td class="mono">96.1</td>
					<td class="mono">79.4</td>
					<td class="mono">47.4</td>
					<td class="mono">81.5</td>
					<td class="mono">0.138</td>
					<td class="mono">123 ms</td>
					<td class="mono">$0.100</td>
				</tr>
				<tr>
					<td class="matrix-provider">d1.3-ultra</td>
					<td class="mono">76.4</td>
					<td class="mono">77.2</td>
					<td class="mono">89.7</td>
					<td class="mono">97.0</td>
					<td class="mono">66.3</td>
					<td class="mono">48.3</td>
					<td class="mono">86.2</td>
					<td class="mono">0.148</td>
					<td class="mono">191 ms</td>
					<td class="mono">$0.042</td>
				</tr>
				<tr>
					<td class="matrix-provider">pplx-decider-v1.3</td>
					<td class="mono">70.4</td>
					<td class="mono">68.7</td>
					<td class="mono">89.1</td>
					<td class="mono">94.6</td>
					<td class="mono">58.9</td>
					<td class="mono">42.9</td>
					<td class="mono">77.9</td>
					<td class="mono">0.180</td>
					<td class="mono">289 ms</td>
					<td class="mono">$0.020</td>
				</tr>
				<tr>
					<td class="matrix-provider">Microsoft-Decision-1.1</td>
					<td class="mono">67.8</td>
					<td class="mono">58.7</td>
					<td class="mono">88.8</td>
					<td class="mono">95.1</td>
					<td class="mono">60.5</td>
					<td class="mono">46.1</td>
					<td class="mono">75.7</td>
					<td class="mono">0.160</td>
					<td class="mono">123 ms</td>
					<td class="mono">$0.042</td>
				</tr>
				<tr>
					<td class="matrix-provider">jev-1.14</td>
					<td class="mono">66.2</td>
					<td class="mono">57.5</td>
					<td class="mono">91.1</td>
					<td class="mono">84.4</td>
					<td class="mono">60.1</td>
					<td class="mono">44.5</td>
					<td class="mono">74.5</td>
					<td class="mono">0.187</td>
					<td class="mono">92 ms</td>
					<td class="mono">$0.042</td>
				</tr>
				<tr>
					<td class="matrix-provider">Clef</td>
					<td class="mono">60.3</td>
					<td class="mono">54.4</td>
					<td class="mono">85.7</td>
					<td class="mono">77.2</td>
					<td class="mono">57.1</td>
					<td class="mono">42.6</td>
					<td class="mono">56.6</td>
					<td class="mono">0.227</td>
					<td class="mono">354 ms</td>
					<td class="mono">$0.240</td>
				</tr>
				<tr>
					<td class="matrix-provider">gpt-6-luna-decisions</td>
					<td class="mono">60.3</td>
					<td class="mono">52.9</td>
					<td class="mono">85.2</td>
					<td class="mono">79.5</td>
					<td class="mono">60.2</td>
					<td class="mono">42.6</td>
					<td class="mono">54.9</td>
					<td class="mono">0.186</td>
					<td class="mono">206 ms</td>
					<td class="mono">$0.100</td>
				</tr>
			</tbody>
		</table>
	</div>

	<div class="matrix-wrap" style="margin-top:16px">
		<table class="matrix-table">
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
				<tr class="bench-row-vibes">
					<td class="matrix-provider">vibes-1</td>
					<td class="mono">10.1%</td>
					<td class="mono">24.9%</td>
					<td class="mono">24.3%</td>
					<td class="mono">25.3%</td>
					<td class="mono">11.6%</td>
					<td class="mono">24.9%</td>
				</tr>
				<tr>
					<td class="matrix-provider">gemini-decision-2</td>
					<td class="mono">82.8%</td>
					<td class="mono">64.0%</td>
					<td class="mono">84.0%</td>
					<td class="mono">89.4%</td>
					<td class="mono">70.9%</td>
					<td class="mono">84.0%</td>
				</tr>
				<tr>
					<td class="matrix-provider">d1.3-ultra</td>
					<td class="mono">79.2%</td>
					<td class="mono">57.7%</td>
					<td class="mono">85.5%</td>
					<td class="mono">87.1%</td>
					<td class="mono">61.8%</td>
					<td class="mono">N/A</td>
				</tr>
				<tr>
					<td class="matrix-provider">pplx-decider-v1.3</td>
					<td class="mono">72.1%</td>
					<td class="mono">61.0%</td>
					<td class="mono">81.1%</td>
					<td class="mono">81.0%</td>
					<td class="mono">56.5%</td>
					<td class="mono">N/A</td>
				</tr>
				<tr>
					<td class="matrix-provider">jev-1.14</td>
					<td class="mono">82.2%</td>
					<td class="mono">51.7%</td>
					<td class="mono">78.5%</td>
					<td class="mono">85.0%</td>
					<td class="mono">58.1%</td>
					<td class="mono">N/A</td>
				</tr>
			</tbody>
		</table>
	</div>
</section>

<section class="landing-section" id="matrix">
	<div class="section-head">
		<h2 class="section-title">Endpoints</h2>
		<a class="btn btn-ghost" href="/v1/models">/v1/models</a>
	</div>

	<div class="matrix-wrap">
		<table class="matrix-table">
			<thead>
				<tr>
					<th>Provider</th>
					<th>Endpoint</th>
					<th>Models</th>
				</tr>
			</thead>
			<tbody>
				<tr>
					<td class="matrix-provider">OpenAI</td>
					<td class="matrix-route">/v1/decisions, /openai/v1/decisions</td>
					<td class="matrix-models">gpt-6-luna</td>
				</tr>
				<tr>
					<td class="matrix-provider">Vercel AI Gateway</td>
					<td class="matrix-route">/v1/decisions</td>
					<td class="matrix-models">openai/gpt-6-luna-decisions</td>
				</tr>
				<tr>
					<td class="matrix-provider">Google Gemini</td>
					<td class="matrix-route">/v1beta/decisions</td>
					<td class="matrix-models">gemini-decision-1, gemini-decision-2</td>
				</tr>
				<tr>
					<td class="matrix-provider">TypeSafe Jev</td>
					<td class="matrix-route">/v1/systemone</td>
					<td class="matrix-models">jev-1.13, jev-1.14, jev-1.16</td>
				</tr>
				<tr>
					<td class="matrix-provider">Perplexity</td>
					<td class="matrix-route">/v1/decisions</td>
					<td class="matrix-models">pplx-decider-v1.3, pplx-decider-flash-v1.3, pplx-decider-latest, guardian-1-decider</td>
				</tr>
				<tr>
					<td class="matrix-provider">OpenRouter</td>
					<td class="matrix-route">/api/v1/decisions, /api/v1/systemone</td>
					<td class="matrix-models">typesafe/jev-1.14</td>
				</tr>
				<tr>
					<td class="matrix-provider">Microsoft Foundry</td>
					<td class="matrix-route">/providers/microsoft/v1/systemone</td>
					<td class="matrix-models">microsoft-decision-1, microsoft-decision-1.1</td>
				</tr>
				<tr>
					<td class="matrix-provider">Cloudflare Clef</td>
					<td class="matrix-route">/client/v4/accounts/:id/ai/run</td>
					<td class="matrix-models">@cf/cloudflare/clef, clef-2, clef-flash, clef-omni</td>
				</tr>
				<tr>
					<td class="matrix-provider">Liquid AI</td>
					<td class="matrix-route">/decisions/v1/systemone</td>
					<td class="matrix-models">d1.3, d1.3-ultra, d1.2</td>
				</tr>
				<tr>
					<td class="matrix-provider">Native Vibes</td>
					<td class="matrix-route">/v1/vibes</td>
					<td class="matrix-models">vibes-1</td>
				</tr>
			</tbody>
		</table>
	</div>
</section>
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
		const re = /(\\/\\/[^\\n]*)|(&quot;(?:\\\\.|[^&]|&(?!quot;))*?&quot;)|(\\b(?:import|from|const|let|var|await|async|new|return|true|false|null)\\b)|(\\b\\d+(?:\\.\\d+)?\\b)|(\\b[A-Za-z_][A-Za-z0-9_]*(?=\\s*:))|([{}[\\](),;])/g;
		return esc(code).replace(re, (m, com, str, kw, num, prop, punc) => {
			if (com) return '<span class="tok-com">' + com + "</span>";
			if (str) return '<span class="tok-str">' + str + "</span>";
			if (kw) return '<span class="tok-kw">' + kw + "</span>";
			if (num) return '<span class="tok-num">' + num + "</span>";
			if (prop) return '<span class="tok-prop">' + prop + "</span>";
			if (punc) return '<span class="tok-punc">' + punc + "</span>";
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
				copyLabel.textContent = "Copy";
			}, 1500);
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
		return {
			body,
			match: res.headers.get("X-Vibes-Match") || "unknown",
			jaccard: res.headers.get("X-Vibes-Jaccard") || "0",
			seed: res.headers.get("X-Vibes-Seed") || "",
		};
	}

	async function runHeroCheck() {
		if (heroRunning || !heroPromptA || !heroPromptB) return;
		heroRunning = true;
		if (heroRunBtn) heroRunBtn.disabled = true;
		heroMatch.textContent = "Running...";
		heroMatch.className = "live-readout-val";
		try {
			const resA = await postDecision(heroPromptA.value);
			const resB = await postDecision(heroPromptB.value);
			const same = Boolean(resA.seed && resA.seed === resB.seed);
			const ansB = Array.isArray(resB.body.answers) ? resB.body.answers[0] : null;
			const prob = ansB && typeof ansB.probability === "number" ? ansB.probability : 0;

			heroMatch.textContent = resB.match + " (J = " + resB.jaccard + ")";
			heroMatch.className = "live-readout-val " + (same ? "is-match" : "is-distinct");
			heroSeed.textContent = same
				? resB.seed.slice(0, 12) + " (A === B)"
				: resA.seed.slice(0, 8) + " !== " + resB.seed.slice(0, 8);
			heroSeed.className = "live-readout-val " + (same ? "is-match" : "is-distinct");
			heroProb.textContent = prob.toFixed(6);
			heroBar.style.transform = "scaleX(" + Math.max(0, Math.min(1, prob)).toFixed(6) + ")";
			if (heroJson) {
				heroJson.innerHTML = highlightJson(JSON.stringify(resB.body, null, 2));
			}
		} catch {
			heroMatch.textContent = "Error";
			heroMatch.className = "live-readout-val is-distinct";
			heroSeed.textContent = "unavailable";
			heroProb.textContent = "0";
			heroBar.style.transform = "scaleX(0)";
			if (heroJson) heroJson.textContent = "";
		} finally {
			heroRunning = false;
			if (heroRunBtn) heroRunBtn.disabled = false;
		}
	}

	if (heroRunBtn) heroRunBtn.addEventListener("click", runHeroCheck);
	runHeroCheck();
})();
`;

export const LANDING_HTML = renderPage({
	title: "Vibes API, deterministic yet random",
	description:
		"Deterministic yet random. Zero-auth drop-in replacement for OpenAI, Gemini, TypeSafe Jev, Perplexity, OpenRouter, Microsoft Foundry, Cloudflare Clef, Liquid AI, and Vercel AI Gateway Decisions APIs.",
	activeNav: "overview",
	body: LANDING_BODY,
	script: LANDING_SCRIPT,
});
