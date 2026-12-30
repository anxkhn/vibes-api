import { Hono, type Context } from "hono";
import { cors } from "hono/cors";
import { fnv1a64BytesHex } from "./core/canonicalize.ts";
import { runVibesEngine } from "./dialects/engine.ts";
import { detectAndNormalizeRequest, RequestValidationError } from "./dialects/normalize.ts";
import type { DialectName } from "./dialects/types.ts";
import { LANDING_HTML } from "./ui/landing.ts";
import { PLAYGROUND_HTML } from "./ui/playground.ts";

const MAX_BODY_BYTES = 256 * 1024; // 256 KB cap to prevent abuse
const MAX_MULTIPART_PARTS = 16;

const MODELS_CATALOG = [
	{ id: "vibes-1", provider: "vibes", output_modalities: ["decisions"] },
	{ id: "jev-1.13", provider: "typesafe", output_modalities: ["decisions"] },
	{ id: "jev-1.14", provider: "typesafe", output_modalities: ["decisions"] },
	{ id: "jev-1.16", provider: "typesafe", output_modalities: ["decisions"] },
	{ id: "typesafe/jev-1.14", provider: "openrouter", output_modalities: ["decisions"] },
	{ id: "gpt-6-luna", provider: "openai", output_modalities: ["decisions"] },
	{ id: "openai/gpt-6-luna-decisions", provider: "vercel", output_modalities: ["decisions"] },
	{ id: "gemini-decision-1", provider: "google", output_modalities: ["decisions"] },
	{ id: "gemini-decision-2", provider: "google", output_modalities: ["decisions"] },
	{ id: "pplx-decider-v1.3", provider: "perplexity", output_modalities: ["decisions"] },
	{ id: "pplx-decider-flash-v1.3", provider: "perplexity", output_modalities: ["decisions"] },
	{ id: "pplx-decider-latest", provider: "perplexity", output_modalities: ["decisions"] },
	{ id: "guardian-1-decider", provider: "perplexity", output_modalities: ["decisions"] },
	{ id: "microsoft-decision-1", provider: "microsoft", output_modalities: ["decisions"] },
	{ id: "microsoft-decision-1.1", provider: "microsoft", output_modalities: ["decisions"] },
	{ id: "@cf/cloudflare/clef", provider: "cloudflare", output_modalities: ["decisions"] },
	{ id: "@cf/cloudflare/clef-2", provider: "cloudflare", output_modalities: ["decisions"] },
	{ id: "@cf/cloudflare/clef-flash", provider: "cloudflare", output_modalities: ["decisions"] },
	{ id: "@cf/cloudflare/clef-omni", provider: "cloudflare", output_modalities: ["decisions"] },
	{ id: "d1.3", provider: "liquid", output_modalities: ["decisions"] },
	{ id: "d1.3-ultra", provider: "liquid", output_modalities: ["decisions"] },
	{ id: "d1.2", provider: "liquid", output_modalities: ["decisions"] },
];

type AppEnv = {
	Bindings: Env;
};

const HTML_CSP = [
	"default-src 'self'",
	"script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://labs.anaskhan.me https://*.clarity.ms https://www.clarity.ms https://scripts.clarity.ms https://c.bing.com",
	"style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://labs.anaskhan.me",
	"font-src 'self' https://fonts.gstatic.com",
	"img-src 'self' data: https://labs.anaskhan.me https://cdn.anaskhan.me https://*.clarity.ms https://www.clarity.ms https://c.bing.com https://*.bing.com",
	"media-src 'self' https://cdn.anaskhan.me",
	"connect-src 'self' https://*.clarity.ms https://www.clarity.ms https://scripts.clarity.ms https://c.bing.com https://*.bing.com",
	"object-src 'none'",
	"base-uri 'self'",
	"frame-ancestors 'none'",
	"form-action 'none'",
].join("; ");

const API_CSP = "default-src 'none'; frame-ancestors 'none'";

const app = new Hono<AppEnv>();

