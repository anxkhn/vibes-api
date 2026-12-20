import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vite-plus/test";

async function postJson(path: string, body: unknown, headers: Record<string, string> = {}) {
	return exports.default.fetch(`https://vibes.anaskhan.me${path}`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			...headers,
		},
		body: JSON.stringify(body),
	});
}

describe("All 7+ Decisions API Dialects (2026 specs)", () => {
	it("1. TypeSafe Jev (POST /v1/systemone) - jev-1.14 / jev-1.16 with noul, choice, score, box, assets", async () => {
		const res = await postJson("/v1/systemone", {
			model: "jev-1.16",
			state: "I was charged twice for invoice <image-1>. Please refund today.",
			assets: {
				"<image-1>": { type: "image", format: "png", data_base64: "iVBORw0KGgo=" },
			},
			questions: {
				department: {
					type: "choice",
					instructions: "Which team should handle this?",
					criteria: { billing: "Payments", technical: "Bugs", sales: "Pricing" },
				},
				urgency: {
					type: "score",
					instructions: "How urgent?",
					criteria: ["Low", "Medium", "High"],
				},
				refund: {
					type: "noul",
					instructions: "Is the customer asking for a refund?",
					criteria: { true: "Wants money back", false: "No refund" },
				},
				receipt_box: {
					type: "box",
					instructions: "Locate the total amount",
				},
			},
		});

		expect(res.status).toBe(200);
		expect(res.headers.get("X-Vibes-Dialect")).toBe("typesafe");
		const data = (await res.json()) as any;
		expect(data.model).toBe("jev-1.16");
		expect(data.answers.department.type).toBe("choice");
		expect(["billing", "technical", "sales"]).toContain(data.answers.department.choice);
		expect(data.answers.urgency.type).toBe("score");
		expect(data.answers.urgency.legend).toEqual({ "0": "Low", "1": "Medium", "2": "High" });
		expect(data.answers.refund.type).toBe("noul");
		expect(typeof data.answers.refund.noul).toBe("number");
		expect(data.answers.refund.confidence).toBeUndefined();
		expect(data.answers.receipt_box.type).toBe("box");
		expect(data.answers.receipt_box.box.left).toBeLessThan(data.answers.receipt_box.box.right);
		expect(data.usage.input_tokens).toBeGreaterThan(0);
	});

	it("2. OpenRouter (POST /api/v1/decisions & /api/v1/systemone) - multi_choice + image_url + cost", async () => {
		const res = await postJson("/api/v1/decisions", {
			model: "typesafe/jev-1.14",
			state: [
				"Vintage red bicycle with light scratches on the frame",
				{ type: "image_url", image_url: { url: "data:image/png;base64,AAAA" } },
			],
			questions: {
				matches_listing: { type: "noul", instructions: "Does image match?" },
				tags: {
					type: "multi_choice",
					instructions: "Which tags apply?",
					criteria: { vintage: "Retro", damaged: "Scratched" },
				},
			},
		});

		expect(res.status).toBe(200);
		expect(res.headers.get("X-Vibes-Dialect")).toBe("openrouter");
		const data = (await res.json()) as any;
		expect(data.id).toMatch(/^gen-dec-vibe-/);
		expect(data.provider).toBe("Vibes");
		expect(data.answers.tags.type).toBe("multi_choice");
		expect(Array.isArray(data.answers.tags.choices)).toBe(true);
		expect(data.usage.cost).toBe(0);
	});

	it("3. OpenAI (POST /v1/decisions & /openai/v1/decisions) - gpt-6-luna with predicate, typed boolean choice, unnamed question, score", async () => {
		const res = await postJson("/v1/decisions", {
			model: "gpt-6-luna",
			input: [
				{
					role: "user",
					content: [
						{ type: "input_text", text: "Evaluate ticket" },
						{ type: "input_json", data: { ticket: "Double charged on pro plan", plan: "pro" } },
					],
				},
			],
			questions: [
				{ type: "predicate", name: "refund", instructions: "Asking for refund?" },
				{
					type: "choice",
					name: "is_vip",
					instructions: "VIP account?",
					choices: [{ value: true }, { value: false }],
				},
				{
					type: "score",
					instructions: "Urgency level",
					levels: [{ label: "Low" }, { label: "High" }],
				},
			],
		});

		expect(res.status).toBe(200);
		expect(res.headers.get("X-Vibes-Dialect")).toBe("openai");
		const data = (await res.json()) as any;
		expect(data.model).toBe("gpt-6-luna");
		expect(Array.isArray(data.answers)).toBe(true);
		expect(data.answers[0]).toMatchObject({ type: "predicate", name: "refund" });
		expect(typeof data.answers[1].choice).toBe("boolean");
		expect(data.answers[2].name).toBeNull();
		expect(data.usage.output_tokens).toBe(0);
		expect(data.usage.input_tokens_details).toBeDefined();
	});

	it("4. Vercel AI Gateway (POST /v1/decisions with provider/slug) - includes provider_metadata.gateway", async () => {
		const res = await postJson("/v1/decisions", {
			model: "openai/gpt-6-luna-decisions",
			input: "Package arrived with a broken screen.",
			questions: [{ type: "predicate", name: "damaged", instructions: "Item damaged?" }],
		});

		expect(res.status).toBe(200);
		expect(res.headers.get("X-Vibes-Dialect")).toBe("vercel");
		const data = (await res.json()) as any;
		expect(data.provider_metadata.gateway.routing.resolvedProvider).toBe("openai");
		expect(data.provider_metadata.gateway.cost).toBe("0.0000000");
	});

	it("5. Google Gemini (POST /v1beta/decisions) - gemini-decision-2 with true_description, noul.confidence, no top-level model", async () => {
		const res = await postJson(
			"/v1beta/decisions",
			{
				model: "gemini-decision-2",
				input: [{ type: "text", text: "Please refund my duplicate invoice." }],
				questions: {
					refund: {
						type: "noul",
						instructions: "Asking for refund?",
						criteria: {
							true_description: "Explicitly wants money back",
							false_description: "General billing inquiry",
						},
					},
				},
			},
			{ "x-goog-api-key": "any-key" },
		);

		expect(res.status).toBe(200);
		expect(res.headers.get("X-Vibes-Dialect")).toBe("gemini");
		const data = (await res.json()) as any;
		expect(data.model).toBeUndefined();
		expect(typeof data.answers.refund.noul).toBe("number");
		expect(typeof data.answers.refund.confidence).toBe("number");
		expect(data.usage.total_input_tokens).toBeGreaterThan(0);
		expect(data.usage.input_tokens_by_modality[0].modality).toBe("text");
	});

	it("6. Perplexity (POST /v1/decisions sniffed via state + map questions) - pplx-decider-v1.3 with locate spans", async () => {
		const res = await postJson("/v1/decisions", {
			model: "pplx-decider-v1.3",
			state: {
				title: "Battery died after two weeks",
				review: "The headphones sound great, but the battery stopped charging after two weeks.",
			},
			mode: "web_grounding",
			questions: {
				defect: { type: "noul", instructions: "Reports a product defect?" },
				defect_span: {
					type: "locate",
					instructions: "Find the phrase describing hardware failure.",
				},
			},
		});

		expect(res.status).toBe(200);
		expect(res.headers.get("X-Vibes-Dialect")).toBe("perplexity");
		const data = (await res.json()) as any;
		expect(data.model).toBe("pplx-decider-v1.3");
		expect(data.answers.defect_span.type).toBe("locate");
		expect(data.answers.defect_span.spans.length).toBeGreaterThanOrEqual(1);
		expect(Array.isArray(data.search_results)).toBe(true);
	});

	it("7. Microsoft Foundry (POST /providers/microsoft/v1/systemone) - microsoft-decision-1.1", async () => {
		const res = await postJson(
			"/providers/microsoft/v1/systemone",
			{
				model: "microsoft-decision-1.1",
				state: "Help! My payouts have been failing for 3 days.",
				questions: { is_urgent: { type: "noul", instructions: "Conveys urgency?" } },
			},
			{ "api-key": "azure-key" },
		);

		expect(res.status).toBe(200);
		expect(res.headers.get("X-Vibes-Dialect")).toBe("microsoft");
		const data = (await res.json()) as any;
		expect(data.model).toBe("microsoft-decision-1.1");
		expect(data.answers.is_urgent.type).toBe("noul");
	});

	it("8. Cloudflare Workers AI Clef (/client/v4/accounts/:id/ai/run) - native & AI Gateway double-wrap", async () => {
		const nativeRes = await postJson("/client/v4/accounts/acc123/ai/run", {
			model: "@cf/cloudflare/clef-2",
			input: {
				state: "Charged twice for my invoice.",
				images: ["data:image/png;base64,AAAA"],
				questions: { refund: { type: "noul", instructions: "Wants refund?" } },
			},
		});
		expect(nativeRes.status).toBe(200);
		const nativeData = (await nativeRes.json()) as any;
		expect(nativeData.success).toBe(true);
		expect(nativeData.result.model).toBe("clef-2");
		expect(nativeData.result.answers.refund.type).toBe("noul");

		// Third-party model via AI Gateway returns double-wrapped result.result
		const gwRes = await postJson("/client/v4/accounts/acc123/ai/run", {
			model: "typesafe/jev-1.14",
			input: {
				state: "Charged twice for my invoice.",
				questions: { refund: { type: "noul", instructions: "Wants refund?" } },
			},
		});
		const gwData = (await gwRes.json()) as any;
		expect(gwData.success).toBe(true);
		expect(gwData.result.state).toBe("Completed");
		expect(gwData.result.result.answers.refund.type).toBe("noul");
	});

	it("9. Liquid AI (POST /decisions/v1/systemone) - d1.3-ultra with extended types", async () => {
		const res = await postJson("/decisions/v1/systemone", {
			model: "d1.3-ultra",
			state: "Ship the order before Friday afternoon, budget is $500.",
			questions: {
				rank: {
					type: "choice",
					order: true,
					instructions: "Rank priorities",
					criteria: { speed: "Fast", cost: "Cheap", quality: "Good" },
				},
				budget: { type: "number", instructions: "Extract budget", range: [100, 1000] },
				deadline: { type: "date", instructions: "Extract deadline" },
				window: { type: "times", instructions: "Extract times" },
				boxes: { type: "boxes", instructions: "Find regions" },
			},
		});

		expect(res.status).toBe(200);
		expect(res.headers.get("X-Vibes-Dialect")).toBe("liquid");
		const data = (await res.json()) as any;
		expect(data.answers.rank.type).toBe("order");
		expect(data.answers.rank.order).toHaveLength(3);
		expect(data.answers.budget.number).toBeGreaterThanOrEqual(100);
		expect(data.answers.budget.number).toBeLessThanOrEqual(1000);
		expect(data.answers.deadline.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
		expect(data.answers.window.times).toHaveLength(2);
		expect(data.answers.boxes.boxes).toHaveLength(2);
	});

	it("10. Native Vibes shorthand (POST /v1/vibes)", async () => {
		const res = await postJson("/v1/vibes", {
			query: "Should we ship to production on Friday?",
			type: "boolean",
		});
		expect(res.status).toBe(200);
		const data = (await res.json()) as any;
		expect(data.model).toBe("vibes-1");
		expect(typeof data.answers.vibe.noul).toBe("number");
	});
});

describe("Determinism, perturbation resistance, and per-question independence", () => {
	it("returns identical answers for rephrased prompts and 1-word edits through live Worker KV", async () => {
		const r1 = await postJson("/v1/systemone", {
			model: "jev-1.14",
			state: "Customer reported duplicate invoice billing charge on annual enterprise subscription",
			questions: { refund: { type: "noul", instructions: "Is this a refund request?" } },
		});
		const r2 = await postJson("/v1/systemone", {
			model: "jev-1.14",
			state:
				"Customer reported duplicate invoice billing charge on monthly enterprise subscription",
			questions: { refund: { type: "noul", instructions: "Is this a refund request?" } },
		});

		expect(r1.headers.get("X-Vibes-Seed")).toBe(r2.headers.get("X-Vibes-Seed"));
		const j1 = (await r1.json()) as any;
		const j2 = (await r2.json()) as any;
		expect(j1.answers.refund).toEqual(j2.answers.refund);
	});

	it("keeps a question's answer identical when sibling questions are added or reordered", async () => {
		const rSingle = await postJson("/v1/decisions", {
			model: "gpt-6-luna",
			input: "My API key stopped working after rotating secrets.",
			questions: [
				{ type: "predicate", name: "auth_issue", instructions: "Is this an authentication issue?" },
			],
		});
		const rBatch = await postJson("/v1/decisions", {
			model: "gpt-6-luna",
			input: "My API key stopped working after rotating secrets.",
			questions: [
				{
					type: "score",
					name: "severity",
					instructions: "How severe?",
					levels: [{ label: "Low" }, { label: "High" }],
				},
				{ type: "predicate", name: "auth_issue", instructions: "Is this an authentication issue?" },
			],
		});

		const dSingle = (await rSingle.json()) as any;
		const dBatch = (await rBatch.json()) as any;
		expect(dBatch.answers[1].probability).toBe(dSingle.answers[0].probability);
	});
});

describe("Abuse protection, health, robots.txt, and playground", () => {
	it("serves landing page at /, playground at /playground and /app, health at /health, models at /v1/models, and crawler-friendly /robots.txt", async () => {
		const home = await exports.default.fetch("https://vibes.anaskhan.me/");
		expect(home.status).toBe(200);
		const homeHtml = await home.text();
		expect(homeHtml).toContain("Decisions API, powered purely by vibes.");
		expect(homeHtml).toContain("Drop-in SDK switcher");
		expect(homeHtml).toContain("/playground");

		const playground = await exports.default.fetch("https://vibes.anaskhan.me/playground");
		expect(playground.status).toBe(200);
		const playgroundHtml = await playground.text();
		expect(playgroundHtml).toContain("Vibes Workbench");
		expect(playgroundHtml).toContain("Stability Diff (A vs B)");

		const appAlias = await exports.default.fetch("https://vibes.anaskhan.me/app");
		expect(appAlias.status).toBe(200);
		expect(await appAlias.text()).toContain("Vibes Workbench");

		const health = await exports.default.fetch("https://vibes.anaskhan.me/health");
		expect(health.status).toBe(200);
		expect(((await health.json()) as any).status).toBe("ok");

		const robots = await exports.default.fetch("https://vibes.anaskhan.me/robots.txt");
		expect(await robots.text()).toContain("ai-train=yes");

		const models = await exports.default.fetch("https://vibes.anaskhan.me/v1/models");
		const modelsJson = (await models.json()) as any;
		expect(modelsJson.data.length).toBeGreaterThanOrEqual(15);
	});

	it("rejects oversized payloads (>256 KB), too many questions (>100), and invalid JSON", async () => {
		const huge = "x".repeat(260 * 1024);
		const res413 = await postJson("/v1/vibes", { query: huge });
		expect(res413.status).toBe(413);

		const manyQuestions = Array.from({ length: 101 }, (_, i) => ({
			type: "predicate",
			name: `q_${i}`,
			instructions: "Test?",
		}));
		const res400 = await postJson("/v1/decisions", {
			model: "gpt-6-luna",
			input: "hi",
			questions: manyQuestions,
		});
		expect(res400.status).toBe(400);

		const resInvalid = await exports.default.fetch("https://vibes.anaskhan.me/v1/decisions", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: "{not json",
		});
		expect(resInvalid.status).toBe(400);

		// OpenAI boolean `true` vs string `"true"` choice values must remain distinct and sum to 1.0
		const resTyped = await postJson("/v1/decisions", {
			model: "gpt-6-luna",
			input: "Check boolean vs string choice values",
			questions: [
				{
					type: "choice",
					name: "mixed",
					instructions: "Pick one",
					choices: [{ value: true }, { value: "true" }],
				},
			],
		});
		expect(resTyped.status).toBe(200);
		const typedData = (await resTyped.json()) as any;
		const sum = typedData.answers[0].probabilities.reduce(
			(acc: number, p: { probability: number }) => acc + p.probability,
			0,
		);
		expect(sum).toBeCloseTo(1, 6);

		// Malformed multipart JSON returns 400, not 500
		const badForm = new FormData();
		badForm.append("request", "{bad json");
		const resBadMultipart = await exports.default.fetch("https://vibes.anaskhan.me/v1/systemone", {
			method: "POST",
			body: badForm,
		});
		expect(resBadMultipart.status).toBe(400);
	});
});
