import { extractStateContent } from "../core/canonicalize.ts";
import type {
	DialectName,
	NormalizedChoiceOption,
	NormalizedQuestion,
	NormalizedQuestionType,
	NormalizedRequest,
} from "./types.ts";

export class RequestValidationError extends Error {
	status: number;
	constructor(message: string, status = 400) {
		super(message);
		this.name = "RequestValidationError";
		this.status = status;
	}
}

const MAX_QUESTIONS = 100;
const MAX_OPTIONS = 256;
const MAX_LEVELS = 100;

function isRecord(v: unknown): v is Record<string, unknown> {
	return typeof v === "object" && v !== null && !Array.isArray(v);
}

function mapQuestionType(rawType: string, qObj: Record<string, unknown>): NormalizedQuestionType {
	const t = rawType.toLowerCase();
	if (t === "noul" || t === "predicate" || t === "boolean" || t === "bool") return "noul";
	if (t === "multi_choice" || t === "multichoice") return "multi_choice";
	if (t === "choice" || t === "enum" || t === "nominal") {
		if (qObj.multiple === true) return "multi_choice";
		if (qObj.order === true) return "order";
		return "choice";
	}
	if (t === "order" || t === "rank" || t === "ranking") return "order";
	if (t === "score" || t === "ordinal" || t === "scale" || t === "rating") return "score";
	if (t === "locate" || t === "spans" || t === "span") return "locate";
	if (t === "boxes") return "boxes";
	if (t === "box" || t === "bbox") return "box";
	if (t === "number" || t === "numeric" || t === "extract_number") return "number";
	if (t === "date" || t === "extract_date") return "date";
	if (t === "times") return "times";
	if (t === "time" || t === "extract_time") return "time";
	if (t === "text" || t === "extract_text" || t === "string") return "text";
	// Default unknown types to noul so vibes never breaks
	return "noul";
}

function parseArrayQuestions(questions: unknown[]): NormalizedQuestion[] {
	if (questions.length === 0) {
		throw new RequestValidationError("questions array must contain at least 1 question");
	}
	if (questions.length > MAX_QUESTIONS) {
		throw new RequestValidationError(`Too many questions: max ${MAX_QUESTIONS} per request`);
	}

	return questions.map((item, idx) => {
		if (!isRecord(item)) {
			throw new RequestValidationError(`Question at index ${idx} must be an object`);
		}
		const hasName = typeof item.name === "string" && item.name.trim().length > 0;
		const id = hasName ? (item.name as string).trim() : `q_${idx}`;
		const rawName = hasName ? (item.name as string).trim() : null;
		const rawType = typeof item.type === "string" ? item.type : "predicate";
		const type = mapQuestionType(rawType, item);
		const instructions = typeof item.instructions === "string" ? item.instructions : "";

		const normalized: NormalizedQuestion = {
			id,
			rawName,
			type,
			originalType: rawType,
			instructions,
		};

		if (type === "choice" || type === "multi_choice" || type === "order") {
			const options: NormalizedChoiceOption[] = [];
			const seenKeys = new Set<string>();
			const pushOption = (rawValue: string | boolean, description?: string) => {
				// Tag key with primitive type so OpenAI boolean `true` and string `"true"` never collide
				const key = `${typeof rawValue === "boolean" ? "b" : "s"}:${String(rawValue)}`;
				if (seenKeys.has(key)) return;
				seenKeys.add(key);
				options.push({ key, rawValue, description });
			};
			if (Array.isArray(item.choices)) {
				for (const c of item.choices) {
					if (isRecord(c) && (typeof c.value === "string" || typeof c.value === "boolean")) {
						pushOption(c.value, typeof c.description === "string" ? c.description : undefined);
					} else if (typeof c === "string" || typeof c === "boolean") {
						pushOption(c);
					}
				}
			} else if (isRecord(item.criteria)) {
				for (const [k, v] of Object.entries(item.criteria)) {
					pushOption(k, typeof v === "string" ? v : undefined);
				}
			}
			if (options.length > MAX_OPTIONS) {
				throw new RequestValidationError(
					`Too many choice options: max ${MAX_OPTIONS} per question`,
				);
			}
			if (options.length === 0) {
				pushOption("yes");
				pushOption("no");
			}
			normalized.options = options;
		}

		if (type === "score") {
			const levels: string[] = [];
			if (Array.isArray(item.levels)) {
				for (const lvl of item.levels) {
					if (typeof lvl === "string") levels.push(lvl);
					else if (isRecord(lvl) && typeof lvl.label === "string") levels.push(lvl.label);
					else if (isRecord(lvl) && typeof lvl.description === "string")
						levels.push(lvl.description);
				}
			} else if (Array.isArray(item.criteria)) {
				for (const c of item.criteria) levels.push(String(c));
			}
			if (levels.length > MAX_LEVELS) {
				throw new RequestValidationError(`Too many score levels: max ${MAX_LEVELS} per question`);
			}
			normalized.levels = levels.length >= 2 ? levels : ["Low", "Medium", "High"];
		}

		if (type === "number" && Array.isArray(item.range) && item.range.length === 2) {
			const min = Number(item.range[0]);
			const max = Number(item.range[1]);
			if (Number.isFinite(min) && Number.isFinite(max) && max > min) {
				normalized.range = [min, max];
			}
		}

		return normalized;
	});
}

