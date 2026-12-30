/**
 * Deterministic hash-seeded PRNG (xoshiro128**) and calibrated-looking
 * probability distribution samplers for Vibes API.
 */

export interface Rng {
	/** Returns float in [0, 1) */
	next(): number;
	/** Returns integer in [min, max] inclusive */
	int(min: number, max: number): number;
}

function rotl(x: number, k: number): number {
	return ((x << k) | (x >>> (32 - k))) >>> 0;
}

function hashSeed32(input: string, init: number): number {
	let h = init >>> 0;
	for (let i = 0; i < input.length; i++) {
		h ^= input.charCodeAt(i);
		h = Math.imul(h, 0x01000193);
	}
	h ^= h >>> 16;
	h = Math.imul(h, 0x85ebca6b);
	h ^= h >>> 13;
	h = Math.imul(h, 0xc2b2ae35);
	h ^= h >>> 16;
	return h >>> 0;
}

export function createRng(seedHex: string, domain = "vibe"): Rng {
	const key = `${seedHex}:${domain}`;
	let s0 = hashSeed32(key, 0x811c9dc5) || 1;
	let s1 = hashSeed32(key, 0x9e3779b9) || 2;
	let s2 = hashSeed32(key, 0x85ebca77) || 3;
	let s3 = hashSeed32(key, 0xc2b2ae3d) || 4;

	const nextUint32 = (): number => {
		const result = Math.imul(rotl(Math.imul(s1, 5), 7), 9) >>> 0;
		const t = (s1 << 9) >>> 0;
		s2 ^= s0;
		s3 ^= s1;
		s1 ^= s2;
		s0 ^= s3;
		s2 ^= t;
		s3 = rotl(s3, 11);
		return result;
	};

	// Warm up 4 rounds
	nextUint32();
	nextUint32();
	nextUint32();
	nextUint32();

	const next = () => nextUint32() / 0x100000000;
	const int = (min: number, max: number) => {
		if (max <= min) return min;
		return min + Math.floor(next() * (max - min + 1));
	};

	return { next, int };
}

function round6(n: number): number {
	return Math.round(n * 1_000_000) / 1_000_000;
}

/**
 * Normalizes a non-negative array of weights so the rounded probabilities sum to exactly 1.0.
 */
function normalizeProbabilities(weights: number[]): number[] {
	const total = weights.reduce((a, b) => a + b, 0);
	if (total <= 0) {
		const uniform = 1 / weights.length;
		return weights.map((_, i) =>
			i === 0 ? round6(1 - round6(uniform) * (weights.length - 1)) : round6(uniform),
		);
	}
	const raw = weights.map((w) => round6(w / total));
	let sum = 0;
	let maxIdx = 0;
	for (let i = 0; i < raw.length; i++) {
		sum += raw[i]!;
		if (raw[i]! > raw[maxIdx]!) maxIdx = i;
	}
	raw[maxIdx] = round6(Math.max(0, raw[maxIdx]! + (1 - sum)));
	return raw;
}

/**
 * Samples a decisive, calibrated-looking binary probability (bimodal Beta-like curve).
 * ~85% of responses land confidently near [0.01..0.22] or [0.78..0.99];
 * ~15% land in the uncertain [0.35..0.65] band for realism.
 */
export function vibeNoul(seedHex: string): { probability: number; confidence: number } {
	const rng = createRng(seedHex, "noul");
	const regime = rng.next();
	let p: number;
	if (regime < 0.43) {
		// Confidently true: skewed toward 0.80 - 0.995
		const u = rng.next();
		p = 0.78 + 0.215 * (1 - u * u);
	} else if (regime < 0.86) {
		// Confidently false: skewed toward 0.005 - 0.22
		const u = rng.next();
		p = 0.005 + 0.215 * (u * u);
	} else {
		// Ambiguous / hedged vibe
		p = 0.35 + rng.next() * 0.3;
	}
	p = round6(Math.min(0.9999, Math.max(0.0001, p)));
	const confidence = round6(Math.max(p, 1 - p));
	return { probability: p, confidence };
}

/**
 * Samples a peaked categorical distribution over `optionKeys` that sums to 1.0.
 */
