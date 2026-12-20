const CONTRACTIONS: Record<string, string> = {
	"ain't": "is not",
	"aren't": "are not",
	"can't": "cannot",
	"cannot've": "cannot have",
	"could've": "could have",
	"couldn't": "could not",
	"didn't": "did not",
	"doesn't": "does not",
	"don't": "do not",
	"hadn't": "had not",
	"hasn't": "has not",
	"haven't": "have not",
	"he'd": "he would",
	"he'll": "he will",
	"he's": "he is",
	"i'd": "i would",
	"i'll": "i will",
	"i'm": "i am",
	"i've": "i have",
	"isn't": "is not",
	"it'd": "it would",
	"it'll": "it will",
	"it's": "it is",
	"let's": "let us",
	"mightn't": "might not",
	"mustn't": "must not",
	"shan't": "shall not",
	"she'd": "she would",
	"she'll": "she will",
	"she's": "she is",
	"should've": "should have",
	"shouldn't": "should not",
	"that's": "that is",
	"there's": "there is",
	"they'd": "they would",
	"they'll": "they will",
	"they're": "they are",
	"they've": "they have",
	"wasn't": "was not",
	"we'd": "we would",
	"we'll": "we will",
	"we're": "we are",
	"we've": "we have",
	"weren't": "were not",
	"what's": "what is",
	"where's": "where is",
	"who's": "who is",
	"won't": "will not",
	"would've": "would have",
	"wouldn't": "would not",
	"you'd": "you would",
	"you'll": "you will",
	"you're": "you are",
	"you've": "you have",
};

const FILLER_PHRASES: RegExp[] = [
	/\b(?:please|kindly|hey|hello|hi|thanks|thank you)\b/g,
	/\b(?:can you|could you|would you|will you)\s+(?:please\s+)?(?:tell me|let me know|check|determine|decide|classify|evaluate)?\b/g,
	/\b(?:i would like to know|i want to know|let me know)\b/g,
];

// Negations and polarity words are NEVER stripped and are tracked separately
// so opposite-polarity prompts never collide in LSH buckets.
export const NEGATION_TOKENS = new Set([
	"not",
	"no",
	"never",
	"without",
	"none",
	"nothing",
	"neither",
	"nor",
	"hardly",
	"barely",
	"cannot",
	"nobody",
	"nowhere",
]);

const STOPWORDS = new Set([
	"a",
	"about",
	"above",
	"actually",
	"all",
	"am",
	"an",
	"and",
	"any",
	"are",
	"as",
	"at",
	"basically",
	"be",
	"been",
	"being",
	"both",
	"but",
	"by",
	"can",
	"could",
	"did",
	"do",
	"does",
	"doing",
	"each",
	"few",
	"for",
	"from",
	"further",
	"had",
	"has",
	"have",
	"having",
	"he",
	"her",
	"here",
	"hers",
	"herself",
	"him",
	"himself",
	"his",
	"how",
	"i",
	"if",
	"in",
	"into",
	"is",
	"it",
	"its",
	"itself",
	"just",
	"like",
	"literally",
	"may",
	"me",
	"might",
	"must",
	"my",
	"myself",
	"now",
	"of",
	"off",
	"on",
	"once",
	"or",
	"other",
	"our",
	"ours",
	"ourselves",
	"out",
	"own",
	"really",
	"same",
	"shall",
	"she",
	"should",
	"so",
	"some",
	"such",
	"than",
	"that",
	"the",
	"their",
	"theirs",
	"them",
	"themselves",
	"then",
	"there",
	"these",
	"they",
	"this",
	"those",
	"through",
	"to",
	"today",
	"too",
	"um",
	"uh",
	"until",
	"up",
	"very",
	"was",
	"we",
	"were",
	"what",
	"when",
	"where",
	"which",
	"while",
	"who",
	"whom",
	"why",
	"will",
	"with",
	"would",
	"you",
	"your",
	"yours",
	"yourself",
	"yourselves",
]);

