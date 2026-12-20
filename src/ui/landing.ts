import { renderPage } from "./styles.ts";

const ARROW_SVG = `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
	<path d="M3.5 9h11M10.5 5l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const COPY_SVG = `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
	<rect x="5" y="5" width="9" height="9" rx="1.5" stroke="currentColor" stroke-width="1.4"/>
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
	<div class="reveal">
		<h1 class="hero-title">Decisions API, powered purely by vibes.</h1>
		<p class="hero-lead">
			In 2026 every major AI lab launched a Decisions API to return calibrated probabilities, choices, scores, and spans instead of prose.
			vibes.api is a zero-auth, zero-LLM, deterministic drop-in replacement at <span class="mono">vibes.anaskhan.me</span>. Swap one <span class="mono">baseURL</span> and keep your existing SDK code intact.
		</p>
		<div class="hero-actions">
			<a class="btn btn-primary" href="/playground">Open Playground ${ARROW_SVG}</a>
			<a class="btn btn-secondary" href="#sdk-swap">See 1-line SDK swap</a>
		</div>
		<div class="hero-meta-strip">
			<div class="hero-meta-item">
				<span class="hero-meta-value">9 dialects</span>
				<span class="hero-meta-label">OpenAI, Gemini, Jev, Clef, and more</span>
			</div>
			<div class="hero-meta-item">
				<span class="hero-meta-value">$0.00 / req</span>
				<span class="hero-meta-label">No API key, no GPU, no token bill</span>
			</div>
			<div class="hero-meta-item">
				<span class="hero-meta-value">8-band LSH</span>
				<span class="hero-meta-label">Stable across rewording and typos</span>
			</div>
		</div>
	</div>

	<aside class="instrument-plate reveal reveal-delay-1" aria-label="Perturbation stability example">
		<div class="plate-header">
			<span>Calibration stability check</span>
			<span class="plate-badge">Identical vibe</span>
		</div>
		<div class="plate-body">
			<div class="plate-prompt-pair">
				<div class="plate-prompt-row">
					<span class="plate-tag">A</span>
					<span class="plate-prompt-text">Please refund my duplicate invoice charge immediately!</span>
				</div>
				<div class="plate-prompt-row">
					<span class="plate-tag">B</span>
					<span class="plate-prompt-text">Can you reimburse the double billing payment asap?</span>
				</div>
			</div>
			<div class="plate-converge">
				<span class="plate-converge-line"></span>
				<span>Canonical + 8-band LSH</span>
				<span class="plate-converge-line"></span>
			</div>
			<div class="plate-readout">
				<div class="plate-readout-row">
					<span class="plate-readout-key">X-Vibes-Match</span>
					<span class="plate-readout-val">exact / lsh (J = 1.00)</span>
				</div>
				<div class="plate-readout-row">
					<span class="plate-readout-key">X-Vibes-Seed</span>
					<span class="plate-readout-val">a94f2c18e0b3... (A === B)</span>
				</div>
				<div class="plate-readout-row">
					<span class="plate-readout-key">answers.refund</span>
					<span class="plate-readout-val">0.841203</span>
				</div>
				<div class="plate-bar-track" aria-hidden="true">
					<div class="plate-bar-fill" style="width: 84.1%"></div>
				</div>
			</div>
		</div>
	</aside>
</section>

