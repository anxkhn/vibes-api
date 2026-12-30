import { canonicalizeText, type CanonicalResult } from "./canonicalize.ts";

const NUM_HASHES = 16;
const NUM_BANDS = 8;
const ROWS_PER_BAND = 2; // 8 * 2 = 16: P(hit at J=0.80) = 99.97%, P(hit at J=0.60) = 97.2%, max 9 KV ops/req
const JACCARD_THRESHOLD = 0.55;
const MAX_BUCKET_ENTRIES = 4;
const KV_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
const MAX_ISOLATE_CACHE_ENTRIES = 512;

// Per-KV-binding bounded LRU cache inside warm isolates to skip repeat exact KV reads
const isolateExactCache = new WeakMap<KVLike, Map<string, string>>();

function getCachedExact(kv: KVLike, key: string): string | undefined {
	const cache = isolateExactCache.get(kv);
	if (!cache) return undefined;
	const hit = cache.get(key);
	if (hit !== undefined) {
		cache.delete(key);
		cache.set(key, hit);
	}
	return hit;
}

function setCachedExact(kv: KVLike, key: string, seed: string): void {
	let cache = isolateExactCache.get(kv);
	if (!cache) {
		cache = new Map();
		isolateExactCache.set(kv, cache);
	}
	if (cache.has(key)) {
		cache.delete(key);
	} else if (cache.size >= MAX_ISOLATE_CACHE_ENTRIES) {
		const oldestKey = cache.keys().next().value;
		if (oldestKey !== undefined) cache.delete(oldestKey);
	}
	cache.set(key, seed);
}

// Deterministic pairwise-independent hash coefficients (odd multipliers + offsets)
const HASH_A: readonly number[] = [
	0x9e3779b1, 0x85ebca77, 0xc2b2ae3d, 0x27d4eb2f, 0x165667b1, 0x94d049bb, 0xbf58476d, 0x6c8e9cf5,
	0x517cc1b7, 0x2545f491, 0x3c6ef373, 0xbb67ae85, 0xa54ff53a, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
	0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
	0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
];

const HASH_B: readonly number[] = [
	0x6a09e667, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19, 0xbb67ae85,
	0x243f6a88, 0x85a308d3, 0x13198a2e, 0x03707344, 0xa4093822, 0x299f31d0, 0x082efa98, 0xec4e6c89,
	0x452821e6, 0x38d01377, 0xbe5466cf, 0x34e90c6c, 0xc0ac29b7, 0xc97c50dd, 0x3f84d5b5, 0xb5470917,
	0x9216d5d9, 0x8979fb1b, 0xd1310ba6, 0x98dfb5ac, 0x2ffd72db, 0xd01adfb7, 0xb8e1afed, 0x6a267e96,
];

function fnv1a32(str: string): number {
	let h = 0x811c9dc5;
	for (let i = 0; i < str.length; i++) {
		h ^= str.charCodeAt(i);
		h = Math.imul(h, 0x01000193);
	}
	return h >>> 0;
}

export async function sha256Hex(input: string): Promise<string> {
	const data = new TextEncoder().encode(input);
	const digest = await crypto.subtle.digest("SHA-256", data);
	const bytes = new Uint8Array(digest);
	let hex = "";
	for (let i = 0; i < bytes.length; i++) {
		hex += bytes[i]!.toString(16).padStart(2, "0");
	}
	return hex;
}

/**
 * Computes a 32-hash MinHash signature over canonical features (tokens + char 3-grams).
 */
export function computeMinHash(features: readonly string[]): Uint32Array {
	const sig = new Uint32Array(NUM_HASHES);
	sig.fill(0xffffffff);
	if (features.length === 0) return sig;

	for (let f = 0; f < features.length; f++) {
		const base = fnv1a32(features[f]!);
		for (let i = 0; i < NUM_HASHES; i++) {
			const val = (Math.imul(base, HASH_A[i]!) + HASH_B[i]!) >>> 0;
			if (val < sig[i]!) {
				sig[i] = val;
			}
		}
	}
	return sig;
}