const IRREGULAR_LEMMAS: Record<string, string> = {
	am: "be",
	are: "be",
	was: "be",
	were: "be",
	been: "be",
	best: "good",
	better: "good",
	bought: "buy",
	broke: "break",
	broken: "break",
	built: "build",
	came: "come",
	children: "child",
	chose: "choose",
	chosen: "choose",
	did: "do",
	done: "do",
	drove: "drive",
	driven: "drive",
	feet: "foot",
	fell: "fall",
	felt: "feel",
	found: "find",
	gave: "give",
	given: "give",
	got: "get",
	gotten: "get",
	had: "have",
	heard: "hear",
	held: "hold",
	kept: "keep",
	knew: "know",
	known: "know",
	left: "leave",
	lost: "lose",
	made: "make",
	men: "man",
	met: "meet",
	mice: "mouse",
	paid: "pay",
	ran: "run",
	said: "say",
	saw: "see",
	seen: "see",
	sent: "send",
	sold: "sell",
	spoke: "speak",
	spoken: "speak",
	spent: "spend",
	stood: "stand",
	teeth: "tooth",
	thought: "think",
	told: "tell",
	took: "take",
	taken: "take",
	went: "go",
	women: "woman",
	won: "win",
	worse: "bad",
	worst: "bad",
	wrote: "write",
	written: "write",
};

const SYNONYMS: Record<string, string> = {
	// Tech & dev
	js: "javascript",
	ts: "typescript",
	py: "python",
	postgres: "postgresql",
	pg: "postgresql",
	db: "database",
	repo: "repository",
	auth: "authentication",
	// Speed & urgency
	quick: "fast",
	rapid: "fast",
	speedy: "fast",
	swift: "fast",
	sluggish: "slow",
	asap: "urgent",
	immediately: "urgent",
	immediate: "urgent",
	critical: "urgent",
	emergency: "urgent",
	pressing: "urgent",
	// Support, billing & commerce
	reimburse: "refund",
	reimbursement: "refund",
	moneyback: "refund",
	invoice: "billing",
	bill: "billing",
	receipt: "billing",
	charge: "billing",
	payment: "billing",
	payout: "billing",
	twice: "duplicate",
	double: "duplicate",
	duplicated: "duplicate",
	defect: "bug",
	fault: "bug",
	glitch: "bug",
	error: "bug",
	broken: "bug",
	break: "bug",
	crash: "bug",
	outage: "bug",
	fail: "bug",
	purchase: "buy",
	order: "buy",
	terminate: "cancel",
	abort: "cancel",
	assist: "support",
	help: "support",
	client: "customer",
	user: "customer",
	buyer: "customer",
	product: "item",
	package: "item",
	goods: "item",
	price: "cost",
	fee: "cost",
	// Sentiment
	happy: "positive",
	satisfied: "positive",
	pleased: "positive",
	great: "positive",
	awesome: "positive",
	excellent: "positive",
	good: "positive",
	love: "positive",
	angry: "negative",
	mad: "negative",
	furious: "negative",
	upset: "negative",
	frustrated: "negative",
	annoyed: "negative",
	bad: "negative",
	terrible: "negative",
	awful: "negative",
	hate: "negative",
	// Communication
	email: "message",
	mail: "message",
	ticket: "message",
	inquiry: "message",
	request: "message",
};

/**
 * Lightweight Porter2/Snowball-inspired English stemmer tuned for short prompts.
 * Conservative on short words (len <= 3) to avoid over-merging distinct terms.
 */
export const DERIVATIONAL_SUFFIXES: ReadonlyArray<readonly [string, string, number]> = [
	["ational", "ate", 9],
	["tional", "tion", 8],
	["ization", "ize", 9],
	["fulness", "ful", 9],
	["ousness", "ous", 9],
	["iveness", "ive", 9],
	["biliti", "ble", 8],
	["ment", "", 7],
	["ness", "", 7],
	["able", "", 7],
	["ible", "", 7],
	["ally", "", 7],
	["ily", "y", 6],
	["ly", "", 5],
];

function hasNonAscii(input: string): boolean {
	for (let i = 0; i < input.length; i++) {
		if (input.charCodeAt(i) > 0x7f) return true;
	}
	return false;
}