<section class="landing-section" id="pipeline">
	<div class="section-head">
		<div>
			<h2 class="section-title">How a vibe stays deterministic</h2>
			<p class="section-desc">Three lightweight stages run on Cloudflare Workers to keep paraphrased prompts pinned to the same seed while keeping opposite negations separate.</p>
		</div>
	</div>

	<div class="pipeline-grid">
		<article class="pipeline-stage">
			<div class="stage-top">
				<span class="stage-num">Stage 1</span>
				<span class="stage-metric">Canonicalizer</span>
			</div>
			<h3 class="stage-title">Deterministic normalization</h3>
			<p class="stage-body">Expands English contractions, strips polite filler phrases, folds common domain synonyms, and normalizes punctuation so reworded requests collapse to one clean string.</p>
			<div class="stage-spec">contractions -> filler strip -> synonym fold<br/>negation polarity preserved separately</div>
		</article>

		<div class="pipeline-connector" aria-hidden="true">${ARROW_SVG}</div>

		<article class="pipeline-stage">
			<div class="stage-top">
				<span class="stage-num">Stage 2</span>
				<span class="stage-metric">Edge KV + LSH</span>
			</div>
			<h3 class="stage-title">8-band MinHash LSH</h3>
			<p class="stage-body">Computes 16-hash MinHash signatures over tokens and character 3-grams, split into 8 bands of 2 rows on Cloudflare KV. Candidates must pass a 0.55 exact Jaccard check and matching negation polarity.</p>
			<div class="stage-spec">8 bands x 2 rows | J >= 0.55<br/>negation guard blocks opposite flips</div>
		</article>

		<div class="pipeline-connector" aria-hidden="true">${ARROW_SVG}</div>

		<article class="pipeline-stage">
			<div class="stage-top">
				<span class="stage-num">Stage 3</span>
				<span class="stage-metric">xoshiro128**</span>
			</div>
			<h3 class="stage-title">Calibrated Vibe PRNG</h3>
			<p class="stage-body">Seeds a deterministic xoshiro128** PRNG per question ID and dialect, sampling normalized probabilities that sum to 1.0, ordinal scores, text spans, and bounding boxes.</p>
			<div class="stage-spec">noul | choice | multi_choice | score<br/>locate | box | order | zero LLM calls</div>
		</article>
	</div>
</section>

<section class="landing-section" id="sdk-swap">
	<div class="section-head">
		<div>
			<h2 class="section-title">Drop-in SDK switcher</h2>
			<p class="section-desc">Point any official 2026 Decisions SDK at <span class="mono">https://vibes.anaskhan.me</span>. Any API key string is accepted, and every response includes diagnostic <span class="mono">X-Vibes-*</span> headers.</p>
		</div>
	</div>

	<div class="sdk-shell">
		<div class="sdk-tabs" role="tablist" aria-label="Provider SDK examples">
			${sdkButtonsHtml}
		</div>
		<div id="sdk-panel" role="tabpanel">
			<div class="sdk-meta-bar">
				<div class="sdk-meta-info">
					<span class="sdk-endpoint-pill" id="sdk-endpoint">${escapeHtml(firstTab.endpoint)}</span>
					<span class="sdk-model-label">model: <strong id="sdk-model" style="color:#e5ebf5">${escapeHtml(firstTab.model)}</strong></span>
				</div>
				<button type="button" class="sdk-copy-btn" id="sdk-copy-btn">
					${COPY_SVG}
					<span id="sdk-copy-label">Copy snippet</span>
				</button>
			</div>
			<div class="sdk-code-wrap">
				<pre class="sdk-code" id="sdk-code">${escapeHtml(firstTab.code)}</pre>
			</div>
		</div>
	</div>
</section>