function parseMapQuestions(questions: Record<string, unknown>): NormalizedQuestion[] {
	const entries = Object.entries(questions);
	if (entries.length === 0) {
		throw new RequestValidationError("questions map must contain at least 1 question");
	}
	if (entries.length > MAX_QUESTIONS) {
		throw new RequestValidationError(`Too many questions: max ${MAX_QUESTIONS} per request`);
	}

	return entries.map(([id, item]) => {
		if (!isRecord(item)) {
			throw new RequestValidationError(`Question "${id}" must be an object`);
		}
		const rawType = typeof item.type === "string" ? item.type : "noul";
		const type = mapQuestionType(rawType, item);
		const instructions = typeof item.instructions === "string" ? item.instructions : "";

		const normalized: NormalizedQuestion = {
			id,
			type,
			originalType: rawType,
			instructions,
			rawCriteria: item.criteria,
		};

		if (type === "choice" || type === "multi_choice" || type === "order") {
			const options: NormalizedChoiceOption[] = [];
			if (isRecord(item.criteria)) {
				for (const [k, v] of Object.entries(item.criteria)) {
					options.push({
						key: k,
						rawValue: k,
						description: typeof v === "string" ? v : undefined,
					});
				}
			} else if (Array.isArray(item.criteria)) {
				for (const c of item.criteria) {
					options.push({ key: String(c), rawValue: String(c) });
				}
			} else if (Array.isArray(item.choices)) {
				for (const c of item.choices) {
					if (isRecord(c) && (typeof c.value === "string" || typeof c.value === "boolean")) {
						options.push({
							key: String(c.value),
							rawValue: c.value,
							description: typeof c.description === "string" ? c.description : undefined,
						});
					} else {
						options.push({ key: String(c), rawValue: String(c) });
					}
				}
			}
			if (options.length > MAX_OPTIONS) {
				throw new RequestValidationError(
					`Too many choice options: max ${MAX_OPTIONS} per question`,
				);
			}
			if (options.length === 0) {
				options.push({ key: "yes", rawValue: "yes" }, { key: "no", rawValue: "no" });
			}
			normalized.options = options;
		}

		if (type === "score") {
			const levels: string[] = [];
			if (Array.isArray(item.criteria)) {
				for (const c of item.criteria) levels.push(String(c));
			} else if (isRecord(item.criteria)) {
				for (const v of Object.values(item.criteria)) levels.push(String(v));
			} else if (Array.isArray(item.levels)) {
				for (const lvl of item.levels) {
					if (typeof lvl === "string") levels.push(lvl);
					else if (isRecord(lvl) && typeof lvl.label === "string") levels.push(lvl.label);
				}
			}
			if (levels.length > MAX_LEVELS) {
				throw new RequestValidationError(`Too many score levels: max ${MAX_LEVELS} per question`);
			}
			normalized.levels = levels.length >= 2 ? levels : ["Low", "Medium", "High"];
		}

		if (type === "number" && Array.isArray(item.range) && item.range.length === 2) {
			const min = Number(item.range[0]);
			const max = Number(item.range[1]);
			if (Number.isFinite(min) && Number.isFinite(max) && max > min) {
				normalized.range = [min, max];
			}
		}

		return normalized;
	});
}

function defaultModelForDialect(dialect: DialectName): string {
	switch (dialect) {
		case "typesafe":
			return "jev-1.14";
		case "openrouter":
			return "typesafe/jev-1.14";
		case "openai":
			return "gpt-6-luna";
		case "vercel":
			return "openai/gpt-6-luna-decisions";
		case "gemini":
			return "gemini-decision-2";
		case "perplexity":
			return "pplx-decider-v1.3";
		case "microsoft":
			return "microsoft-decision-1.1";
		case "cloudflare":
			return "@cf/cloudflare/clef-2";
		case "liquid":
			return "d1.3-ultra";
		case "vibes":
			return "vibes-1";
	}
}

