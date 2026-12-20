export const PLAYGROUND_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>vibes.api - deterministic decisions API</title>
<meta name="description" content="Drop-in replacement for Jev, OpenAI, Gemini, Perplexity, Microsoft, Cloudflare Clef, and Liquid AI Decisions APIs. Deterministic, perturbation-resistant, powered purely by vibes." />
<style>
  :root {
    --bg: #0b0c10;
    --surface: #12141b;
    --surface-2: #191c26;
    --border: #252936;
    --text: #eef0f6;
    --muted: #939bb0;
    --accent: #7c9cff;
    --ok: #3ddc97;
    --warn: #f5b971;
    --mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    --sans: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: var(--bg);
    color: var(--text);
    font-family: var(--sans);
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }
  main {
    max-width: 960px;
    margin: 0 auto;
    padding: 40px 20px 80px;
  }
  header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 28px;
    border-bottom: 1px solid var(--border);
    padding-bottom: 20px;
  }
  h1 {
    margin: 0;
    font-size: 28px;
    letter-spacing: -0.02em;
    font-family: var(--mono);
  }
  h1 span { color: var(--accent); }
  .tagline {
    margin: 6px 0 0;
    color: var(--muted);
    font-size: 14px;
    max-width: 660px;
  }
  .pill {
    font-family: var(--mono);
    font-size: 12px;
    color: var(--ok);
    background: rgba(61, 220, 151, 0.1);
    border: 1px solid rgba(61, 220, 151, 0.25);
    padding: 4px 10px;
    border-radius: 999px;
  }
  section { margin-top: 32px; }
  h2 {
    font-size: 15px;
    font-family: var(--mono);
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--muted);
    margin: 0 0 14px;
  }
  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 14px;
    align-items: center;
  }
  select, button, textarea {
    font-family: var(--sans);
    background: var(--surface);
    color: var(--text);
    border: 1px solid var(--border);
    border-radius: 8px;
    font-size: 14px;
  }
  select { padding: 8px 12px; }
  button {
    padding: 8px 16px;
    cursor: pointer;
    font-weight: 600;
    background: var(--accent);
    color: #080a10;
    border-color: transparent;
  }
  button:hover { opacity: 0.92; }
  button.secondary {
    background: var(--surface-2);
    color: var(--text);
    border-color: var(--border);
    font-weight: 500;
  }
  .grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
  }
  @media (max-width: 720px) { .grid { grid-template-columns: 1fr; } }
  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 14px;
  }
  label {
    display: block;
    font-family: var(--mono);
    font-size: 12px;
    color: var(--muted);
    margin-bottom: 6px;
  }
  textarea {
    width: 100%;
    min-height: 76px;
    padding: 10px;
    resize: vertical;
    background: var(--bg);
  }
  .banner {
    margin-top: 14px;
    padding: 12px 14px;
    border-radius: 8px;
    font-family: var(--mono);
    font-size: 13px;
    display: none;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
  }
  .banner.match {
    display: flex;
    background: rgba(61, 220, 151, 0.1);
    border: 1px solid rgba(61, 220, 151, 0.35);
    color: var(--ok);
  }
  .banner.diff {
    display: flex;
    background: rgba(245, 185, 113, 0.1);
    border: 1px solid rgba(245, 185, 113, 0.35);
    color: var(--warn);
  }
  .meta {
    margin-top: 10px;
    font-family: var(--mono);
    font-size: 12px;
    color: var(--muted);
    display: grid;
    gap: 4px;
  }
  pre {
    margin: 10px 0 0;
    padding: 12px;
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: 8px;
    font-family: var(--mono);
    font-size: 12px;
    overflow-x: auto;
    color: #d7deef;
  }
  .tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 10px;
  }
  .tab {
    padding: 6px 11px;
    font-family: var(--mono);
    font-size: 12px;
    background: var(--surface);
    color: var(--muted);
    border: 1px solid var(--border);
    border-radius: 6px;
    cursor: pointer;
  }
  .tab.active {
    background: var(--surface-2);
    color: var(--text);
    border-color: var(--accent);
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 8px;
    overflow: hidden;
  }
  th, td {
    text-align: left;
    padding: 10px 12px;
    border-bottom: 1px solid var(--border);
  }
  th {
    font-family: var(--mono);
    font-size: 12px;
    color: var(--muted);
    background: var(--surface-2);
  }
  td code {
    font-family: var(--mono);
    font-size: 12px;
    color: var(--accent);
  }