<section class="landing-section" id="matrix">
	<div class="section-head">
		<div>
			<h2 class="section-title">Provider and endpoint matrix</h2>
			<p class="section-desc">All routes support CORS, return <span class="mono">X-Vibes-Dialect</span>, <span class="mono">X-Vibes-Match</span>, <span class="mono">X-Vibes-Seed</span>, <span class="mono">X-Vibes-Canonical</span>, and <span class="mono">X-Vibes-Jaccard</span>, and require zero authentication.</p>
		</div>
		<a class="btn btn-ghost" href="/v1/models">Inspect /v1/models JSON</a>
	</div>

	<div class="matrix-wrap">
		<table class="matrix-table">
			<thead>
				<tr>
					<th>Provider</th>
					<th>POST endpoint</th>
					<th>Supported models</th>
					<th>Schema</th>
				</tr>
			</thead>
			<tbody>
				<tr>
					<td class="matrix-provider">OpenAI</td>
					<td class="matrix-route">/v1/decisions, /openai/v1/decisions</td>
					<td class="matrix-models">gpt-6-luna</td>
					<td><span class="schema-tag">Array questions</span></td>
				</tr>
				<tr>
					<td class="matrix-provider">Vercel AI Gateway</td>
					<td class="matrix-route">/v1/decisions</td>
					<td class="matrix-models">openai/gpt-6-luna-decisions</td>
					<td><span class="schema-tag">Array + gateway meta</span></td>
				</tr>
				<tr>
					<td class="matrix-provider">Google Gemini</td>
					<td class="matrix-route">/v1beta/decisions</td>
					<td class="matrix-models">gemini-decision-1, gemini-decision-2</td>
					<td><span class="schema-tag">Map + modality usage</span></td>
				</tr>
				<tr>
					<td class="matrix-provider">TypeSafe Jev</td>
					<td class="matrix-route">/v1/systemone</td>
					<td class="matrix-models">jev-1.13, jev-1.14, jev-1.16</td>
					<td><span class="schema-tag">System One map</span></td>
				</tr>
				<tr>
					<td class="matrix-provider">Perplexity</td>
					<td class="matrix-route">/v1/decisions</td>
					<td class="matrix-models">pplx-decider-v1.3, pplx-decider-flash-v1.3, pplx-decider-latest, guardian-1-decider</td>
					<td><span class="schema-tag">System One map</span></td>
				</tr>
				<tr>
					<td class="matrix-provider">OpenRouter</td>
					<td class="matrix-route">/api/v1/decisions, /api/v1/systemone</td>
					<td class="matrix-models">typesafe/jev-1.14</td>
					<td><span class="schema-tag">System One + cost: 0</span></td>
				</tr>
				<tr>
					<td class="matrix-provider">Microsoft Foundry</td>
					<td class="matrix-route">/providers/microsoft/v1/systemone</td>
					<td class="matrix-models">microsoft-decision-1, microsoft-decision-1.1</td>
					<td><span class="schema-tag">System One map</span></td>
				</tr>
				<tr>
					<td class="matrix-provider">Cloudflare Clef</td>
					<td class="matrix-route">/client/v4/accounts/:id/ai/run</td>
					<td class="matrix-models">@cf/cloudflare/clef, clef-2, clef-flash, clef-omni</td>
					<td><span class="schema-tag">CF envelope</span></td>
				</tr>
				<tr>
					<td class="matrix-provider">Liquid AI</td>
					<td class="matrix-route">/decisions/v1/systemone</td>
					<td class="matrix-models">d1.3, d1.3-ultra, d1.2</td>
					<td><span class="schema-tag">System One map</span></td>
				</tr>
				<tr>
					<td class="matrix-provider">Native Vibes</td>
					<td class="matrix-route">/v1/vibes</td>
					<td class="matrix-models">vibes-1</td>
					<td><span class="schema-tag">Shorthand or map</span></td>
				</tr>
			</tbody>
		</table>
	</div>
</section>

<div class="cta-band">
	<div>
		<h2 class="cta-band-title">Test perturbation stability live</h2>
		<p class="cta-band-desc">Compare paraphrased prompts side by side, trigger the negation guard, inspect KV LSH headers, and export ready-to-run cURL or fetch snippets.</p>
	</div>
	<a class="btn btn-primary" href="/playground">Launch Playground ${ARROW_SVG}</a>
</div>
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

	tabs.forEach((tab) => {
		tab.addEventListener("click", () => {
			const id = tab.getAttribute("data-sdk");
			if (!id || !SDK_DATA[id]) return;
			currentId = id;
			tabs.forEach((t) => t.setAttribute("aria-selected", t === tab ? "true" : "false"));
			endpointEl.textContent = SDK_DATA[id].endpoint;
			modelEl.textContent = SDK_DATA[id].model;
			codeEl.textContent = SDK_DATA[id].code;
		});
	});

	if (copyBtn) {
		copyBtn.addEventListener("click", async () => {
			const text = SDK_DATA[currentId]?.code || "";
			try {
				await navigator.clipboard.writeText(text);
				copyLabel.textContent = "Copied";
			} catch {
				copyLabel.textContent = "Copy failed";
			}
			if (copyTimer) clearTimeout(copyTimer);
			copyTimer = setTimeout(() => {
				copyLabel.textContent = "Copy snippet";
			}, 1600);
		});
	}
})();
`;

export const LANDING_HTML = renderPage({
	title: "vibes.api, deterministic Decisions API",
	description:
		"Zero-auth, zero-LLM, deterministic drop-in replacement for OpenAI, Gemini, TypeSafe Jev, Perplexity, OpenRouter, Microsoft Foundry, Cloudflare Clef, Liquid AI, and Vercel AI Gateway Decisions APIs.",
	activeNav: "overview",
	body: LANDING_BODY,
	script: LANDING_SCRIPT,
});