export function vibeChoice(
	seedHex: string,
	optionKeys: readonly string[],
): { choice: string; confidence: number; probabilities: Record<string, number> } {
	if (optionKeys.length === 0) {
		return { choice: "", confidence: 1, probabilities: {} };
	}
	if (optionKeys.length === 1) {
		const only = optionKeys[0]!;
		return { choice: only, confidence: 1, probabilities: { [only]: 1 } };
	}

	const rng = createRng(seedHex, "choice");
	const winnerIdx = rng.int(0, optionKeys.length - 1);

	// Winner logit boost creates a realistic calibrated peak (typically 0.65 - 0.98)
	const certaintyBoost = 1.8 + rng.next() * 3.4;
	const logits = optionKeys.map((_, idx) => {
		const base = rng.next() * 1.4;
		return idx === winnerIdx ? base + certaintyBoost : base;
	});

	const maxLogit = Math.max(...logits);
	const weights = logits.map((l) => Math.exp(l - maxLogit));
	const probs = normalizeProbabilities(weights);

	const probabilities: Record<string, number> = Object.create(null);
	let bestIdx = 0;
	for (let i = 0; i < optionKeys.length; i++) {
		probabilities[optionKeys[i]!] = probs[i]!;
		if (probs[i]! > probs[bestIdx]!) bestIdx = i;
	}

	return {
		choice: optionKeys[bestIdx]!,
		confidence: probs[bestIdx]!,
		probabilities,
	};
}

/**
 * Multi-choice: each option receives an independent decisive vibe probability.
 */
export function vibeMultiChoice(
	seedHex: string,
	optionKeys: readonly string[],
): { choices: string[]; confidence: number; probabilities: Record<string, number> } {
	const probabilities: Record<string, number> = Object.create(null);
	const choices: string[] = [];
	let certSum = 0;

	for (const key of optionKeys) {
		const { probability, confidence } = vibeNoul(`${seedHex}:mc:${key}`);
		probabilities[key] = probability;
		certSum += confidence;
		if (probability >= 0.5) choices.push(key);
	}

	const confidence = optionKeys.length > 0 ? round6(certSum / optionKeys.length) : 1;
	return { choices, confidence, probabilities };
}

/**
 * Ordinal score distribution over 0..(levelsCount - 1).
 * Unimodal discrete Gaussian around a deterministic center so adjacent levels get smooth probability mass.
 */
export function vibeScore(
	seedHex: string,
	levelsCount: number,
): { score: number; confidence: number; probabilities: Record<string, number> } {
	const n = Math.max(2, levelsCount);
	const rng = createRng(seedHex, "score");
	const center = rng.next() * (n - 1);
	const sigma = 0.35 + rng.next() * 0.55;

	const weights: number[] = [];
	for (let i = 0; i < n; i++) {
		const d = i - center;
		weights.push(Math.exp(-(d * d) / (2 * sigma * sigma)));
	}
	const probs = normalizeProbabilities(weights);

	const probabilities: Record<string, number> = Object.create(null);
	let expected = 0;
	let maxProb = 0;
	for (let i = 0; i < n; i++) {
		const p = probs[i]!;
		probabilities[String(i)] = p;
		expected += i * p;
		if (p > maxProb) maxProb = p;
	}

	return {
		score: round6(expected),
		confidence: maxProb,
		probabilities,
	};
}

export interface LocateSpan {
	text: string;
	start: number;
	end: number;
	score: number;
}

export interface WordTokenSpan {
	start: number;
	end: number;
}

/**
 * Single-pass ASCII/Unicode whitespace scanner returning word byte/char offsets
 * without allocating RegExpMatchArray objects. Reusable across batched locate/text questions.
 */
export function tokenizeWordSpans(rawText: string): WordTokenSpan[] {
	const spans: WordTokenSpan[] = [];
	const len = rawText.length;
	let i = 0;
	while (i < len) {
		while (i < len && rawText.charCodeAt(i) <= 32) i++;
		if (i >= len) break;
		const start = i;
		while (i < len && rawText.charCodeAt(i) > 32) i++;
		spans.push({ start, end: i });
	}
	return spans;
}

