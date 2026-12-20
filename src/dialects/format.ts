import type { ComputedAnswer, NormalizedRequest } from "./types.ts";

function formatOptionProbabilities(ans: ComputedAnswer): Record<string, number> {
	const out: Record<string, number> = Object.create(null);
	if (ans.options && ans.options.length > 0) {
		for (const opt of ans.options) {
			out[String(opt.rawValue)] = ans.probabilities?.[opt.key] ?? 0;
		}
		return out;
	}
	for (const [k, v] of Object.entries(ans.probabilities ?? {})) {
		out[k] = v;
	}
	return out;
}

function formatSystemOneAnswer(
	ans: ComputedAnswer,
	includeNoulConfidence: boolean,
): Record<string, unknown> {
	switch (ans.type) {
		case "noul":
			return includeNoulConfidence
				? { type: "noul", noul: ans.probability ?? 0.5, confidence: ans.confidence ?? 0.5 }
				: { type: "noul", noul: ans.probability ?? 0.5 };
		case "choice":
			return {
				type: "choice",
				choice: ans.choice ?? "",
				confidence: ans.confidence ?? 1,
				probabilities: formatOptionProbabilities(ans),
			};
		case "multi_choice":
			return {
				type: ans.originalType === "choice" ? "choice" : "multi_choice",
				choices: ans.choices ?? [],
				confidence: ans.confidence ?? 1,
				probabilities: formatOptionProbabilities(ans),
			};
		case "order":
			return {
				type: "order",
				order: ans.order ?? [],
				confidence: ans.confidence ?? 1,
			};
		case "score": {
			const legend: Record<string, string> = {};
			const levels = ans.levels ?? [];
			for (let i = 0; i < levels.length; i++) legend[String(i)] = levels[i]!;
			return {
				type: "score",
				score: ans.score ?? 0,
				confidence: ans.confidence ?? 1,
				legend,
				probabilities: ans.probabilities ?? {},
			};
		}
		case "locate":
			return {
				type: ans.originalType === "spans" ? "spans" : "locate",
				spans: ans.spans ?? [],
			};
		case "box":
			return {
				type: "box",
				box: ans.box ?? { top: 0.1, bottom: 0.9, left: 0.1, right: 0.9 },
				confidence: ans.confidence ?? 0.85,
			};
		case "boxes":
			return {
				type: "boxes",
				boxes: ans.boxes ?? [],
			};
		case "text":
			return { type: "text", text: ans.text ?? "", confidence: ans.confidence ?? 0.85 };
		case "number":
			return { type: "number", number: ans.number ?? 0, confidence: ans.confidence ?? 0.85 };
		case "date":
			return { type: "date", date: ans.date ?? "2026-01-01", confidence: ans.confidence ?? 0.85 };
		case "time":
			return { type: "time", time: ans.time ?? "12:00:00", confidence: ans.confidence ?? 0.85 };
		case "times":
			return {
				type: "times",
				times: ans.times ?? ["12:00:00"],
				confidence: ans.confidence ?? 0.85,
			};
	}
}

function formatOpenAIAnswer(ans: ComputedAnswer): Record<string, unknown> {
	const name = ans.rawName !== undefined ? ans.rawName : ans.id;
	switch (ans.type) {
		case "noul":
			return {
				type: "predicate",
				name,
				probability: ans.probability ?? 0.5,
			};
		case "choice": {
			const probs = (ans.options ?? []).map((opt) => ({
				value: opt.rawValue,
				probability: ans.probabilities?.[opt.key] ?? 0,
			}));
			return {
				type: "choice",
				name,
				choice: ans.choice ?? "",
				probabilities: probs,
				confidence: ans.confidence ?? 1,
			};
		}
		case "score": {
			const levels = ans.levels ?? [];
			const probs = levels.map((label, idx) => ({
				value: idx,
				label,
				probability: ans.probabilities?.[String(idx)] ?? 0,
			}));
			return {
				type: "score",
				name,
				score: ans.score ?? 0,
				probabilities: probs,
				confidence: ans.confidence ?? 1,
			};
		}
		default:
			return {
				name,
				...formatSystemOneAnswer(ans, false),
			};
	}
}

