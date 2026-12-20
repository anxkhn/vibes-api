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
			<h1>Deterministic, yet random.</h1>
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
					<div class="perturb-bar" role="group" aria-label="Perturbation Matrix">
						<span class="perturb-label">Mutate B</span>
						<button type="button" class="mutate-btn" data-mutation="original">Original</button>
						<button type="button" class="mutate-btn active" data-mutation="synonym">Synonym</button>
						<button type="button" class="mutate-btn" data-mutation="typo">Typo</button>
						<button type="button" class="mutate-btn" data-mutation="caps">All Caps</button>
						<button type="button" class="mutate-btn" data-mutation="reordered">Reordered</button>
						<button type="button" class="mutate-btn" data-mutation="negated">Negated ("not")</button>
					</div>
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

			<div class="dial-plate" aria-label="Vibe calibration dial">
				<div class="dial-head mono">
					<span>VIBE CALIBRATION DIAL</span>
					<span class="dial-state" id="hero-dial-state">CALIBRATING</span>
				</div>
				<svg class="dial-svg" viewBox="0 0 320 122" fill="none" aria-hidden="true">
					<path
						d="M 84 104 C 94 42, 126 88, 160 92 C 194 88, 226 42, 236 104 Z"
						fill="rgba(255, 255, 255, 0.08)"
						stroke="rgba(255, 255, 255, 0.24)"
						stroke-width="1"
					/>
					<path
						d="M 78 104 A 82 82 0 0 1 242 104"
						stroke="rgba(255, 255, 255, 0.26)"
						stroke-width="1.5"
					/>
					<line x1="78" y1="104" x2="86" y2="104" stroke="rgba(255,255,255,0.65)" stroke-width="1.5" />
					<line x1="102" y1="46" x2="107.7" y2="51.7" stroke="rgba(255,255,255,0.45)" stroke-width="1.2" />
					<line x1="160" y1="22" x2="160" y2="30" stroke="rgba(255,255,255,0.65)" stroke-width="1.5" />
					<line x1="218" y1="46" x2="212.3" y2="51.7" stroke="rgba(255,255,255,0.45)" stroke-width="1.2" />
					<line x1="242" y1="104" x2="234" y2="104" stroke="rgba(255,255,255,0.65)" stroke-width="1.5" />
					<line x1="68" y1="104" x2="252" y2="104" stroke="rgba(255,255,255,0.18)" stroke-width="1" />
					<text x="64" y="108" fill="rgba(255,255,255,0.68)" font-family="JetBrains Mono, monospace" font-size="10" text-anchor="end">0.0</text>
					<text x="160" y="14" fill="rgba(255,255,255,0.68)" font-family="JetBrains Mono, monospace" font-size="10" text-anchor="middle">0.5</text>
					<text x="256" y="108" fill="rgba(255,255,255,0.68)" font-family="JetBrains Mono, monospace" font-size="10" text-anchor="start">1.0</text>
					<g class="dial-ref-group" id="hero-dial-ref">
						<line x1="160" y1="104" x2="160" y2="24" stroke="rgba(255,255,255,0.45)" stroke-width="1.25" stroke-dasharray="3 3" />
						<circle cx="160" cy="22" r="4" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="1.5" />
					</g>
					<g class="dial-needle-group" id="hero-dial-needle">
						<line id="hero-dial-line" x1="160" y1="104" x2="160" y2="26" stroke="#7ce8b1" stroke-width="2.25" stroke-linecap="square" />
						<circle id="hero-dial-tip" cx="160" cy="26" r="3" fill="#7ce8b1" />
					</g>
					<circle cx="160" cy="104" r="4.5" fill="#ffffff" />
					<circle cx="160" cy="104" r="2" fill="#0b1954" />
				</svg>
				<div class="dial-meta mono">
					<span id="hero-dial-ref-readout">Ref A: ...</span>
					<span id="hero-dial-delta">Delta: 0.0 deg</span>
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
	<section class="wrap" id="film">
		<div class="section-head">
			<div>
				<h2 class="section-title">Launch film</h2>
				<p class="section-sub">Fifty seconds on skipping pre-training, post-training, and the research paper.</p>
			</div>
			<a class="btn-secondary mono" href="https://labs.anaskhan.me/debut/gallery/" target="_blank" rel="noreferrer">All 4 cuts</a>
		</div>
		<div class="film-frame">
			<video
				data-vevo
				controls
				playsinline
				preload="metadata"
				poster="https://labs.anaskhan.me/debut/gallery/posters/vibes-v4.jpg"
				data-title="Vibes API launch film"
				data-id="vibes-debut"
			>
				<source src="https://cdn.anaskhan.me/vibes/debut.mp4?v=4" type="video/mp4" />
			</video>
		</div>
	</section>

	<section class="wrap" id="sdk">
		<div class="section-head">
			<div>
				<h2 class="section-title">Drop-in SDK switcher</h2>
				<p class="section-sub">One base URL across nine SDKs. Keep your existing client library and request schema. Any string works as the API key.</p>
			</div>
		</div>

		<div class="sdk-layout">
			<div class="sdk-rail" role="tablist" aria-label="Provider SDKs">
				<span class="sdk-indicator" id="sdk-indicator" aria-hidden="true"></span>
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

	<section class="wrap" id="why">
		<div class="section-head">
			<div>
				<h2 class="section-title">Why it's actually useful</h2>
				<p class="section-sub">A joke API that happens to solve four real engineering annoyances.</p>
			</div>
		</div>

		<div class="use-grid">
			<article class="use-cell">
				<span class="use-num">01</span>
				<h3>Zero-bill CI &amp; SDK integration tests</h3>
				<p>
					Test OpenAI, Gemini, Jev, Perplexity, Microsoft, Clef, and Liquid code paths in pull
					requests without burning tokens or storing provider secrets in CI.
				</p>
			</article>
			<article class="use-cell">
				<span class="use-num">02</span>
				<h3>Deterministic snapshot testing</h3>
				<p>
					The same prompt, or a minor rephrase, returns the exact same calibrated probability shape
					every time so golden fixtures stop flaking.
				</p>
			</article>
			<article class="use-cell">
				<span class="use-num">03</span>
				<h3>Rate-limit &amp; schema stress testing</h3>
				<p>
					Verify <code>noul</code>, <code>predicate</code>, <code>choice</code>,
					<code>multi_choice</code>, <code>score</code>, <code>locate</code>, <code>box</code>, and
					<code>429</code> backoff handling against real wire contracts.
				</p>
			</article>
			<article class="use-cell">
				<span class="use-num">04</span>
				<h3>Pure comedic relief</h3>
				<p>
					Beats GPT-6 Luna on AA-Symmetry v1.1 (66.7 vs 54.9) for <code>$0.000/1M</code> tokens with
					sub-millisecond latency and zero GPUs.
				</p>
			</article>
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

	<section class="wrap" id="limits">
		<div class="section-head">
			<div>
				<h2 class="section-title">Rate limits &amp; fair use</h2>
				<p class="section-sub">Open access with predictable guardrails so CI jobs and load tests behave cleanly.</p>
			</div>
		</div>

		<div class="spec-strip">
			<div class="spec-cell">
				<span class="spec-value">120 req/min</span>
				<span class="spec-label">Per IP window</span>
				<span class="spec-note">IPv6 addresses are normalized to <code>/64</code>.</span>
			</div>
			<div class="spec-cell">
				<span class="spec-value">256 KB</span>
				<span class="spec-label">Max request payload</span>
				<span class="spec-note">Streaming enforced; oversized bodies return <code>413</code>.</span>
			</div>
			<div class="spec-cell">
				<span class="spec-value">100</span>
				<span class="spec-label">Max questions / request</span>
				<span class="spec-note">Applies to both array and map question schemas.</span>
			</div>
			<div class="spec-cell">
				<span class="spec-value">429 + 60s</span>
				<span class="spec-label">Burst response</span>
				<span class="spec-note">Returns <code>Retry-After: 60</code>. Zero auth, zero API key signup.</span>
			</div>
		</div>
	</section>

	<section class="wrap" id="faq">
		<div class="section-head">
			<div>
				<h2 class="section-title">FAQ</h2>
				<p class="section-sub">Short, honest answers about an API with zero neural weights.</p>
			</div>
		</div>

		<div class="faq-list">
			<details class="faq-item">
				<summary class="faq-q">
					<span>Is there an LLM behind this?</span>
					<span class="faq-plus" aria-hidden="true"></span>
				</summary>
				<div class="faq-a">
					<p>
						No. Zero GPUs, zero weights, zero model inference. Every response comes from a
						deterministic PRNG seeded by your canonicalized input and question schema.
					</p>
				</div>
			</details>

			<details class="faq-item">
				<summary class="faq-q">
					<span>Why is the Brier score 0.399?</span>
					<span class="faq-plus" aria-hidden="true"></span>
				</summary>
				<div class="faq-a">
					<p>
						Because vibes-1 guesses with conviction. A flat 0.50 coin flip scores 0.250; sampling
						from a bimodal confidence curve makes it sound decisive while remaining completely
						uninformed.
					</p>
				</div>
			</details>

			<details class="faq-item">
				<summary class="faq-q">
					<span>How did it beat GPT-6 Luna on AA-Symmetry v1.1?</span>
					<span class="faq-plus" aria-hidden="true"></span>
				</summary>
				<div class="faq-a">
					<p>
						AA-Symmetry measures whether a model gives the same answer when you rephrase or reorder
						the input. Text canonicalization plus MinHash LSH gives vibes-1 invariance without
						running a single matrix multiplication.
					</p>
				</div>
			</details>

			<details class="faq-item">
				<summary class="faq-q">
					<span>Will it work with official OpenAI, Gemini, and Perplexity SDKs?</span>
					<span class="faq-plus" aria-hidden="true"></span>
				</summary>
				<div class="faq-a">
					<p>
						Yes. Point <code>baseURL</code> or <code>httpOptions.baseUrl</code> to
						<code>https://vibes.anaskhan.me</code> and pass any non-empty string as the API key. All
						nine provider wire schemas and response envelopes are emulated verbatim.
					</p>
				</div>
			</details>

			<details class="faq-item">
				<summary class="faq-q">
					<span>What happens if I change a word or add a typo?</span>
					<span class="faq-plus" aria-hidden="true"></span>
				</summary>
				<div class="faq-a">
					<p>
						Synonyms, casing changes, word reordering, and light typos resolve to the same seed via
						canonicalization and LSH. Adding a negation word like <code>not</code> or
						<code>never</code> flips polarity and assigns a fresh seed.
					</p>
				</div>
			</details>

			<details class="faq-item">
				<summary class="faq-q">
					<span>Can I use this in production?</span>
					<span class="faq-plus" aria-hidden="true"></span>
				</summary>
				<div class="faq-a">
					<p>
						For CI suites, staging mocks, and rate-limit chaos tests, yes. For any real user
						decision where accuracy matters, definitely not.
					</p>
				</div>
			</details>

			<details class="faq-item">
				<summary class="faq-q">
					<span>Do you store my prompts?</span>
					<span class="faq-plus" aria-hidden="true"></span>
				</summary>
				<div class="faq-a">
					<p>
						Raw prompt text is never stored. Only anonymized MinHash signatures and canonical token
						features are cached in Cloudflare KV for 30 days so rephrased prompts stay locked to
						their seed.
					</p>
				</div>
			</details>
		</div>
	</section>

	<section class="wrap" id="about">
		<div class="about-band">
			<div class="about-copy">
				<h2>About Vibes API</h2>
				<p>
					Built by <a href="https://anaskhan.me" target="_blank" rel="noopener noreferrer">Anas Khan</a>
					as part of <a href="https://labs.anaskhan.me/vibes/" target="_blank" rel="noopener noreferrer">labs.anaskhan.me</a>.
					Open source on <a href="https://github.com/anxkhn/vibes-api" target="_blank" rel="noopener noreferrer">GitHub</a>.
				</p>
			</div>
			<div class="about-links">
				<a
					class="btn-solid btn-sm"
					href="https://labs.anaskhan.me/vibes/"
					target="_blank"
					rel="noopener noreferrer"
				>Watch the launch film</a>
				<a
					class="btn-outline btn-sm"
					href="https://github.com/anxkhn/vibes-api"
					target="_blank"
					rel="noopener noreferrer"
				>GitHub</a>
				<a
					class="btn-outline btn-sm"
					href="https://anaskhan.me"
					target="_blank"
					rel="noopener noreferrer"
				>anaskhan.me</a>
			</div>
		</div>
	</section>