/**
 * Splits a 32-hash MinHash signature into b=16 bands of r=2 rows.
 * P(at least 1 band match) = 1 - (1 - J^2)^16:
 *   J = 0.80 -> 100.0%
 *   J = 0.60 -> 99.9%
 *   J = 0.02 -> 0.6% (eliminated by exact Jaccard check)
 */
export function computeBandKeys(sig: Uint32Array, namespacePrefix = "v1"): string[] {
	const keys: string[] = [];
	for (let b = 0; b < NUM_BANDS; b++) {
		const idx = b * ROWS_PER_BAND;
		const h = `${sig[idx]!.toString(16).padStart(8, "0")}${sig[idx + 1]!.toString(16).padStart(8, "0")}`;
		keys.push(`${namespacePrefix}:b:${b}:${h}`);
	}
	return keys;
}

export function jaccardSimilarity(a: readonly string[], b: readonly string[]): number {
	if (a.length === 0 && b.length === 0) return 1;
	if (a.length === 0 || b.length === 0) return 0;
	const setA = new Set(a);
	let intersection = 0;
	for (const item of b) {
		if (setA.has(item)) intersection++;
	}
	const union = setA.size + b.length - intersection;
	return union === 0 ? 0 : intersection / union;
}

interface CentroidRecord {
	/** Immutable first-seen seed hex */
	s: string;
	/** Negation polarity signature */
	n: string;
	/** Sorted feature set for exact Jaccard verification */
	f: string[];
}

export type MatchTier = "exact" | "lsh" | "new" | "stateless";

export interface SeedResolution {
	seed: string;
	tier: MatchTier;
	jaccard: number;
	canonical: string;
	tokens: string[];
	negationSignature: string;
}