export function formatProviderResponse(
	req: NormalizedRequest,
	answers: ComputedAnswer[],
	primarySeed: string,
): Record<string, unknown> {
	const inputTokens = req.estimatedInputTokens;
	const genId = `vibe-${primarySeed.slice(0, 16)}`;

	// 1. OpenAI & Vercel AI Gateway (array answers)
	if (req.dialect === "openai" || req.dialect === "vercel") {
		const base: Record<string, unknown> = {
			model: req.model,
			answers: answers.map(formatOpenAIAnswer),
			usage:
				req.dialect === "vercel"
					? {
							input_tokens: inputTokens,
							output_tokens: 0,
							total_tokens: inputTokens,
						}
					: {
							input_tokens: inputTokens,
							input_tokens_details: {
								cached_tokens: 0,
								cache_write_tokens: 0,
							},
							output_tokens: 0,
							output_tokens_details: {
								reasoning_tokens: 0,
							},
							total_tokens: inputTokens,
						},
		};

		if (req.dialect === "vercel") {
			const provider = req.model.includes("/") ? req.model.split("/")[0]! : "vibes";
			base.provider_metadata = {
				gateway: {
					routing: {
						originalModelId: req.model,
						resolvedProvider: provider,
						canonicalSlug: req.model,
						finalProvider: "vibes",
					},
					cost: "0.0000000",
					generationId: `gen_${primarySeed.slice(0, 16)}`,
				},
			};
		}
		return base;
	}

	// 2. Google Gemini Decisions API
	if (req.dialect === "gemini") {
		const answerMap: Record<string, unknown> = Object.create(null);
		for (const ans of answers) {
			answerMap[ans.id] = formatSystemOneAnswer(ans, true);
		}
		const byModality = Object.entries(req.modalities).map(([modality, tokens]) => ({
			modality,
			tokens,
		}));
		return {
			answers: answerMap,
			usage: {
				total_input_tokens: inputTokens,
				total_output_tokens: 0,
				total_tokens: inputTokens,
				input_tokens_by_modality: byModality,
			},
		};
	}

	// 3. System One map format (TypeSafe, OpenRouter, Perplexity, Microsoft, Cloudflare, Liquid, Vibes)
	const answerMap: Record<string, unknown> = Object.create(null);
	for (const ans of answers) {
		answerMap[ans.id] = formatSystemOneAnswer(ans, false);
	}

	if (req.dialect === "openrouter") {
		return {
			id: `gen-dec-${genId}`,
			model: req.model,
			provider: "Vibes",
			answers: answerMap,
			usage: {
				input_tokens: inputTokens,
				output_tokens: 0,
				cost: 0,
			},
		};
	}

	if (req.dialect === "cloudflare") {
		const inner = {
			model: req.model.replace(/^@cf\/cloudflare\//, ""),
			answers: answerMap,
			usage: {
				input_tokens: inputTokens,
				output_tokens: 0,
			},
		};
		if (req.isCloudflareGatewayThirdParty) {
			return {
				result: {
					state: "Completed",
					result: inner,
				},
				success: true,
				errors: [],
				messages: [],
			};
		}
		return {
			result: inner,
			success: true,
			errors: [],
			messages: [],
		};
	}

	const systemOneBody: Record<string, unknown> = {
		model: req.model,
		answers: answerMap,
		usage: {
			input_tokens: inputTokens,
			output_tokens: 0,
		},
	};

	if (req.dialect === "perplexity" && req.webGrounding) {
		systemOneBody.search_results = [];
		systemOneBody.fetched_results = [];
	}

	return systemOneBody;
}
