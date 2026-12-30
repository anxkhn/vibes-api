import { canonicalizeText } from "../core/canonicalize.ts";
import { resolveVibeSeed, sha256Hex, type KVLike, type SeedOptions } from "../core/lsh.ts";
import {
	tokenizeWordSpans,
	vibeBox,
	vibeChoice,
	vibeDate,
	vibeLocate,
	vibeMultiChoice,
	vibeNoul,
	vibeNumber,
	vibeOrder,
	vibeScore,
	vibeTime,
	type WordTokenSpan,
} from "../core/prng.ts";
import { formatProviderResponse } from "./format.ts";
import type {
	ComputedAnswer,
	EngineResult,
	NormalizedQuestion,
	NormalizedRequest,
} from "./types.ts";

/**
 * Computes a collision-free, order-independent salt for a single question.
 * Seeding per (stateCentroidSeed, questionSalt) guarantees:
 *   1. At most 9 KV reads + 9 KV writes per request even for 100-question batches.
 *   2. Adding, removing, or reordering sibling questions never changes an existing answer.
 */
function buildQuestionSalt(q: NormalizedQuestion, canonCache: Map<string, string>): string {
	const cachedCanon = (s: string): string => {
		let hit = canonCache.get(s);
		if (hit === undefined) {
			hit = canonicalizeText(s).canonical;
			canonCache.set(s, hit);
		}
		return hit;
	};
	const instrCanon = cachedCanon(q.instructions || q.id);
	const optionKeys = q.options ? q.options.map((o) => o.key).sort() : [];
	const levelKeys = q.levels ? q.levels.map((l) => cachedCanon(l)) : [];
	return JSON.stringify([q.type, instrCanon, optionKeys, levelKeys]);
}

export async function runVibesEngine(
	req: NormalizedRequest,
	kv?: KVLike,
	waitUntil?: (promise: Promise<unknown>) => void,
	options?: SeedOptions,
): Promise<EngineResult> {
	// Resolve the shared state/input centroid ONCE per request (prevents KV subrequest explosion)
	const stateResolved = await resolveVibeSeed(req.canonicalSource, "state", kv, waitUntil, options);

	// Lazily pre-tokenize rawText once per request if any locate/text question is present
	let wordSpans: WordTokenSpan[] | undefined;
	const getWordSpans = (): WordTokenSpan[] => {
		if (wordSpans === undefined) {
			wordSpans = tokenizeWordSpans(req.rawText);
		}
		return wordSpans;
	};
	const canonCache = new Map<string, string>();

	const computedAnswers: ComputedAnswer[] = await Promise.all(
		req.questions.map(async (q) => {
			const questionSalt = buildQuestionSalt(q, canonCache);
			const seed = await sha256Hex(`${stateResolved.seed}::${questionSalt}`);
			const { tier, jaccard, canonical } = stateResolved;

			const base: ComputedAnswer = {
				id: q.id,
				rawName: q.rawName,
				type: q.type,
				originalType: q.originalType,
				seed,
				tier,
				jaccard,
				canonical,
			};

			switch (q.type) {
				case "noul": {
					const { probability, confidence } = vibeNoul(seed);
					return { ...base, probability, confidence };
				}
				case "choice": {
					const options = q.options ?? [
						{ key: "yes", rawValue: "yes" },
						{ key: "no", rawValue: "no" },
					];
					const sortedKeys = options.map((o) => o.key).sort();
					const { choice, confidence, probabilities } = vibeChoice(seed, sortedKeys);
					const matchedOpt = options.find((o) => o.key === choice);
					return {
						...base,
						choice: matchedOpt ? matchedOpt.rawValue : choice,
						confidence,
						probabilities,
						options,
					};
				}
				case "multi_choice": {
					const options = q.options ?? [];
					const sortedKeys = options.map((o) => o.key).sort();
					const { choices, confidence, probabilities } = vibeMultiChoice(seed, sortedKeys);
					const rawChoices = choices.map((c) => options.find((o) => o.key === c)?.rawValue ?? c);
					return {
						...base,
						choices: rawChoices,
						confidence,
						probabilities,
						options,
					};
				}
				case "order": {
					const options = q.options ?? [];
					const sortedKeys = options.map((o) => o.key).sort();
					const { order, confidence } = vibeOrder(seed, sortedKeys);
					return { ...base, order, confidence };
				}
				case "score": {
					const levels = q.levels ?? ["Low", "Medium", "High"];
					const { score, confidence, probabilities } = vibeScore(seed, levels.length);
					return { ...base, score, confidence, probabilities, levels };
				}
				case "locate": {
					const spans = vibeLocate(seed, req.rawText, getWordSpans());
					return { ...base, spans };
				}
				case "box": {
					const { box, confidence } = vibeBox(seed, 0);
					return { ...base, box, confidence };
				}
				case "boxes": {
					const b1 = vibeBox(seed, 0);
					const b2 = vibeBox(seed, 1);
					return { ...base, boxes: [b1, b2] };
				}
				case "text": {
					const spans = vibeLocate(seed, req.rawText, getWordSpans());
					const text = spans[0]?.text ?? canonical.split(" ").slice(0, 3).join(" ").slice(0, 2000);
					return { ...base, text, confidence: spans[0]?.score ?? 0.85 };
				}
				case "number": {
					const { number, confidence } = vibeNumber(seed, q.range);
					return { ...base, number, confidence };
				}
				case "date": {
					const { date, confidence } = vibeDate(seed);
					return { ...base, date, confidence };
				}
				case "time": {
					const { time, confidence } = vibeTime(seed);
					return { ...base, time, confidence };
				}
				case "times": {
					const t1 = vibeTime(`${seed}:0`);
					const t2 = vibeTime(`${seed}:1`);
					return { ...base, times: [t1.time, t2.time], confidence: t1.confidence };
				}
			}
		}),
	);

	const first = computedAnswers[0]!;
	const body = formatProviderResponse(req, computedAnswers, first.seed);

	return {
		dialect: req.dialect,
		model: req.model,
		answers: computedAnswers,
		primarySeed: first.seed,
		primaryTier: first.tier,
		primaryCanonical: first.canonical,
		primaryJaccard: first.jaccard,
		body,
	};
}