export interface KVLike {
	get(key: string, type: "text"): Promise<string | null>;
	get<T = unknown>(key: string, type: "json"): Promise<T | null>;
	put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

export interface SeedOptions {
	/** Who asks. Each client has its own memory, so nobody can test or change what others asked. */
	client?: string;
	/** False when the shared budget for KV writes is used up. The answer is then not remembered. */
	mayWrite?: () => Promise<boolean>;
}

/**
 * Resolves a deterministic, perturbation-resilient seed for a prompt + question pair.
 *
 * Tier 1: Exact canonical key lookup in KV (O(1)).
 * Tier 2: 16-band MinHash LSH lookup in KV with exact Jaccard >= 0.55 & negation check.
 *         Never re-indexes aliases as new centroids (prevents single-linkage drift).
 * Fallback: Stateless deterministic SHA-256 of canonical string if KV is unavailable.
 */
export async function resolveVibeSeed(
	canonicalInput: string,
	questionSalt: string,
	kv?: KVLike,
	waitUntil?: (promise: Promise<unknown>) => void,
	{ client = "", mayWrite = async () => true }: SeedOptions = {},
): Promise<SeedResolution> {
	const canon: CanonicalResult = canonicalizeText(canonicalInput);
	const exactInput = `${canon.canonical}::${questionSalt}`;
	const canonicalKey = await sha256Hex(exactInput);

	if (!kv) {
		return {
			seed: canonicalKey,
			tier: "stateless",
			jaccard: 1,
			canonical: canon.canonical,
			tokens: canon.tokens,
			negationSignature: canon.negationSignature,
		};
	}

	const scopeHash = (await sha256Hex(`${questionSalt}\n${client}`)).slice(0, 24);
	const exactKey = `v2:e:${scopeHash}:${canonicalKey.slice(0, 32)}`;

	try {
		// Stage 0: Warm isolate LRU cache hit (zero KV reads)
		const memSeed = getCachedExact(kv, exactKey);
		if (memSeed) {
			return {
				seed: memSeed,
				tier: "exact",
				jaccard: 1,
				canonical: canon.canonical,
				tokens: canon.tokens,
				negationSignature: canon.negationSignature,
			};
		}

		// Stage 1: Exact canonical KV lookup
		const exactSeed = await kv.get(exactKey, "text");
		if (exactSeed) {
			setCachedExact(kv, exactKey, exactSeed);
			return {
				seed: exactSeed,
				tier: "exact",
				jaccard: 1,
				canonical: canon.canonical,
				tokens: canon.tokens,
				negationSignature: canon.negationSignature,
			};
		}

		// Stage 2: 16-band MinHash LSH lookup (only when there are enough features for meaningful Jaccard)
		const sig = computeMinHash(canon.features);
		const bandKeys = computeBandKeys(sig, `v2:${scopeHash}`);
		// Only short hashes are stored, so KV holds no words of a prompt and a long word costs no more than a short one.
		const features = [
			...new Set(canon.features.map((f) => fnv1a32(`${scopeHash}${f}`).toString(36))),
		];

		if (canon.features.length >= 2) {
			const bucketResults = await Promise.all(
				bandKeys.map(async (k) => {
					try {
						const data = await kv.get<CentroidRecord[]>(k, "json");
						return { ok: true as const, data };
					} catch {
						return { ok: false as const, data: null };
					}
				}),
			);

			const seenSeeds = new Set<string>();
			let bestCandidate: CentroidRecord | null = null;
			let bestJaccard = 0;

			for (const res of bucketResults) {
				if (!res.ok || !Array.isArray(res.data)) continue;
				for (const record of res.data) {
					if (
						!record ||
						typeof record.s !== "string" ||
						typeof record.n !== "string" ||
						!Array.isArray(record.f) ||
						seenSeeds.has(record.s)
					) {
						continue;
					}
					seenSeeds.add(record.s);

					// Strict negation polarity guard: "urgent" and "not urgent" never merge
					if (record.n !== canon.negationSignature) continue;

					const j = jaccardSimilarity(features, record.f);
					if (j >= JACCARD_THRESHOLD && j > bestJaccard) {
						bestJaccard = j;
						bestCandidate = record;
					}
				}
			}

			if (bestCandidate) {
				setCachedExact(kv, exactKey, bestCandidate.s);
				// Cache exact alias -> immutable centroid seed (do NOT index alias into LSH bands)
				const seed = bestCandidate.s;
				const cacheWrite = mayWrite()
					.then((ok) =>
						ok ? kv.put(exactKey, seed, { expirationTtl: KV_TTL_SECONDS }) : undefined,
					)
					.catch(() => {});
				if (waitUntil) waitUntil(cacheWrite);
				else await cacheWrite;

				return {
					seed: bestCandidate.s,
					tier: "lsh",
					jaccard: Number(bestJaccard.toFixed(4)),
					canonical: canon.canonical,
					tokens: canon.tokens,
					negationSignature: canon.negationSignature,
				};
			}

			// New centroid: persist exact key and append centroid only to bands whose reads succeeded
			const newRecord: CentroidRecord = {
				s: canonicalKey,
				n: canon.negationSignature,
				f: features,
			};

			const persist = async () => {
				if (!(await mayWrite())) return;
				await Promise.all([
					kv.put(exactKey, canonicalKey, { expirationTtl: KV_TTL_SECONDS }),
					...bandKeys.map((bandKey, idx) => {
						const res = bucketResults[idx]!;
						if (!res.ok) return Promise.resolve();
						const existing = Array.isArray(res.data) ? res.data : [];
						if (existing.some((r) => r.s === canonicalKey)) return Promise.resolve();
						const updated = [...existing.slice(-(MAX_BUCKET_ENTRIES - 1)), newRecord];
						return kv.put(bandKey, JSON.stringify(updated), { expirationTtl: KV_TTL_SECONDS });
					}),
				]);
			};
			const persistWork = persist().catch(() => {});

			if (waitUntil) waitUntil(persistWork);
			else await persistWork;
		} else {
			const writeExact = mayWrite()
				.then((ok) =>
					ok ? kv.put(exactKey, canonicalKey, { expirationTtl: KV_TTL_SECONDS }) : undefined,
				)
				.catch(() => {});
			if (waitUntil) waitUntil(writeExact);
			else await writeExact;
		}

		setCachedExact(kv, exactKey, canonicalKey);
		return {
			seed: canonicalKey,
			tier: "new",
			jaccard: 1,
			canonical: canon.canonical,
			tokens: canon.tokens,
			negationSignature: canon.negationSignature,
		};
	} catch {
		return {
			seed: canonicalKey,
			tier: "stateless",
			jaccard: 1,
			canonical: canon.canonical,
			tokens: canon.tokens,
			negationSignature: canon.negationSignature,
		};
	}
}
