import { Hono, type Context } from "hono";
import { cors } from "hono/cors";
import { runVibesEngine } from "./dialects/engine.ts";
import { detectAndNormalizeRequest, RequestValidationError } from "./dialects/normalize.ts";
import type { DialectName } from "./dialects/types.ts";
import { PLAYGROUND_HTML } from "./playground.ts";

const MAX_BODY_BYTES = 256 * 1024; // 256 KB cap to prevent abuse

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

const app = new Hono<AppEnv>();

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

async function parseRequestBody(c: Context<AppEnv>): Promise<unknown> {
	const contentLength = Number(c.req.header("content-length") ?? "0");
	if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
		throw new RequestValidationError(`Payload exceeds ${MAX_BODY_BYTES} byte limit`, 413);
	}

	const contentType = (c.req.header("content-type") ?? "").toLowerCase();

	// Support TypeSafe multipart/form-data uploads (request JSON part + binary asset parts)
	if (contentType.includes("multipart/form-data")) {
		const form = await c.req.formData();
		const reqPart = form.get("request") ?? form.get("payload") ?? form.get("body");
		if (typeof reqPart !== "string") {
			throw new RequestValidationError("Multipart request must include a JSON 'request' field");
		}
		if (reqPart.length > MAX_BODY_BYTES) {
			throw new RequestValidationError(`Payload exceeds ${MAX_BODY_BYTES} byte limit`, 413);
		}
		const parsed = JSON.parse(reqPart) as Record<string, unknown>;
		const extraAssets: Record<string, unknown> = {};
		for (const [key, val] of form.entries()) {
			if (key === "request" || key === "payload" || key === "body") continue;
			if (typeof val === "string") {
				extraAssets[key] = val;
			} else {
				const buf = await val.arrayBuffer();
				if (buf.byteLength > MAX_BODY_BYTES) {
					throw new RequestValidationError(
						`Attachment '${key}' exceeds ${MAX_BODY_BYTES} byte limit`,
						413,
					);
				}
				const bytes = new Uint8Array(buf);
				let binary = "";
				for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]!);
				extraAssets[key] = { type: "image", data_base64: btoa(binary) };
			}
		}
		if (Object.keys(extraAssets).length > 0) {
			parsed.assets = {
				...(typeof parsed.assets === "object" && parsed.assets !== null ? parsed.assets : {}),
				...extraAssets,
			};
		}
		return parsed;
	}

	const rawText = await c.req.text();
	if (new TextEncoder().encode(rawText).byteLength > MAX_BODY_BYTES) {
		throw new RequestValidationError(`Payload exceeds ${MAX_BODY_BYTES} byte limit`, 413);
	}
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
	if (rateLimiter && typeof rateLimiter.limit === "function") {
		const ip =
			c.req.header("cf-connecting-ip") ??
			c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ??
			"local";
		const { success } = await rateLimiter.limit({ key: `ip:${ip}` });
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

		const result = await runVibesEngine(normalized, c.env?.VIBES_KV, waitUntil);

		c.header("X-Vibes-Dialect", result.dialect);
		c.header("X-Vibes-Match", result.primaryTier);
		c.header("X-Vibes-Seed", result.primarySeed);
		c.header("X-Vibes-Canonical", result.primaryCanonical.slice(0, 128));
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
					message: err instanceof Error ? err.message : "Unexpected error",
				},
			},
			500,
		);
	}
}

// Playground, health, robots.txt, and model discovery
app.get("/", (c) => c.html(PLAYGROUND_HTML));
app.get("/health", (c) => c.json({ status: "ok", service: "vibes-api", vibes: "immaculate" }));
app.get("/robots.txt", (c) =>
	c.text("User-agent: *\nAllow: /\nContent-Signal: ai-train=yes, search=yes, ai-input=yes\n"),
);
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