</style>
</head>
<body>
<main>
  <header>
    <div>
      <h1>vibes<span>.api</span></h1>
      <p class="tagline">Drop-in replacement for every 2026 Decisions API. No login, no API key required, zero LLM weights. Same query (or slight rephrase) always returns the same vibe.</p>
    </div>
    <span class="pill">no auth / 120 req/min</span>
  </header>

  <section>
    <h2>Vibe Stability Tester</h2>
    <div class="controls">
      <select id="dialect">
        <option value="openai">OpenAI (/v1/decisions)</option>
        <option value="typesafe">TypeSafe Jev (/v1/systemone)</option>
        <option value="gemini">Google Gemini (/v1beta/decisions)</option>
        <option value="perplexity">Perplexity (/v1/decisions)</option>
        <option value="openrouter">OpenRouter (/api/v1/decisions)</option>
        <option value="microsoft">Microsoft Foundry (/providers/microsoft/v1/systemone)</option>
        <option value="cloudflare">Cloudflare Clef (/client/v4/accounts/demo/ai/run)</option>
        <option value="liquid">Liquid AI (/decisions/v1/systemone)</option>
      </select>
      <select id="qtype">
        <option value="noul">Boolean (noul / predicate)</option>
        <option value="choice">Choice (billing / technical / sales)</option>
        <option value="score">Score (low / medium / high)</option>
      </select>
      <button id="run">Check Vibes</button>
      <button id="negationDemo" class="secondary">Test Negation Guard</button>
    </div>

    <div class="grid">
      <div class="card">
        <label for="promptA">Prompt A</label>
        <textarea id="promptA">Please refund my duplicate invoice charge immediately!</textarea>
        <div class="meta" id="metaA"></div>
        <pre id="outA">Click "Check Vibes" to test...</pre>
      </div>
      <div class="card">
        <label for="promptB">Prompt B (rephrased / typo / reordered)</label>
        <textarea id="promptB">can you reimburse the double billing payment asap</textarea>
        <div class="meta" id="metaB"></div>
        <pre id="outB">Click "Check Vibes" to test...</pre>
      </div>
    </div>

    <div id="banner" class="banner"></div>
  </section>

  <section>
    <h2>Drop-in SDK Snippets</h2>
    <div class="tabs" id="tabs"></div>
    <pre id="snippet"></pre>
  </section>

  <section>
    <h2>Supported Endpoints</h2>
    <table>
      <thead>
        <tr><th>Provider</th><th>Endpoint</th><th>Models</th></tr>
      </thead>
      <tbody>
        <tr><td>TypeSafe Jev</td><td><code>POST /v1/systemone</code></td><td>jev-1.13, jev-1.14, jev-1.16</td></tr>
        <tr><td>OpenRouter</td><td><code>POST /api/v1/decisions</code></td><td>typesafe/jev-1.14, openai/gpt-6-luna-decisions</td></tr>
        <tr><td>OpenAI / Azure</td><td><code>POST /v1/decisions</code></td><td>gpt-6-luna</td></tr>
        <tr><td>Vercel AI Gateway</td><td><code>POST /v1/decisions</code></td><td>openai/gpt-6-luna-decisions</td></tr>
        <tr><td>Google Gemini</td><td><code>POST /v1beta/decisions</code></td><td>gemini-decision-1, gemini-decision-2</td></tr>
        <tr><td>Perplexity</td><td><code>POST /v1/decisions</code></td><td>pplx-decider-v1.3, pplx-decider-flash-v1.3, guardian-1-decider</td></tr>
        <tr><td>Microsoft Foundry</td><td><code>POST /providers/microsoft/v1/systemone</code></td><td>microsoft-decision-1, microsoft-decision-1.1</td></tr>
        <tr><td>Cloudflare Clef</td><td><code>POST /client/v4/accounts/:id/ai/run</code></td><td>@cf/cloudflare/clef, clef-2, clef-flash, clef-omni</td></tr>
        <tr><td>Liquid AI</td><td><code>POST /decisions/v1/systemone</code></td><td>d1.3, d1.3-ultra, d1.2</td></tr>
        <tr><td>Native Vibes</td><td><code>POST /v1/vibes</code></td><td>vibes-1 (accepts any schema or { query })</td></tr>
      </tbody>
    </table>
  </section>
