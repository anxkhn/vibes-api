import { exports } from "cloudflare:workers";
import { GoogleGenAI } from "@google/genai";
import Perplexity from "@perplexity-ai/perplexity_ai";
import OpenAI from "openai";
import { describe, expect, it } from "vite-plus/test";

const workerFetch: typeof fetch = (input, init) => {
	const req = input instanceof Request ? input : new Request(input, init);
	return exports.default.fetch(req);
};

describe("Real 2026 Official SDK drop-in compatibility", () => {
	it("OpenAI SDK (openai@7.80.0): client.decisions.create() with gpt-6-luna", async () => {
		const client = new OpenAI({
			apiKey: "literally-anything",
			baseURL: "https://vibes.anaskhan.me/v1",
			fetch: workerFetch,
		});

		const resA = await client.decisions.create({
			model: "gpt-6-luna",
			input: "Please refund my duplicate invoice charge immediately!",
			questions: [
				{ type: "predicate", name: "refund", instructions: "Is the user asking for a refund?" },
				{
					type: "choice",
					name: "department",
					instructions: "Which team should handle this?",
					choices: [
						{ value: "billing", description: "Payments and invoices" },
						{ value: "technical", description: "Bugs and outages" },
					],
				},
				{
					type: "score",
					name: "urgency",
					instructions: "How urgent?",
					levels: [{ label: "Low" }, { label: "Medium" }, { label: "High" }],
				},
			],
		});

		const resB = await client.decisions.create({
			model: "gpt-6-luna",
			input: "Can you reimburse the double billing payment asap?",
			questions: [
				{ type: "predicate", name: "refund", instructions: "Is the user asking for a refund?" },
				{
					type: "choice",
					name: "department",
					instructions: "Which team should handle this?",
					choices: [
						{ value: "billing", description: "Payments and invoices" },
						{ value: "technical", description: "Bugs and outages" },
					],
				},
				{
					type: "score",
					name: "urgency",
					instructions: "How urgent?",
					levels: [{ label: "Low" }, { label: "Medium" }, { label: "High" }],
				},
			],
		});

		expect(resA.model).toBe("gpt-6-luna");
		expect(resA.answers).toEqual(resB.answers);
		expect(resA.answers[0]?.type).toBe("predicate");
		expect(resA.answers[1]?.type).toBe("choice");
		expect(resA.answers[2]?.type).toBe("score");
	});

	it("Perplexity SDK (@perplexity-ai/perplexity_ai@0.46.1): client.decisions.create() with pplx-decider-v1.3", async () => {
		const client = new Perplexity({
			apiKey: "literally-anything",
			baseURL: "https://vibes.anaskhan.me",
			fetch: workerFetch,
		});

		const res = await client.decisions.create({
			model: "pplx-decider-v1.3",
			state: "The headphones sound great, but the battery stopped charging after two weeks.",
			questions: {
				defect: { type: "noul", instructions: "Does the review report a product defect?" },
				sentiment: {
					type: "choice",
					instructions: "What is the overall sentiment?",
					criteria: { positive: "Mostly good", mixed: "Mixed", negative: "Mostly bad" },
				},
				severity: {
					type: "score",
					instructions: "How severe?",
					criteria: ["Cosmetic", "Inconvenient", "Unusable"],
				},
			},
		});

		expect(res.model).toBe("pplx-decider-v1.3");
		expect(res.answers.defect?.type).toBe("noul");
		expect(res.answers.sentiment?.type).toBe("choice");
		expect(res.answers.severity?.type).toBe("score");
	});

	it("Google GenAI SDK (@google/genai@3.12.0): ai.decisions.create() with gemini-decision-2", async () => {
		const origFetch = globalThis.fetch;
		globalThis.fetch = workerFetch;
		try {
			const ai = new GoogleGenAI({
				apiKey: "literally-anything",
				httpOptions: { baseUrl: "https://vibes.anaskhan.me" },
			});

			const res = await ai.decisions.create({
				model: "gemini-decision-2",
				input: [{ type: "text", text: "I was charged twice for the same invoice." }],
				questions: {
					refund: {
						type: "noul",
						instructions: "Is the customer asking for a refund?",
						criteria: {
							true_description: "Asking for money back",
							false_description: "General inquiry",
						},
					},
					department: {
						type: "choice",
						instructions: "Route ticket",
						criteria: { billing: "Billing", support: "Support" },
					},
				},
			});

			expect(res.answers?.refund?.type).toBe("noul");
			expect(typeof (res.answers?.refund as any)?.noul).toBe("number");
			expect(res.answers?.department?.type).toBe("choice");
		} finally {
			globalThis.fetch = origFetch;
		}
	});
});
