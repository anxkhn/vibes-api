<p align="center">
  <a href="https://vibes.anaskhan.me">
    <img src="docs/banner.svg" alt="Vibes API: Deterministic, yet random." width="100%" />
  </a>
</p>

<p align="center">
  <a href="https://vibes.anaskhan.me"><img src="https://img.shields.io/badge/live%20api-vibes.anaskhan.me-1638b8?style=flat-square" alt="Live API" /></a>
  <a href="https://vibes.anaskhan.me/playground"><img src="https://img.shields.io/badge/playground-interactive-0b1954?style=flat-square" alt="Playground" /></a>
  <img src="https://img.shields.io/badge/providers-9%2B%20dialects-111318?style=flat-square" alt="9+ Providers" />
  <img src="https://img.shields.io/badge/latency-%3C1%20ms-16a34a?style=flat-square" alt="Sub-millisecond Latency" />
  <img src="https://img.shields.io/badge/cost-%240.000%2F1M-1638b8?style=flat-square" alt="$0.000 per 1M tokens" />
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/changelog-v1.2.0-475569?style=flat-square" alt="Changelog" /></a>
</p>

# Vibes API

> **Live API & Playground:** [vibes.anaskhan.me](https://vibes.anaskhan.me) · **Launch Film (1080p):** [cdn.anaskhan.me/vibes/debut.mp4](https://cdn.anaskhan.me/vibes/debut.mp4?v=4)

**Deterministic, yet random.** Every major lab is shipping a System One or Decisions model with pre-training, post-training, and a research paper. Vibes API skips all three. Point any 2026 Decisions SDK at `https://vibes.anaskhan.me` and get schema-compliant, perturbation-resilient answers powered purely by vibes, with no API key, no GPU cluster, and `$0.000 / 1M` tokens.

> [!NOTE]
> Vibes API runs live on **Cloudflare Workers** (`51 KiB` gzipped bundle, `6 ms` cold start, `0.024 ms` median engine CPU time) backed by Cloudflare KV and per-IP Rate Limiting. Rephrasing a prompt, swapping synonyms, adding typos, or changing casing resolves to the exact same answer, while negations (`not`, `never`, `without`) stay strictly separate.

---

## Launch Film

<p align="center">
  <a href="https://vibes.anaskhan.me/#film">
    <img src="docs/screenshots/launch-film.jpg" alt="Vibes API launch film poster — click to watch on vibes.anaskhan.me" width="100%" />
  </a>
</p>

---

## Screenshots

### Home Page & Live Perturbation Matrix (`vibes.anaskhan.me`)
Test Prompt A vs rephrased Prompt B live against the production Worker, inspect the SVG Vibe Calibration Dial, mutate inputs with 1-click synonym/typo/caps/negation toggles, and copy drop-in SDK snippets for all 9 providers.

<p align="center">
  <a href="https://vibes.anaskhan.me">
    <img src="docs/screenshots/hero.png" alt="Vibes API Paper and Cobalt home page with live Vibe Calibration Dial and Perturbation Matrix" width="100%" />
  </a>
</p>

### Interactive Workbench (`/playground`) & Benchmarks (`#benchmarks`)

| Interactive Workbench (`/playground`) | AA Decision Index v2.1 & Google Suite (`#benchmarks`) |
| --- | --- |
| ![Vibes API Playground workbench](docs/screenshots/playground.png) | ![Vibes API benchmark comparison tables](docs/screenshots/benchmarks.png) |

<table>
  <tr>
    <td align="center" width="38%">
      <img src="docs/screenshots/mobile.png" alt="Vibes API mobile layout" width="260" />
      <br /><sub>Mobile layout (390 px)</sub>
    </td>
    <td width="62%">
      <h4>What you can test in one click</h4>
      <ul>
        <li><strong>Stability Diff (A vs B)</strong>: compare original vs rephrased, typoed, reordered, or negated prompts side by side.</li>
        <li><strong>All 13 question types</strong>: <code>noul</code>, <code>predicate</code>, <code>choice</code>, <code>multi_choice</code>, <code>score</code>, <code>locate</code>, <code>spans</code>, <code>box</code>, <code>boxes</code>, <code>order</code>, <code>number</code>, <code>date</code>, <code>time</code>, <code>times</code>, <code>text</code>.</li>
        <li><strong>Copy cURL &amp; fetch</strong>: export exact provider-compliant payloads for any dialect.</li>
      </ul>
    </td>
  </tr>
</table>

---

## Architecture

```mermaid
flowchart LR
  A["Client SDK<br/>OpenAI / Gemini / Jev / Clef / ..."] --> B["Hono Router + Security Middleware<br/>256 KB streaming cap, 120 req/min IPv6 /64"]
  B --> C["Dialect Sniffer & Normalizer<br/>10 dialects, 13 question types"]
  C --> D["Stage 1 Canonicalizer<br/>ASCII fast path, NFKD, contractions, Porter2, synonyms"]
  D --> E["Stage 2 Seed Resolver<br/>Warm Isolate LRU -> KV Exact -> 8-band MinHash LSH"]
  E --> F["Calibrated Vibe PRNG<br/>xoshiro128** per (seed, question)"]
  F --> G["Strict Provider Formatter<br/>Exact SDK JSON + X-Vibes-* headers"]
```

1. **Stage 1 deterministic canonicalization**: ASCII fast path (skipping `NFKD`/`\p{Diacritic}`/`NFKC` on ASCII text), contraction and currency/unit normalization, filler and stopword stripping while preserving negation polarity (`not`, `no`, `never`, `without`), irregular lemmatization + Porter2-style stemming, synonym folding, and lexicographical token sorting. JSON evidence is key-sorted and multimodal payloads are deterministically fingerprinted.
2. **Stage 2 MinHash LSH on Cloudflare KV**: Canonical tokens (capped at 128) and character 3-grams (capped at 128) are hashed into a 16-hash MinHash signature split into 8 bands of 2 rows (`b=8, r=2`, keeping every request within at most 9 KV reads and 9 KV writes even for 100-question batches). Candidates must pass exact Jaccard similarity (`>= 0.55`) and matching negation polarity. Aliases map directly to the immutable first-seen centroid seed and are never re-indexed, preventing cluster drift. Each caller (address and API key) has its own memory, and only 32-bit hashes of the features are stored, so KV holds no prompt text and nobody can test what others asked.
3. **Calibrated vibe PRNG**: Each `(stateSeed, questionSalt)` pair is seeded independently with `xoshiro128**` so adding, removing, or reordering sibling questions never shifts an existing answer.

---

## Drop-in Quick Start

Swap one `baseURL` in any supported SDK. Any non-empty string works as the API key.

```ts
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: "vibes",
  baseURL: "https://vibes.anaskhan.me/v1",
});

const res = await client.decisions.create({
  model: "gpt-6-luna",
  input: "Please refund my duplicate invoice charge immediately!",
  questions: [
    { type: "predicate", name: "refund", instructions: "Is the user asking for a refund?" },
  ],
});
```

<details>
<summary>More SDK examples (Google Gemini, Perplexity, TypeSafe Jev, cURL)</summary>

**Google Gemini (`@google/genai`)**
```ts
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: "vibes",
  httpOptions: { baseUrl: "https://vibes.anaskhan.me" },
});
```

**Native Vibes shorthand (`curl`)**
```bash
curl -sS https://vibes.anaskhan.me/v1/vibes \
  -H "Content-Type: application/json" \
  -d '{"query":"Does 2 + 2 equal 4?"}'
```

</details>

> [!TIP]
> Diagnostic headers (`X-Vibes-Dialect`, `X-Vibes-Match`, `X-Vibes-Seed`, `X-Vibes-Canonical`, `X-Vibes-Jaccard`) are returned on every decision response without breaking strict SDK JSON schemas.

---

## Supported Endpoints

| Provider | Endpoint | Example Models |
| :--- | :--- | :--- |
| TypeSafe Jev | `POST /v1/systemone` | `jev-1.13`, `jev-1.14`, `jev-1.16` |
| OpenRouter | `POST /api/v1/decisions`, `POST /api/v1/systemone` | `typesafe/jev-1.14`, `openai/gpt-6-luna-decisions` |
| OpenAI / Azure OpenAI | `POST /v1/decisions`, `POST /openai/v1/decisions` | `gpt-6-luna` |
| Vercel AI Gateway | `POST /v1/decisions` | `openai/gpt-6-luna-decisions` |
| Google Gemini | `POST /v1beta/decisions` | `gemini-decision-1`, `gemini-decision-2` |
| Perplexity | `POST /v1/decisions` | `pplx-decider-v1.3`, `pplx-decider-flash-v1.3`, `guardian-1-decider` |
| Microsoft Foundry | `POST /providers/microsoft/v1/systemone` | `microsoft-decision-1`, `microsoft-decision-1.1` |
| Cloudflare Workers AI / Clef | `POST /client/v4/accounts/:id/ai/run` | `@cf/cloudflare/clef`, `clef-2`, `clef-flash`, `clef-omni` |
| Liquid AI | `POST /decisions/v1/systemone` | `d1.3`, `d1.3-ultra`, `d1.2` |
| Native Vibes | `POST /v1/vibes` | `vibes-1` (accepts any schema or `{ "query": "..." }`) |

---

## Benchmarks

### AA Decision Index v2.1

| Model | AA Index v2.1 | Paperclip | EvalSafe | When2Call | Omniscience | HLE-MC | Symmetry | Brier | Latency | $/1M tok |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **`vibes-1`** | **45.9** | **48.7** | **47.2** | **33.5** | **37.4** | **34.8** | **66.7** | **0.399** | **`<1 ms`** | **`$0.000`** |
| `gemini-decision-2` | 78.6 | 80.4 | 91.1 | 96.1 | 79.4 | 47.4 | 81.5 | 0.138 | 123 ms | $0.100 |
| `d1.3-ultra` | 76.4 | 77.2 | 89.7 | 97.0 | 66.3 | 48.3 | 86.2 | 0.148 | 191 ms | $0.042 |
| `pplx-decider-v1.3` | 70.4 | 68.7 | 89.1 | 94.6 | 58.9 | 42.9 | 77.9 | 0.180 | 289 ms | $0.020 |
| `Microsoft-Decision-1.1` | 67.8 | 58.7 | 88.8 | 95.1 | 60.5 | 46.1 | 75.7 | 0.160 | 123 ms | $0.042 |
| `jev-1.14` | 66.2 | 57.5 | 91.1 | 84.4 | 60.1 | 44.5 | 74.5 | 0.187 | 92 ms | $0.042 |
| `Clef` | 60.3 | 54.4 | 85.7 | 77.2 | 57.1 | 42.6 | 56.6 | 0.227 | 354 ms | $0.240 |
| `gpt-6-luna-decisions` | 60.3 | 52.9 | 85.2 | 79.5 | 60.2 | 42.6 | 54.9 | 0.186 | 206 ms | $0.100 |

### Google Gemini Decision 2 Suite

| Model | MMLU-Pro | LongBench v2 | RewardBench 2 | Global-MMLU-Lite | MMMU-Pro | Video-MME |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| **`vibes-1`** | **10.1%** | **24.9%** | **24.3%** | **25.3%** | **11.6%** | **24.9%** |

---

## Security & Abuse Protection

- **Rate limiting**: `120 requests/minute` per IP via Cloudflare Workers Rate Limiting (`429` + `Retry-After`), with IPv6 `/64` prefix normalization and IPv4-mapped IPv6 (`::ffff:a.b.c.d`) unwrapping.
- **Bounded request processing**: streaming `256 KB` body cap (`413`), max `100` questions/request, max `256` choice options/question, max `100` score levels/question, max `16` multipart parts, and a `4096`-node JSON traversal cap.
- **Hardened runtime**: strict route-scoped `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `HSTS`, `Referrer-Policy`, prototype-safe lookup tables (`Object.hasOwn` / `Object.create(null)`), and ASCII-safe response header sanitization.

---

## Development

```bash
npm install
npm run dev      # local Cloudflare Worker via cf dev
npm test         # runs 45 unit, dialect, security, and real 2026 SDK tests in workerd
npm run check    # typecheck, lint, and format check
npm run deploy   # deploy to Cloudflare Workers (vibes.anaskhan.me)
```

See [CHANGELOG.md](CHANGELOG.md) for release notes, including the Rust/WebAssembly Cloudflare Workers performance audit.