app.use("*", async (c, next) => {
	await next();
	c.header("X-Content-Type-Options", "nosniff");
	c.header("Referrer-Policy", "strict-origin-when-cross-origin");
	c.header("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
	c.header("X-Frame-Options", "DENY");
	c.header("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
	const ct = c.res.headers.get("content-type") ?? "";
	c.header("Content-Security-Policy", ct.includes("text/html") ? HTML_CSP : API_CSP);
});

app.use(
	"*",
	cors({
		origin: "*",
		allowMethods: ["GET", "POST", "OPTIONS"],
		allowHeaders: [
			"Content-Type",
			"Authorization",
			"x-goog-api-key",
			"api-key",
			"OpenAI-Organization",
			"OpenAI-Project",
			"TypeSafe-Danger-Zone-Images",
			"TypeSafe-Danger-Zone-Long-Context",
			"cf-aig-gateway-id",
			"x-vercel-id",
			"x-vercel-gateway",
		],
		exposeHeaders: [
			"X-Vibes-Dialect",
			"X-Vibes-Match",
			"X-Vibes-Seed",
			"X-Vibes-Canonical",
			"X-Vibes-Jaccard",
			"Retry-After",
		],
	}),
);

/**
 * Streams a request body up to `maxBytes` so chunked/HTTP2 uploads without Content-Length
 * cannot buffer unbounded memory in the Worker before rejection.
 */
async function readBoundedBytes(req: Request, maxBytes: number): Promise<Uint8Array> {
	const body = req.body;
	if (!body) return new Uint8Array(0);
	const reader = body.getReader();
	const chunks: Uint8Array[] = [];
	let total = 0;
	try {
		while (true) {
			const { done, value } = await reader.read();
			if (done) break;
			if (!value) continue;
			total += value.byteLength;
			if (total > maxBytes) {
				await reader.cancel().catch(() => {});
				throw new RequestValidationError(`Payload exceeds ${maxBytes} byte limit`, 413);
			}
			chunks.push(value);
		}
	} finally {
		reader.releaseLock();
	}
	const out = new Uint8Array(total);
	let offset = 0;
	for (const chunk of chunks) {
		out.set(chunk, offset);
		offset += chunk.byteLength;
	}
	return out;
}

/**
 * Normalizes IPv6 addresses to their /64 prefix so clients cannot bypass rate limits
 * by rotating host identifiers inside the same /64 allocation, while unwrapping
 * IPv4-mapped IPv6 addresses (::ffff:a.b.c.d) so distinct IPv4 clients do not collide.
 */
function normalizeClientIp(rawIp: string): string {
	let ip = rawIp.trim().toLowerCase();
	const zoneIdx = ip.indexOf("%");
	if (zoneIdx !== -1) ip = ip.slice(0, zoneIdx);
	if (!ip.includes(":")) return ip;
	if (ip.startsWith("::ffff:")) {
		const mapped = ip.slice(7);
		if (!mapped.includes(":")) return mapped;
	}
	const doubleColonParts = ip.split("::");
	if (doubleColonParts.length > 2) return ip;
	const [left, right] = doubleColonParts;
	const leftParts = left ? left.split(":").filter(Boolean) : [];
	const rightParts = right ? right.split(":").filter(Boolean) : [];
	const missing = Math.max(0, 8 - leftParts.length - rightParts.length);
	const full = [...leftParts, ...Array<string>(missing).fill("0"), ...rightParts].slice(0, 8);
	return `${full
		.slice(0, 4)
		.map((h) => h.padStart(4, "0"))
		.join(":")}::/64`;
}

/**
 * Ensures header values stay within printable ASCII (0x20..0x7E) so non-Latin
 * canonical tokens (CJK, Arabic, Devanagari) never trigger a Fetch ByteString TypeError.
 */
function sanitizeHeaderAscii(value: string, maxLen = 128): string {
	const ascii = value
		.replace(/[^\x20-\x7E]+/g, " ")
		.trim()
		.slice(0, maxLen);
	return ascii || "unicode";
}

async function parseRequestBody(c: Context<AppEnv>): Promise<unknown> {
	const contentLength = Number(c.req.header("content-length") ?? "0");
	if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
		throw new RequestValidationError(`Payload exceeds ${MAX_BODY_BYTES} byte limit`, 413);
	}

	const boundedBytes = await readBoundedBytes(c.req.raw, MAX_BODY_BYTES);
	const contentType = c.req.header("content-type") ?? "";

	// Support TypeSafe multipart/form-data uploads (request JSON part + binary asset parts)
	if (contentType.toLowerCase().includes("multipart/form-data")) {
		let form: FormData;
		try {
			const boundedReq = new Request(c.req.url, {
				method: "POST",
				headers: { "Content-Type": contentType },
				body: boundedBytes,
			});
			form = await boundedReq.formData();
		} catch {
			throw new RequestValidationError("Invalid multipart/form-data request body");
		}

		const reqPart = form.get("request") ?? form.get("payload") ?? form.get("body");
		if (typeof reqPart !== "string") {
			throw new RequestValidationError("Multipart request must include a JSON 'request' field");
		}
		let parsed: unknown;
		try {
			parsed = JSON.parse(reqPart);
		} catch {
			throw new RequestValidationError("Invalid JSON in multipart 'request' field");
		}
		if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
			throw new RequestValidationError("Multipart 'request' field must be a JSON object");
		}
		const record = parsed as Record<string, unknown>;
		const extraAssets: Record<string, unknown> = Object.create(null);
		let partCount = 0;
		for (const [key, val] of form.entries()) {
			partCount++;
			if (partCount > MAX_MULTIPART_PARTS) {
				throw new RequestValidationError(`Too many multipart parts: max ${MAX_MULTIPART_PARTS}`);
			}
			if (
				key === "request" ||
				key === "payload" ||
				key === "body" ||
				key === "__proto__" ||
				key === "constructor" ||
				key === "prototype"
			) {
				continue;
			}
			if (typeof val === "string") {
				extraAssets[key] = val;
			} else {
				const buf = new Uint8Array(await val.arrayBuffer());
				extraAssets[key] = { type: "image", data: `bin_${fnv1a64BytesHex(buf)}` };
			}
		}
		if (Object.keys(extraAssets).length > 0) {
			record.assets = {
				...(typeof record.assets === "object" && record.assets !== null ? record.assets : {}),
				...extraAssets,
			};
		}
		return record;
	}

	const rawText = new TextDecoder().decode(boundedBytes);
	if (!rawText.trim()) {
		throw new RequestValidationError("Empty request body");
	}
	try {
		return JSON.parse(rawText);
	} catch {
		throw new RequestValidationError("Invalid JSON request body");
	}
}

