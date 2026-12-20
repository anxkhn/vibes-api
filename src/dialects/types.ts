import type { BoundingBox, LocateSpan } from "../core/prng.ts";
import type { MatchTier } from "../core/lsh.ts";

export type DialectName =
	| "typesafe"
	| "openrouter"
	| "openai"
	| "vercel"
	| "gemini"
	| "perplexity"
	| "microsoft"
	| "cloudflare"
	| "liquid"
	| "vibes";

export type NormalizedQuestionType =
	| "noul"
	| "choice"
	| "multi_choice"
	| "order"
	| "score"
	| "locate"
	| "box"
	| "boxes"
	| "text"
	| "number"
	| "date"
	| "time"
	| "times";

export interface NormalizedChoiceOption {
	key: string;
	/** Preserves original string | boolean value for OpenAI dialect */
	rawValue: string | boolean;
	description?: string;
}

export interface NormalizedQuestion {
	id: string;
	/** Preserves null for unnamed OpenAI questions */
	rawName?: string | null;
	type: NormalizedQuestionType;
	/** Original provider type name (e.g. "predicate", "noul", "spans") */
	originalType: string;
	instructions: string;
	options?: NormalizedChoiceOption[];
	levels?: string[];
	range?: [number, number];
	rawCriteria?: unknown;
}

export interface NormalizedRequest {
	dialect: DialectName;
	model: string;
	/** Canonicalizable string derived from state/input/assets */
	canonicalSource: string;
	/** Plain text extracted from state/input for span/locate/text extraction */
	rawText: string;
	estimatedInputTokens: number;
	modalities: Record<string, number>;
	questions: NormalizedQuestion[];
	/** Whether the dialect uses array-shaped questions/answers (OpenAI / Vercel) */
	isArrayFormat: boolean;
	/** Optional provider flags */
	webGrounding?: boolean;
	isCloudflareGatewayThirdParty?: boolean;
}

export interface ComputedAnswer {
	id: string;
	rawName?: string | null;
	type: NormalizedQuestionType;
	originalType: string;
	seed: string;
	tier: MatchTier;
	jaccard: number;
	canonical: string;
	// Type-specific outputs
	probability?: number;
	confidence?: number;
	choice?: string | boolean;
	choices?: Array<string | boolean>;
	probabilities?: Record<string, number>;
	options?: NormalizedChoiceOption[];
	score?: number;
	levels?: string[];
	spans?: LocateSpan[];
	box?: BoundingBox;
	boxes?: Array<{ box: BoundingBox; confidence: number }>;
	order?: string[];
	text?: string;
	number?: number;
	date?: string;
	time?: string;
	times?: string[];
}

export interface EngineResult {
	dialect: DialectName;
	model: string;
	answers: ComputedAnswer[];
	primarySeed: string;
	primaryTier: MatchTier;
	primaryCanonical: string;
	primaryJaccard: number;
	body: Record<string, unknown>;
}
