# Vibes API

Deterministic yet random drop-in replacement for every 2026 Decisions API, powered purely by vibes.

- Live API & Playground: https://vibes.anaskhan.me
- Labs Showcase & Launch Film: https://labs.anaskhan.me/vibes/
- Launch Video (1080p MP4): https://cdn.anaskhan.me/vibes/debut.mp4

Swap the base URL in your TypeSafe Jev, OpenAI, Google Gemini, Perplexity, OpenRouter, Microsoft Foundry, Cloudflare Clef, Liquid AI, or Vercel AI Gateway client to `https://vibes.anaskhan.me`. No login, no API key required, no LLM weights, and zero inference bills.

## How it works

1. **Deterministic canonicalization**: Inputs go through NFKD diacritic folding, case folding, contraction and number/unit normalization, filler and stopword stripping (while preserving negation tokens like `not`, `no`, `never`, and `without`), irregular lemmatization + Porter2-style stemming, synonym folding, and lexicographical token sorting. JSON evidence is key-sorted and multimodal payloads are deterministically fingerprinted.
2. **16-band MinHash LSH on Cloudflare KV**: Canonical tokens and character 3-grams are hashed into a 32-hash MinHash signature split into 16 bands of 2 rows (`b=16, r=2`). Slight rephrasings, 1 to 2 word edits, and minor typos resolve to the exact same first-seen immutable centroid seed after verifying exact Jaccard similarity (`>= 0.55`) and matching negation polarity. Unrelated prompts stay separate, and aliases are never re-indexed as centroids to prevent drift.
3. **Calibrated vibe PRNG**: Each `(state, question)` pair is seeded independently with `xoshiro128**` so adding or reordering sibling questions never changes an existing answer. Probabilities are sampled from realistic bimodal/Dirichlet/unimodal distributions that sum to `1.0`.

## Supported endpoints

| Provider                     | Endpoint                                           | Models                                                               |
| :--------------------------- | :------------------------------------------------- | :------------------------------------------------------------------- |
| TypeSafe Jev                 | `POST /v1/systemone`                               | `jev-1.13`, `jev-1.14`, `jev-1.16`                                   |
| OpenRouter                   | `POST /api/v1/decisions`, `POST /api/v1/systemone` | `typesafe/jev-1.14`, `openai/gpt-6-luna-decisions`                   |
| OpenAI / Azure OpenAI        | `POST /v1/decisions`, `POST /openai/v1/decisions`  | `gpt-6-luna`                                                         |
| Vercel AI Gateway            | `POST /v1/decisions`                               | `openai/gpt-6-luna-decisions`                                        |
| Google Gemini                | `POST /v1beta/decisions`                           | `gemini-decision-1`, `gemini-decision-2`                             |
| Perplexity                   | `POST /v1/decisions`                               | `pplx-decider-v1.3`, `pplx-decider-flash-v1.3`, `guardian-1-decider` |
| Microsoft Foundry            | `POST /providers/microsoft/v1/systemone`           | `microsoft-decision-1`, `microsoft-decision-1.1`                     |
| Cloudflare Workers AI / Clef | `POST /client/v4/accounts/:id/ai/run`              | `@cf/cloudflare/clef`, `clef-2`, `clef-flash`, `clef-omni`           |
| Liquid AI                    | `POST /decisions/v1/systemone`                     | `d1.3`, `d1.3-ultra`, `d1.2`                                         |
| Native Vibes                 | `POST /v1/vibes`                                   | `vibes-1` (accepts any schema or `{ "query": "..." }`)               |

Responses stay strictly compliant with each provider's SDK schema. Diagnostics (`X-Vibes-Dialect`, `X-Vibes-Match`, `X-Vibes-Seed`, `X-Vibes-Canonical`, `X-Vibes-Jaccard`) are exposed in response headers.

## Abuse protection

- 120 requests/minute per IP via Cloudflare Workers Rate Limiting (`429` + `Retry-After`)
- 256 KB max request body (`413`)
- 100 max questions per request (`400`)

## Development

```bash
npm install
npm run dev      # local Cloudflare Worker via cf dev
npm test         # runs unit, dialect, and real 2026 SDK tests in workerd
npm run check    # typecheck, lint, and format check
npm run deploy   # deploy to Cloudflare Workers (vibes.anaskhan.me)
```