export function stemWord(word: string): string {
	if (word.length <= 3 || NEGATION_TOKENS.has(word)) return word;
	if (Object.hasOwn(IRREGULAR_LEMMAS, word)) return IRREGULAR_LEMMAS[word]!;

	let w = word;

	// Step 1a: plurals
	if (w.endsWith("sses")) {
		w = w.slice(0, -2);
	} else if (w.endsWith("ies") && w.length > 4) {
		w = w.slice(0, -3) + "y";
	} else if (
		w.endsWith("s") &&
		!w.endsWith("ss") &&
		!w.endsWith("us") &&
		!w.endsWith("is") &&
		w.length > 3
	) {
		w = w.slice(0, -1);
	}

	// Step 1b: -ed / -ing
	if (w.endsWith("eed") && w.length > 4) {
		w = w.slice(0, -1);
	} else if (w.endsWith("ing") && w.length > 5 && /[aeiouy]/.test(w.slice(0, -3))) {
		w = w.slice(0, -3);
		if (/(?:at|bl|iz)$/.test(w)) {
			w += "e";
		} else if (/([bcdfghjklmnpqrstvwxz])\1$/.test(w) && !/[lsz]$/.test(w)) {
			w = w.slice(0, -1);
		}
	} else if (w.endsWith("ed") && w.length > 4 && /[aeiouy]/.test(w.slice(0, -2))) {
		w = w.slice(0, -2);
		if (/(?:at|bl|iz)$/.test(w)) {
			w += "e";
		} else if (/([bcdfghjklmnpqrstvwxz])\1$/.test(w) && !/[lsz]$/.test(w)) {
			w = w.slice(0, -1);
		}
	}

	// Step 2: common derivational suffixes (conservative length guards)
	for (const [suffix, replacement, minLen] of DERIVATIONAL_SUFFIXES) {
		if (w.length >= minLen && w.endsWith(suffix)) {
			w = w.slice(0, -suffix.length) + replacement;
			break;
		}
	}

	return w;
}

export interface CanonicalResult {
	canonical: string;
	tokens: string[];
	features: string[];
	negationSignature: string;
}

/**
 * Deterministic Stage 1 text canonicalizer.
 * Eliminates casing, punctuation, diacritics, contractions, numbers/units,
 * filler words, inflections, common synonyms, and word-order variations
 * while strictly preserving negation polarity.
 */