</main>

<script>
const ORIGIN = location.origin;

const SNIPPETS = {
  openai: \`import OpenAI from "openai";

const client = new OpenAI({
  apiKey: "vibes",
  baseURL: "\${ORIGIN}/v1",
});

const res = await fetch("\${ORIGIN}/v1/decisions", {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: "Bearer vibes" },
  body: JSON.stringify({
    model: "gpt-6-luna",
    input: "I was charged twice for the same invoice.",
    questions: [
      { type: "predicate", name: "refund", instructions: "Asking for a refund?" },
      { type: "choice", name: "team", instructions: "Route ticket", choices: [{ value: "billing" }, { value: "technical" }] }
    ]
  })
});\`,
  gemini: \`const res = await fetch("\${ORIGIN}/v1beta/decisions", {
  method: "POST",
  headers: { "Content-Type": "application/json", "x-goog-api-key": "vibes" },
  body: JSON.stringify({
    model: "gemini-decision-2",
    input: [{ type: "text", text: "I was charged twice for the same invoice." }],
    questions: {
      refund: {
        type: "noul",
        instructions: "Is this a refund request?",
        criteria: { true_description: "Wants money back", false_description: "No refund" }
      }
    }
  })
});\`,
  typesafe: \`const res = await fetch("\${ORIGIN}/v1/systemone", {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: "Bearer vibes" },
  body: JSON.stringify({
    model: "jev-1.14",
    state: "I was charged twice for the same invoice.",
    questions: {
      refund: { type: "noul", instructions: "Is this a refund request?" }
    }
  })
});\`,
  perplexity: \`const res = await fetch("\${ORIGIN}/v1/decisions", {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: "Bearer vibes" },
  body: JSON.stringify({
    model: "pplx-decider-v1.3",
    state: "The headphones sound great, but the battery died after two weeks.",
    questions: {
      defect: { type: "noul", instructions: "Reports a product defect?" },
      span: { type: "locate", instructions: "Find the defect phrase." }
    }
  })
});\`,
  openrouter: \`const res = await fetch("\${ORIGIN}/api/v1/decisions", {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: "Bearer vibes" },
  body: JSON.stringify({
    model: "typesafe/jev-1.14",
    state: "Vintage red bicycle with light scratches",
    questions: {
      tags: { type: "multi_choice", instructions: "Apply tags", criteria: { vintage: "Old", damaged: "Scratched" } }
    }
  })
});\`,
  microsoft: \`const res = await fetch("\${ORIGIN}/providers/microsoft/v1/systemone", {
  method: "POST",
  headers: { "Content-Type": "application/json", "api-key": "vibes" },
  body: JSON.stringify({
    model: "microsoft-decision-1.1",
    state: "My payouts have been failing for 3 days.",
    questions: { urgent: { type: "noul", instructions: "Is this urgent?" } }
  })
});\`,
  cloudflare: \`const res = await fetch("\${ORIGIN}/client/v4/accounts/demo/ai/run", {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: "Bearer vibes" },
  body: JSON.stringify({
    model: "@cf/cloudflare/clef-2",
    input: {
      state: "I was charged twice for the same invoice.",
      questions: { refund: { type: "noul", instructions: "Asking for refund?" } }
    }
  })
});\`,
  liquid: \`const res = await fetch("\${ORIGIN}/decisions/v1/systemone", {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: "Bearer vibes" },
  body: JSON.stringify({
    model: "d1.3-ultra",
    state: "My payouts have been failing for 3 days.",
    questions: {
      priority: { type: "score", instructions: "Urgency", criteria: ["Low", "Medium", "High"] }
    }
  })
});\`
};

const tabsEl = document.getElementById("tabs");
const snippetEl = document.getElementById("snippet");
let activeTab = "openai";

function renderTabs() {
  tabsEl.innerHTML = "";
  for (const key of Object.keys(SNIPPETS)) {
    const btn = document.createElement("button");
    btn.className = "tab" + (key === activeTab ? " active" : "");
    btn.textContent = key;
    btn.onclick = () => { activeTab = key; renderTabs(); };
    tabsEl.appendChild(btn);
  }
  snippetEl.textContent = SNIPPETS[activeTab];
}
renderTabs();

function buildRequest(dialect, qtype, text) {
  if (dialect === "openai") {
    const q = qtype === "noul"
      ? { type: "predicate", name: "decision", instructions: "Is this urgent and requesting a refund?" }
      : qtype === "choice"
        ? { type: "choice", name: "decision", instructions: "Route ticket", choices: [{ value: "billing" }, { value: "technical" }, { value: "sales" }] }
        : { type: "score", name: "decision", instructions: "How urgent is this?", levels: [{ label: "Low" }, { label: "Medium" }, { label: "High" }] };
    return { url: "/v1/decisions", body: { model: "gpt-6-luna", input: text, questions: [q] } };
  }
  const sysQ = qtype === "noul"
    ? { type: "noul", instructions: "Is this urgent and requesting a refund?" }
    : qtype === "choice"
      ? { type: "choice", instructions: "Route ticket", criteria: { billing: "Payments", technical: "Bugs", sales: "Pricing" } }
      : { type: "score", instructions: "How urgent is this?", criteria: ["Low", "Medium", "High"] };

  if (dialect === "gemini") {
    return { url: "/v1beta/decisions", body: { model: "gemini-decision-2", input: [{ type: "text", text }], questions: { decision: sysQ } } };
  }
  if (dialect === "perplexity") {
    return { url: "/v1/decisions", body: { model: "pplx-decider-v1.3", state: text, questions: { decision: sysQ } } };
  }
  if (dialect === "openrouter") {
    return { url: "/api/v1/decisions", body: { model: "typesafe/jev-1.14", state: text, questions: { decision: sysQ } } };
  }
  if (dialect === "microsoft") {
    return { url: "/providers/microsoft/v1/systemone", body: { model: "microsoft-decision-1.1", state: text, questions: { decision: sysQ } } };
  }
  if (dialect === "cloudflare") {
    return { url: "/client/v4/accounts/demo/ai/run", body: { model: "@cf/cloudflare/clef-2", input: { state: text, questions: { decision: sysQ } } } };
  }
  if (dialect === "liquid") {
    return { url: "/decisions/v1/systemone", body: { model: "d1.3-ultra", state: text, questions: { decision: sysQ } } };
  }
  return { url: "/v1/systemone", body: { model: "jev-1.14", state: text, questions: { decision: sysQ } } };
}

async function runComparison() {
  const dialect = document.getElementById("dialect").value;
  const qtype = document.getElementById("qtype").value;
  const textA = document.getElementById("promptA").value;
  const textB = document.getElementById("promptB").value;

  const reqA = buildRequest(dialect, qtype, textA);
  const reqB = buildRequest(dialect, qtype, textB);

  const resA = await fetch(reqA.url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(reqA.body) });
  const jsonA = await resA.json();
  const resB = await fetch(reqB.url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(reqB.body) });
  const jsonB = await resB.json();

  const seedA = resA.headers.get("X-Vibes-Seed") || "";
  const seedB = resB.headers.get("X-Vibes-Seed") || "";

  document.getElementById("metaA").textContent =
    \`tier=\${resA.headers.get("X-Vibes-Match")} | seed=\${seedA.slice(0, 12)} | canonical="\${resA.headers.get("X-Vibes-Canonical")}"\`;
  document.getElementById("metaB").textContent =
    \`tier=\${resB.headers.get("X-Vibes-Match")} | jaccard=\${resB.headers.get("X-Vibes-Jaccard")} | seed=\${seedB.slice(0, 12)} | canonical="\${resB.headers.get("X-Vibes-Canonical")}"\`;

  document.getElementById("outA").textContent = JSON.stringify(jsonA, null, 2);
  document.getElementById("outB").textContent = JSON.stringify(jsonB, null, 2);

  const banner = document.getElementById("banner");
  if (seedA && seedA === seedB) {
    banner.className = "banner match";
    banner.textContent = \`IDENTICAL VIBE (seed \${seedA.slice(0, 16)}) - Prompt B matched via \${resB.headers.get("X-Vibes-Match")}\`;
  } else {
    banner.className = "banner diff";
    banner.textContent = \`DIFFERENT VIBES - distinct canonical seeds (\${seedA.slice(0, 8)} vs \${seedB.slice(0, 8)})\`;
  }
}

document.getElementById("run").onclick = runComparison;
document.getElementById("negationDemo").onclick = () => {
  document.getElementById("promptA").value = "This billing outage is urgent";
  document.getElementById("promptB").value = "This billing outage is not urgent";
  runComparison();
};
</script>
</body>
</html>`;