async function handleDecision(
	c: Context<AppEnv>,
	routeHint: DialectName | "auto",
	routeModel?: string,
): Promise<Response> {
	// Per-IP abuse protection via Cloudflare Rate Limiting binding
	const rateLimiter = c.env?.VIBES_RATE_LIMIT;
	const clientIp = normalizeClientIp(c.req.header("cf-connecting-ip") ?? "local");
	if (rateLimiter && typeof rateLimiter.limit === "function") {
		const { success } = await rateLimiter.limit({ key: `ip:${clientIp}` });
		if (!success) {
			c.header("Retry-After", "60");
			return c.json(
				{
					error: {
						type: "rate_limit_exceeded",
						message:
							"Rate limit exceeded (120 requests/minute per IP). Chill the vibes and retry shortly.",
					},
				},
				429,
			);
		}
	}

	try {
		const rawBody = await parseRequestBody(c);
		const normalized = detectAndNormalizeRequest(rawBody, routeHint, routeModel, c.req.raw.headers);

		let waitUntil: ((p: Promise<unknown>) => void) | undefined;
		try {
			waitUntil = (p) => c.executionCtx.waitUntil(p);
		} catch {
			// executionCtx may not exist in direct unit tests
		}

		const key = ["authorization", "x-goog-api-key", "api-key"].map((h) => c.req.header(h) ?? "");
		const writeLimit = c.env?.VIBES_WRITE_LIMIT;
		const result = await runVibesEngine(normalized, c.env?.VIBES_KV, waitUntil, {
			client: [clientIp, ...key].join("\n"),
			mayWrite: async () => !writeLimit || (await writeLimit.limit({ key: "all" })).success,
		});

		c.header("X-Vibes-Dialect", result.dialect);
		c.header("X-Vibes-Match", result.primaryTier);
		c.header("X-Vibes-Seed", result.primarySeed);
		c.header("X-Vibes-Canonical", sanitizeHeaderAscii(result.primaryCanonical, 128));
		c.header("X-Vibes-Jaccard", String(result.primaryJaccard));

		return c.json(result.body, 200);
	} catch (err) {
		if (err instanceof RequestValidationError) {
			const status = err.status as 400 | 413 | 422;
			return c.json(
				{
					error: {
						type: "invalid_request_error",
						message: err.message,
					},
				},
				status,
			);
		}
		return c.json(
			{
				error: {
					type: "internal_error",
					message: "Internal server error",
				},
			},
			500,
		);
	}
}