/**
 * Deterministically picks 1-2 real word-aligned substring spans from `rawText` (for Perplexity `locate` / Liquid `spans`).
 */
const MAX_SPAN_CHARS = 2000;

export function vibeLocate(
	seedHex: string,
	rawText: string,
	preTokenizedWords?: readonly WordTokenSpan[],
): LocateSpan[] {
	if (!rawText) return [];

	const wordMatches = preTokenizedWords ?? tokenizeWordSpans(rawText);
	if (wordMatches.length === 0) return [];

	const rng = createRng(seedHex, "locate");
	const spanCount = wordMatches.length >= 10 && rng.next() > 0.65 ? 2 : 1;
	const spans: LocateSpan[] = [];

	for (let s = 0; s < spanCount; s++) {
		const maxStart = Math.max(0, wordMatches.length - 1);
		const startIdx = rng.int(0, maxStart);
		const lenWords = rng.int(1, Math.min(6, wordMatches.length - startIdx));
		const start = wordMatches[startIdx]!.start;
		// One endless "word" in a batch of 100 questions would come back 100 times.
		const end = Math.min(wordMatches[startIdx + lenWords - 1]!.end, start + MAX_SPAN_CHARS);
		const spanText = rawText.slice(start, end);
		if (!spans.some((x) => x.start === start && x.end === end)) {
			spans.push({
				text: spanText,
				start,
				end,
				score: round6(0.75 + rng.next() * 0.24),
			});
		}
	}

	return spans;
}

export interface BoundingBox {
	top: number;
	bottom: number;
	left: number;
	right: number;
}

export function vibeBox(seedHex: string, idx = 0): { box: BoundingBox; confidence: number } {
	const rng = createRng(seedHex, `box:${idx}`);
	const left = round6(0.05 + rng.next() * 0.5);
	const top = round6(0.05 + rng.next() * 0.5);
	const width = round6(0.15 + rng.next() * (0.95 - left - 0.15));
	const height = round6(0.15 + rng.next() * (0.95 - top - 0.15));
	return {
		box: {
			top,
			bottom: round6(Math.min(0.99, top + height)),
			left,
			right: round6(Math.min(0.99, left + width)),
		},
		confidence: round6(0.72 + rng.next() * 0.26),
	};
}

export function vibeOrder(
	seedHex: string,
	optionKeys: readonly string[],
): { order: string[]; confidence: number } {
	const rng = createRng(seedHex, "order");
	const arr = [...optionKeys];
	for (let i = arr.length - 1; i > 0; i--) {
		const j = rng.int(0, i);
		const tmp = arr[i]!;
		arr[i] = arr[j]!;
		arr[j] = tmp;
	}
	return {
		order: arr,
		confidence: round6(0.7 + rng.next() * 0.28),
	};
}

export function vibeNumber(
	seedHex: string,
	range?: [number, number],
): { number: number; confidence: number } {
	const rng = createRng(seedHex, "number");
	const min = range ? range[0] : 0;
	const max = range ? range[1] : 100;
	const value = round6(min + rng.next() * (max - min));
	return {
		number: value,
		confidence: round6(0.75 + rng.next() * 0.24),
	};
}

export function vibeDate(seedHex: string): { date: string; confidence: number } {
	const rng = createRng(seedHex, "date");
	const year = rng.int(2020, 2026);
	const month = String(rng.int(1, 12)).padStart(2, "0");
	const day = String(rng.int(1, 28)).padStart(2, "0");
	return {
		date: `${year}-${month}-${day}`,
		confidence: round6(0.75 + rng.next() * 0.24),
	};
}

export function vibeTime(seedHex: string): { time: string; confidence: number } {
	const rng = createRng(seedHex, "time");
	const hh = String(rng.int(0, 23)).padStart(2, "0");
	const mm = String(rng.int(0, 59)).padStart(2, "0");
	const ss = String(rng.int(0, 59)).padStart(2, "0");
	return {
		time: `${hh}:${mm}:${ss}`,
		confidence: round6(0.75 + rng.next() * 0.24),
	};
}