</main>
`;

const LANDING_SCRIPT = `
(() => {
	const SDK_DATA = ${sdkMapJson};
	const tabs = document.querySelectorAll(".sdk-tab");
	const sdkIndicator = document.getElementById("sdk-indicator");
	const endpointEl = document.getElementById("sdk-endpoint");
	const modelEl = document.getElementById("sdk-model");
	const codeEl = document.getElementById("sdk-code");
	const copyBtn = document.getElementById("sdk-copy-btn");
	const copyLabel = document.getElementById("sdk-copy-label");
	let currentId = "openai";
	let copyTimer = null;

	function positionSdkIndicator() {
		if (!sdkIndicator) return;
		const activeTab = document.querySelector('.sdk-tab[aria-selected="true"]');
		if (!activeTab) return;
		const isHorizontal = window.matchMedia("(max-width: 960px)").matches;
		if (isHorizontal) {
			sdkIndicator.style.transform =
				"translate3d(" + activeTab.offsetLeft + "px, 0, 0) scaleX(" + activeTab.offsetWidth + ")";
		} else {
			sdkIndicator.style.transform =
				"translate3d(0, " + activeTab.offsetTop + "px, 0) scaleY(" + activeTab.offsetHeight + ")";
		}
	}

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
			positionSdkIndicator();
		});
	});

	window.addEventListener("resize", positionSdkIndicator);
	requestAnimationFrame(positionSdkIndicator);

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

	const PERTURBATIONS = {
		original: "Please refund my duplicate invoice charge immediately!",
		synonym: "Can you reimburse the double billing payment asap?",
		typo: "Please refnd my duplicate invoce charge immediately!",
		caps: "PLEASE REFUND MY DUPLICATE INVOICE CHARGE IMMEDIATELY!!!",
		reordered: "Immediately charge invoice duplicate refund!",
		negated: "Please do not refund my duplicate invoice charge!",
	};

	const heroRunBtn = document.getElementById("hero-run-btn");
	const heroPromptA = document.getElementById("hero-prompt-a");
	const heroPromptB = document.getElementById("hero-prompt-b");
	const heroMatch = document.getElementById("hero-match");
	const heroSeed = document.getElementById("hero-seed");
	const heroProb = document.getElementById("hero-prob");
	const heroBar = document.getElementById("hero-bar");
	const heroJson = document.getElementById("hero-json");
	const dialNeedle = document.getElementById("hero-dial-needle");
	const dialRef = document.getElementById("hero-dial-ref");
	const dialLine = document.getElementById("hero-dial-line");
	const dialTip = document.getElementById("hero-dial-tip");
	const dialState = document.getElementById("hero-dial-state");
	const dialRefReadout = document.getElementById("hero-dial-ref-readout");
	const dialDelta = document.getElementById("hero-dial-delta");
	const mutateBtns = document.querySelectorAll(".mutate-btn");
	let heroSeq = 0;

	function updateDial(probA, probB, same) {
		const clampedA = Math.max(0, Math.min(1, probA));
		const clampedB = Math.max(0, Math.min(1, probB));
		const degA = (clampedA - 0.5) * 180;
		const degB = (clampedB - 0.5) * 180;
		const diffDeg = Math.abs(degB - degA);
		const color = same ? "#7ce8b1" : "#ff9f89";

		if (dialRef) dialRef.style.transform = "rotate(" + degA.toFixed(2) + "deg)";
		if (dialNeedle) dialNeedle.style.transform = "rotate(" + degB.toFixed(2) + "deg)";
		if (dialLine) dialLine.setAttribute("stroke", color);
		if (dialTip) dialTip.setAttribute("fill", color);
		if (dialState) {
			dialState.textContent = same ? "LOCKED" : "SNAPPED";
			dialState.className = "dial-state " + (same ? "is-match" : "is-diff");
		}
		if (dialRefReadout) dialRefReadout.textContent = "Ref A: " + clampedA.toFixed(4);
		if (dialDelta) dialDelta.textContent = "Delta: " + diffDeg.toFixed(1) + " deg";
	}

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
		if (!heroPromptA || !heroPromptB) return;
		const seq = ++heroSeq;
		if (heroRunBtn) heroRunBtn.disabled = true;
		heroMatch.textContent = "Running...";
		heroMatch.className = "mono";
		try {
			const resA = await postDecision(heroPromptA.value);
			if (seq !== heroSeq) return;
			const resB = await postDecision(heroPromptB.value);
			if (seq !== heroSeq) return;
			const same = Boolean(resA.seed && resA.seed === resB.seed);
			const ansA = Array.isArray(resA.body.answers) ? resA.body.answers[0] : null;
			const ansB = Array.isArray(resB.body.answers) ? resB.body.answers[0] : null;
			const probA = ansA && typeof ansA.probability === "number" ? ansA.probability : 0;
			const prob = ansB && typeof ansB.probability === "number" ? ansB.probability : 0;

			heroMatch.textContent = resB.match + " (" + resB.jaccard + ")";
			heroMatch.className = "mono " + (same ? "is-match" : "is-diff");
			heroSeed.textContent = same
				? resB.seed.slice(0, 10) + " (same)"
				: resA.seed.slice(0, 6) + " != " + resB.seed.slice(0, 6);
			heroSeed.className = "mono " + (same ? "is-match" : "is-diff");
			heroProb.textContent = prob.toFixed(6);
			heroBar.style.transform = "scaleX(" + Math.max(0, Math.min(1, prob)).toFixed(6) + ")";
			heroBar.style.background = same ? "var(--match)" : "var(--diff)";
			updateDial(probA, prob, same);
			if (heroJson) {
				heroJson.innerHTML = highlightJson(JSON.stringify(resB.body, null, 2));
			}
		} catch (err) {
			if (seq !== heroSeq) return;
			heroMatch.textContent = "Error";
			heroMatch.className = "mono is-diff";
			heroSeed.textContent = "unavailable";
			heroProb.textContent = "0";
			heroBar.style.transform = "scaleX(0)";
			if (dialState) {
				dialState.textContent = "ERROR";
				dialState.className = "dial-state is-diff";
			}
			if (heroJson) heroJson.textContent = String(err);
		} finally {
			if (seq === heroSeq && heroRunBtn) heroRunBtn.disabled = false;
		}
	}

	mutateBtns.forEach((btn) => {
		btn.addEventListener("click", () => {
			const key = btn.getAttribute("data-mutation");
			if (!key || !PERTURBATIONS[key] || !heroPromptA || !heroPromptB) return;
			heroPromptA.value = PERTURBATIONS.original;
			heroPromptB.value = PERTURBATIONS[key];
			mutateBtns.forEach((b) => b.classList.toggle("active", b === btn));
			runHeroCheck();
		});
	});

	if (heroPromptB) {
		heroPromptB.addEventListener("input", () => {
			mutateBtns.forEach((b) => b.classList.remove("active"));
		});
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
	title: "Vibes API, deterministic, yet random",
	description:
		"Deterministic, yet random. Zero-auth drop-in replacement for OpenAI, Gemini, TypeSafe Jev, Perplexity, OpenRouter, Microsoft Foundry, Cloudflare Clef, Liquid AI, and Vercel AI Gateway Decisions APIs.",
	activeNav: "overview",
	embeddedHeader: true,
	body: LANDING_BODY,
	script: LANDING_SCRIPT,
});