export function detectAndNormalizeRequest(
	rawBody: unknown,
	routeHint: DialectName | "auto",
	routeModel?: string,
	headers?: Headers,
): NormalizedRequest {
	if (!isRecord(rawBody)) {
		throw new RequestValidationError("Request body must be a JSON object");
	}

	// Unwrap Cloudflare Unified /ai/run wrapper: { model, input: { state, questions, images... } }
	let body = rawBody;
	let modelFromBody =
		typeof body.model === "string" && body.model.trim() ? body.model.trim() : routeModel;

	if (
		routeHint === "cloudflare" &&
		isRecord(body.input) &&
		(body.input.state !== undefined || body.input.questions !== undefined)
	) {
		body = body.input;
	}

	// Support native Vibes shorthand: { query: "...", type?: "boolean"|"choice"|"score", options?: [...], levels?: [...] }
	if (routeHint === "vibes" && body.questions === undefined && typeof body.query === "string") {
		const qType = typeof body.type === "string" ? body.type : "noul";
		const qSpec: Record<string, unknown> = {
			type: qType,
			instructions: typeof body.instructions === "string" ? body.instructions : "vibe",
		};
		if (Array.isArray(body.options)) {
			qSpec.criteria = Object.fromEntries(body.options.map((o) => [String(o), String(o)]));
		} else if (isRecord(body.options)) {
			qSpec.criteria = body.options;
		}
		if (Array.isArray(body.levels)) {
			qSpec.criteria = body.levels;
		}
		body = {
			model: modelFromBody ?? "vibes-1",
			state: body.query,
			questions: { vibe: qSpec },
		};
	}

	// Determine exact dialect (resolving the /v1/decisions OpenAI vs Vercel vs Perplexity collision!)
	let dialect: DialectName;
	const isArrayQuestions = Array.isArray(body.questions);

	if (routeHint === "auto" || routeHint === "openai") {
		if (isArrayQuestions) {
			const hasGatewaySlug = typeof modelFromBody === "string" && modelFromBody.includes("/");
			const hasVercelHeader = Boolean(
				headers?.get("x-vercel-id") || headers?.get("x-vercel-gateway"),
			);
			dialect = hasGatewaySlug || hasVercelHeader ? "vercel" : "openai";
		} else if (body.state !== undefined && isRecord(body.questions)) {
			// Perplexity shares POST /v1/decisions with OpenAI, but uses System One state + questions map
			dialect = "perplexity";
		} else if (body.input !== undefined && isRecord(body.questions)) {
			dialect = "gemini";
		} else {
			dialect = routeHint === "auto" ? "vibes" : routeHint;
		}
	} else {
		dialect = routeHint;
	}

	// Extract state/input + multimodal attachments across all provider conventions
	const statePayload: unknown[] = [];
	if (body.state !== undefined) statePayload.push(body.state);
	if (body.input !== undefined) statePayload.push(body.input);
	// Cloudflare Clef top-level media arrays
	if (Array.isArray(body.images)) {
		for (const img of body.images) statePayload.push({ type: "image", data: img });
	}
	if (Array.isArray(body.audio)) {
		for (const aud of body.audio) statePayload.push({ type: "audio", data: aud });
	}
	if (Array.isArray(body.videos)) {
		for (const vid of body.videos) statePayload.push({ type: "video", data: vid });
	}

	if (statePayload.length === 0) {
		throw new RequestValidationError("Request must include 'state', 'input', or 'query'");
	}

	const assets = isRecord(body.assets) ? body.assets : undefined;
	const extracted = extractStateContent(
		statePayload.length === 1 ? statePayload[0] : statePayload,
		assets,
	);

	// Parse questions
	let questions: NormalizedQuestion[];
	if (Array.isArray(body.questions)) {
		questions = parseArrayQuestions(body.questions);
	} else if (isRecord(body.questions)) {
		questions = parseMapQuestions(body.questions);
	} else {
		throw new RequestValidationError("Request must include a 'questions' object or array");
	}

	const model = modelFromBody ?? defaultModelForDialect(dialect);
	const isCloudflareGatewayThirdParty =
		dialect === "cloudflare" &&
		Boolean(model && !model.startsWith("@cf/cloudflare/clef") && !model.startsWith("clef"));

	return {
		dialect,
		model,
		canonicalSource: extracted.canonicalSource,
		rawText: extracted.rawText,
		estimatedInputTokens: extracted.estimatedTokens + questions.length * 14,
		modalities: extracted.modalities,
		questions,
		isArrayFormat: isArrayQuestions,
		webGrounding: body.mode === "web_grounding",
		isCloudflareGatewayThirdParty,
	};
}