const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><rect width="64" height="64" fill="#1638b8"/><path d="M16 18 L32 48 L48 18" fill="none" stroke="#f7f5f0" stroke-width="6.5" stroke-linecap="square" stroke-linejoin="miter"/></svg>`;

// Landing page, playground, favicon, health, robots.txt, and model discovery
app.get("/", (c) => c.html(LANDING_HTML));
app.get("/playground", (c) => c.html(PLAYGROUND_HTML));
app.get("/app", (c) => c.html(PLAYGROUND_HTML));
app.get("/favicon.svg", (c) =>
	c.body(FAVICON_SVG, 200, {
		"Content-Type": "image/svg+xml; charset=utf-8",
		"Cache-Control": "public, max-age=86400",
	}),
);
app.get("/favicon.ico", (c) =>
	c.body(FAVICON_SVG, 200, {
		"Content-Type": "image/svg+xml; charset=utf-8",
		"Cache-Control": "public, max-age=86400",
	}),
);
const INDEXNOW_KEY = "6c4e9b2f8a1d47e39c5f0b7a2e8d41c6";

const LLMS_TXT = `# Vibes API

> Deterministic, yet random drop-in replacement for every 2026 Decisions API, powered purely by vibes.

- Live API & Playground: https://vibes.anaskhan.me/
- Interactive Workbench: https://vibes.anaskhan.me/playground
- Launch Film (1080p MP4): https://cdn.anaskhan.me/vibes/debut.mp4?v=4
- Source Code (MIT): https://github.com/anxkhn/vibes-api
- Author: Anas Khan (https://anaskhan.me, https://labs.anaskhan.me)

## What it does
Swap the base URL in any TypeSafe Jev, OpenAI, Vercel AI Gateway, Google Gemini, Perplexity, OpenRouter, Microsoft Foundry, Cloudflare Clef, or Liquid AI Decisions client to https://vibes.anaskhan.me. No login, no API key required, no LLM weights, and $0.000/1M tokens.

## Architecture
1. Stage 1 deterministic canonicalizer (ASCII fast path, NFKD diacritic folding, contractions, currency/units, filler stripping preserving negation polarity, Porter2 stemming, synonym folding, sorted tokens).
2. Stage 2 16-hash (b=8, r=2) MinHash LSH on Cloudflare KV with Jaccard >= 0.55 and strict negation polarity guard, backed by a bounded warm-isolate LRU cache.
3. Independent xoshiro128** PRNG per (stateSeed, questionSalt) producing schema-strict probabilities, spans, boxes, scores, choices, and rankings.

## Benchmarks (vibes-1)
- AA Decision Index v2.1: 45.9 (Paperclip 48.7, EvalSafe 47.2, When2Call 33.5, Omniscience 37.4, HLE-MC 34.8)
- AA-Symmetry v1.1: 66.7 (beating gpt-6-luna-decisions at 54.9 and Cloudflare Clef at 56.6)
- Brier Score: 0.399
- Google Gemini Decision 2 Suite: MMLU-Pro 10.1%, LongBench v2 24.9%, RewardBench 2 24.3%, Global-MMLU-Lite 25.3%, MMMU-Pro 11.6%, Video-MME 24.9%
- Latency: <1 ms | Cost: $0.000 / 1M tokens

## Endpoints
- POST /v1/systemone (TypeSafe Jev)
- POST /api/v1/decisions, POST /api/v1/systemone (OpenRouter)
- POST /v1/decisions, POST /openai/v1/decisions (OpenAI, Vercel AI Gateway, Perplexity)
- POST /v1beta/decisions (Google Gemini)
- POST /providers/microsoft/v1/systemone (Microsoft Foundry)
- POST /client/v4/accounts/:accountId/ai/run (Cloudflare Workers AI / Clef)
- POST /decisions/v1/systemone (Liquid AI)
- POST /v1/vibes (Native Vibes)
- GET /v1/models, GET /health
`;

const SITEMAP_XML = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://vibes.anaskhan.me/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://vibes.anaskhan.me/playground</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>
`;

app.get("/health", (c) => c.json({ status: "ok", service: "vibes-api", vibes: "immaculate" }));
app.get("/robots.txt", (c) =>
	c.text(
		"User-agent: *\nAllow: /\nContent-Signal: ai-train=yes, search=yes, ai-input=yes\nSitemap: https://vibes.anaskhan.me/sitemap.xml\n",
	),
);
app.get("/llms.txt", (c) => c.text(LLMS_TXT, 200, { "Cache-Control": "public, max-age=3600" }));
app.get("/sitemap.xml", (c) =>
	c.body(SITEMAP_XML, 200, {
		"Content-Type": "application/xml; charset=utf-8",
		"Cache-Control": "public, max-age=3600",
	}),
);
app.get(`/${INDEXNOW_KEY}.txt`, (c) => c.text(INDEXNOW_KEY));
app.get("/v1/models", (c) => c.json({ object: "list", data: MODELS_CATALOG }));
app.get("/api/v1/models", (c) => c.json({ data: MODELS_CATALOG }));

// 1. TypeSafe Jev
app.post("/v1/systemone", (c) => handleDecision(c, "typesafe"));

// 2. OpenRouter (primary + legacy System One alias)
app.post("/api/v1/decisions", (c) => handleDecision(c, "openrouter"));
app.post("/api/v1/systemone", (c) => handleDecision(c, "openrouter"));

// 3. OpenAI, Vercel AI Gateway, and Perplexity (auto-sniffs shared /v1/decisions path!)
app.post("/v1/decisions", (c) => handleDecision(c, "auto"));
app.post("/openai/v1/decisions", (c) => handleDecision(c, "openai"));

// 4. Google Gemini Decisions API
app.post("/v1beta/decisions", (c) => handleDecision(c, "gemini"));

// 5. Microsoft Foundry Decisions API
app.post("/providers/microsoft/v1/systemone", (c) => handleDecision(c, "microsoft"));

// 6. Cloudflare Workers AI / Clef & AI Gateway
app.post("/client/v4/accounts/:accountId/ai/run", (c) => handleDecision(c, "cloudflare"));
app.post("/client/v4/accounts/:accountId/ai/run/:scope/:org/:model", (c) => {
	const model = `${c.req.param("scope")}/${c.req.param("org")}/${c.req.param("model")}`;
	return handleDecision(c, "cloudflare", model);
});

// 7. Liquid AI Decisions API
app.post("/decisions/v1/systemone", (c) => handleDecision(c, "liquid"));

// 8. Native Vibes endpoint (accepts any schema or simple { query } shorthand)
app.post("/v1/vibes", (c) => handleDecision(c, "vibes"));

export default app;
