# Changelog

All notable changes to Vibes API are documented in this file.

## [1.2.1] - 2026-12-31

### Security

- Gave each caller (address and API key) its own memory in KV. Before, response headers and answers could show whether someone else had sent a similar prompt, and one caller could choose the answers of others.
- Stored features are 32-bit hashes now, so KV holds no words of a prompt, and one very long word no longer writes megabytes.
- Added a shared budget for new KV writes (`VIBES_WRITE_LIMIT`, 60 new prompts a minute in each location). Above it, answers still come, they are only not remembered.
- Limited each `locate` and `text` span to 2,000 characters, so a 256 KB request cannot return 25 MB.
- Masked the playground for Microsoft Clarity, so it never records what visitors type.

## [1.2.0] - 2026-12-20

### Security

- Added strict HTTP security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Strict-Transport-Security`) and route-scoped `Content-Security-Policy` headers across HTML and JSON API routes.
- Fixed prototype-lookup pollution in `CONTRACTIONS`, `SYNONYMS`, and `IRREGULAR_LEMMAS` (`src/core/canonicalize.ts`) so prompts containing JavaScript property names such as `constructor`, `toString`, or `__proto__` no longer leak `Object.prototype` functions into canonical tokens.
- Switched probability maps in `vibeChoice`, `vibeMultiChoice`, `vibeScore`, and multipart `extraAssets` to null-prototype objects (`Object.create(null)`), and skipped dangerous multipart field names (`__proto__`, `constructor`, `prototype`).
- Fixed a `workerd` Fetch `TypeError` (500) on non-Latin Unicode prompts (CJK, Arabic, Devanagari) by sanitizing `X-Vibes-Canonical` response headers to printable ASCII.
- Fixed `normalizeClientIp()` to unwrap IPv4-mapped IPv6 addresses (`::ffff:a.b.c.d`) and strip `%zone` suffixes so distinct IPv4 clients do not share one rate-limit bucket.
- Enforced per-question bounds (`MAX_OPTIONS = 256`, `MAX_LEVELS = 100`) and a recursive node budget (`MAX_WALK_NODES = 4096`) in `extractStateContent()`, plus runtime shape validation on KV `CentroidRecord` reads.
- Added `test/security.test.ts` covering all hardening fixes (45/45 tests passing in `workerd`).

### Performance & Rust Port Audit

- Audited full Rust (`workers-rs` / Wasm) and hybrid TS+Wasm ports on Cloudflare Workers with `rust-anything` and V8 microbenchmarks. Kept the Worker in TypeScript because the short-prompt engine runs in `0.024 ms`, while a Wasm port would inflate bundle size 8x to 20x (`50 KiB` gzipped JS to `400 KiB - 1.2 MiB` Wasm), regress cold starts 3x to 6x (`6 ms` to `15 - 40 ms`), and save `$0.00` in billing where KV I/O dominates.
- Implemented the highest-leverage TypeScript optimizations found by the profiler:
  - Single-pass `tokenizeWordSpans()` pre-tokenized once per request for `locate`/`text` batches, cutting worst-case 228 KB + 100-question (20 `locate`) CPU time from `32.53 ms` down to `5.72 ms` (5.7x faster, within Cloudflare Workers Free Tier's 10 ms CPU limit).
  - Fast ASCII check in `canonicalizeText()` to skip Unicode `NFKD`/`NFKC` passes on ASCII prompts, and hoisted `DERIVATIONAL_SUFFIXES` out of `stemWord()`.
  - Per-request canonicalization cache in `buildQuestionSalt()` and a per-KV-binding bounded in-isolate LRU cache (512 entries) in `src/core/lsh.ts` to skip repeat exact KV reads inside warm isolates.

### Documentation

- Rebuilt `README.md` with GitHub Extended Markdown, Paper & Cobalt SVG banner (`docs/banner.svg`), desktop and mobile screenshots (`docs/screenshots/`), Mermaid pipeline diagram, launch film preview, and full benchmark tables.

## [1.1.0] - 2026-12-20

### Added

- Promoted the Paper & Cobalt editorial UI across `/` and `/playground` (`/app`) with a live SVG Vibe Calibration Dial, 1-click Perturbation Matrix, 9-provider SDK switcher, syntax-highlighted JSON, full AA Decision Index v2.1 + Google Gemini Decision 2 benchmark tables, FAQ, use cases, rate limits, and About section.
- Embedded the V4 Debut launch film (`https://cdn.anaskhan.me/vibes/debut.mp4?v=4`) with the `vevo` player and `og:video` metadata directly on `https://vibes.anaskhan.me/`.
- Unified `https://labs.anaskhan.me/vibes` to redirect straight to `https://vibes.anaskhan.me/`.

## [1.0.0] - 2026-12-20

### Added

- Initial Cloudflare Workers deployment (`vibes.anaskhan.me`) with Stage 1 deterministic canonicalization, Stage 2 16-hash (`b=8, r=2`) MinHash LSH on Cloudflare KV with negation polarity guard, and `xoshiro128**` calibrated probability samplers.
- Drop-in dialect support for TypeSafe Jev, OpenAI, Vercel AI Gateway, Google Gemini, Perplexity, OpenRouter, Microsoft Foundry, Cloudflare Clef, Liquid AI, and Native Vibes across 13 question types.
- Streaming 256 KB body cap, 100-question batch cap, and 120 req/min IPv6 `/64` rate limiting via Cloudflare Workers Rate Limiting.