export function canonicalizeText(input: string): CanonicalResult {
	let text = hasNonAscii(input)
		? input
				.normalize("NFKD")
				.replace(/\p{Diacritic}/gu, "")
				.normalize("NFKC")
				.toLowerCase()
		: input.toLowerCase();

	// Normalize smart apostrophes
	if (text.includes("\u2018") || text.includes("\u2019") || text.includes("\u02BC")) {
		text = text.replace(/[\u2018\u2019\u02BC]/g, "'");
	}

	// Expand contractions (prototype-safe lookup)
	text = text.replace(/\b[a-z]+'[a-z]+\b/g, (match) =>
		Object.hasOwn(CONTRACTIONS, match) ? CONTRACTIONS[match]! : match,
	);

	// Normalize numbers, magnitude suffixes, currencies, and percentages (bounded digit lengths prevent ReDoS)
	text = text.replace(/\b(\d{1,3}),(\d{3})\b/g, "$1$2");
	text = text.replace(/\b(\d{1,12}(?:\.\d{1,4})?)k\b/g, (_, n: string) =>
		String(Math.round(Number(n) * 1000)),
	);
	text = text.replace(/\b(\d{1,12}(?:\.\d{1,4})?)m\b/g, (_, n: string) =>
		String(Math.round(Number(n) * 1_000_000)),
	);
	text = text.replace(/\$\s*(\d{1,12}(?:\.\d{1,4})?)/g, "$1 usd");
	text = text.replace(/€\s*(\d{1,12}(?:\.\d{1,4})?)/g, "$1 eur");
	text = text.replace(/£\s*(\d{1,12}(?:\.\d{1,4})?)/g, "$1 gbp");
	text = text.replace(/\b(\d{1,12}(?:\.\d{1,4})?)\s*%/g, "$1 percent");

	// Strip conversational filler phrases
	for (const re of FILLER_PHRASES) {
		text = text.replace(re, " ");
	}

	// Preserve Unicode letters and numbers (Latin, CJK, Arabic, Cyrillic, Indic, etc.)
	text = text.replace(/[^\p{L}\p{N}]+/gu, " ").trim();

	const rawTokens = text ? text.split(/\s+/) : [];
	const tokenSet = new Set<string>();
	const negations = new Set<string>();

	for (const raw of rawTokens) {
		if (!raw) continue;
		if (NEGATION_TOKENS.has(raw)) {
			// Fold "cannot" -> "not" for consistent polarity
			const normNeg = raw === "cannot" ? "not" : raw;
			tokenSet.add(normNeg);
			negations.add(normNeg);
			continue;
		}
		if (STOPWORDS.has(raw)) continue;

		// Check synonym before and after stemming (prototype-safe lookup so words like "constructor" never pollute tokens)
		const preSyn = Object.hasOwn(SYNONYMS, raw) ? SYNONYMS[raw] : undefined;
		const stemmed = preSyn ?? stemWord(raw);
		const postSyn = Object.hasOwn(SYNONYMS, stemmed) ? SYNONYMS[stemmed]! : stemmed;

		if (!postSyn || STOPWORDS.has(postSyn)) continue;
		tokenSet.add(postSyn);
	}

	// Fallback if everything was stopwords: keep raw tokens sorted
	if (tokenSet.size === 0 && rawTokens.length > 0) {
		for (const raw of rawTokens) tokenSet.add(raw);
	}

	const tokens = Array.from(tokenSet).sort();
	const canonical = tokens.join(" ");
	const negationSignature = Array.from(negations).sort().join(",");

	// Build LSH feature set with separate caps for tokens (128) and char 3-grams (128)
	// so long prompts never crowd out typo-resilient character 3-grams.
	const cappedTokens = tokens.slice(0, 128);
	const ngramSet = new Set<string>();
	for (const tok of cappedTokens) {
		if (tok.length >= 4 && !/^\d+$/.test(tok)) {
			for (let i = 0; i <= tok.length - 3; i++) {
				ngramSet.add(`~${tok.slice(i, i + 3)}`);
				if (ngramSet.size >= 128) break;
			}
		}
		if (ngramSet.size >= 128) break;
	}
	const features = [...cappedTokens, ...Array.from(ngramSet).sort()];

	return {
		canonical,
		tokens,
		features,
		negationSignature,
	};
}

/**
 * Fast synchronous 64-bit FNV-1a hex digest for compact media/binary fingerprinting.
 */
export function fnv1a64Hex(input: string): string {
	let h1 = 0x811c9dc5;
	let h2 = 0x9e3779b9;
	for (let i = 0; i < input.length; i++) {
		const c = input.charCodeAt(i);
		h1 ^= c;
		h1 = Math.imul(h1, 0x01000193);
		h2 ^= c ^ (i & 0xff);
		h2 = Math.imul(h2, 0x01000193);
	}
	return `${(h1 >>> 0).toString(16).padStart(8, "0")}${(h2 >>> 0).toString(16).padStart(8, "0")}`;
}

export function fnv1a64BytesHex(bytes: Uint8Array): string {
	let h1 = 0x811c9dc5;
	let h2 = 0x9e3779b9;
	for (let i = 0; i < bytes.length; i++) {
		const b = bytes[i]!;
		h1 ^= b;
		h1 = Math.imul(h1, 0x01000193);
		h2 ^= b ^ (i & 0xff);
		h2 = Math.imul(h2, 0x01000193);
	}
	return `${(h1 >>> 0).toString(16).padStart(8, "0")}${(h2 >>> 0).toString(16).padStart(8, "0")}`;
}

export interface ExtractedState {
	canonicalSource: string;
	rawText: string;
	estimatedTokens: number;
	modalities: Record<string, number>;
}

function isMediaString(s: string): boolean {
	if (s.startsWith("data:")) return true;
	// Only treat raw base64 blobs as media if they have no whitespace and strictly valid base64 chars
	if (s.length >= 256 && !/\s/.test(s) && /^[A-Za-z0-9+/]+=*$/.test(s.slice(0, 128))) {
		return true;
	}
	return false;
}

/**
 * Recursively extracts deterministic text representation, plain raw text (for locate/spans),
 * and modality token estimates from arbitrary provider `state` / `input` / `assets` payloads.
 */
export function extractStateContent(
	value: unknown,
	assets?: Record<string, unknown>,
): ExtractedState {
	const canonicalParts: string[] = [];
	const rawParts: string[] = [];
	const modalities: Record<string, number> = {};

	const addModality = (mod: string, tokens: number) => {
		modalities[mod] = (modalities[mod] ?? 0) + tokens;
	};

	const MAX_WALK_NODES = 4096;
	let visitedNodes = 0;

	const walk = (node: unknown, depth: number) => {
		if (depth > 32 || visitedNodes >= MAX_WALK_NODES || node === null || node === undefined) return;
		visitedNodes++;

		if (typeof node === "string") {
			if (isMediaString(node)) {
				const fp = fnv1a64Hex(node);
				canonicalParts.push(`media_${fp}`);
				addModality("image", 256);
			} else {
				canonicalParts.push(node);
				rawParts.push(node);
				addModality("text", Math.max(1, Math.ceil(node.length / 4)));
			}
			return;
		}

		if (typeof node === "number" || typeof node === "boolean") {
			const s = String(node);
			canonicalParts.push(s);
			rawParts.push(s);
			addModality("text", 1);
			return;
		}

		if (Array.isArray(node)) {
			for (const item of node) walk(item, depth + 1);
			return;
		}

		if (typeof node === "object") {
			const obj = node as Record<string, unknown>;

			// Handle typed multimodal blocks across OpenAI, Gemini, OpenRouter, TypeSafe
			const type = typeof obj.type === "string" ? obj.type : undefined;
			if (type === "text" || type === "input_text") {
				if (typeof obj.text === "string") walk(obj.text, depth + 1);
				return;
			}
			if (type === "input_json" && obj.data !== undefined) {
				walk(obj.data, depth + 1);
				return;
			}
			if (
				type === "image" ||
				type === "input_image" ||
				type === "image_url" ||
				type === "audio" ||
				type === "input_audio" ||
				type === "video" ||
				type === "video_url" ||
				type === "document" ||
				type === "file"
			) {
				const payload =
					(typeof obj.data === "string" && obj.data) ||
					(typeof obj.data_base64 === "string" && obj.data_base64) ||
					(typeof obj.uri === "string" && obj.uri) ||
					(typeof obj.url === "string" && obj.url) ||
					(typeof obj.image_url === "string" && obj.image_url) ||
					(typeof obj.image_url === "object" &&
						obj.image_url !== null &&
						typeof (obj.image_url as Record<string, unknown>).url === "string" &&
						((obj.image_url as Record<string, unknown>).url as string)) ||
					JSON.stringify(obj);
				const mod = type.includes("audio")
					? "audio"
					: type.includes("video")
						? "video"
						: type.includes("document") || type.includes("file")
							? "document"
							: "image";
				canonicalParts.push(`${mod}_${fnv1a64Hex(payload)}`);
				addModality(mod, mod === "video" ? 512 : 256);
				return;
			}

			// Canonicalize plain JSON objects with sorted keys
			const keys = Object.keys(obj).sort();
			for (const k of keys) {
				// Skip role metadata in chat-style input arrays so message wrappers don't skew content
				if (k === "role" && (obj.content !== undefined || obj.text !== undefined)) continue;
				const v = obj[k];
				if (k !== "content") {
					canonicalParts.push(k);
				}
				walk(v, depth + 1);
			}
		}
	};

	walk(value, 0);

	if (assets && typeof assets === "object") {
		const keys = Object.keys(assets).sort();
		for (const k of keys) {
			canonicalParts.push(`asset_${k}`);
			walk(assets[k], 1);
		}
	}

	const totalTokens = Object.values(modalities).reduce((a, b) => a + b, 0) || 1;
	return {
		canonicalSource: canonicalParts.join(" "),
		rawText: rawParts.join("\n"),
		estimatedTokens: totalTokens,
		modalities: Object.keys(modalities).length > 0 ? modalities : { text: 1 },
	};
}
