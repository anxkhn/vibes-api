import { describe, expect, it } from "vite-plus/test";
import { canonicalizeText } from "../src/core/canonicalize.ts";
import { vibeChoice } from "../src/core/prng.ts";
import app from "../src/index.ts";

describe("Security hardening", () => {
	it("prevents Object.prototype pollution when prompts contain JS property names", () => {
		const res = canonicalizeText("constructor toString valueOf __proto__ hasOwnProperty");
		expect(res.canonical).not.toContain("function");
		expect(res.canonical).not.toContain("[native code]");
		expect(res.tokens).toContain("constructor");
		expect(res.tokens).toContain("tostr");
	});

	it("returns 200 and ASCII-safe X-Vibes-Canonical header for non-Latin Unicode prompts", async () => {
		const req = new Request("https://vibes.anaskhan.me/v1/vibes", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ query: "これはテストです مرحبا नमस्ते" }),
		});
		const res = await app.fetch(req);
		expect(res.status).toBe(200);
		const canonHeader = res.headers.get("X-Vibes-Canonical");
		expect(canonHeader).toBeTruthy();
		expect(/^[\x20-\x7E]+$/.test(canonHeader!)).toBe(true);
	});

	it("sets strict security headers and CSP on HTML and API routes", async () => {
		const htmlRes = await app.fetch(new Request("https://vibes.anaskhan.me/"));
		expect(htmlRes.status).toBe(200);
		expect(htmlRes.headers.get("X-Content-Type-Options")).toBe("nosniff");
		expect(htmlRes.headers.get("X-Frame-Options")).toBe("DENY");
		expect(htmlRes.headers.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
		expect(htmlRes.headers.get("Strict-Transport-Security")).toContain("max-age=31536000");
		expect(htmlRes.headers.get("Content-Security-Policy")).toContain("frame-ancestors 'none'");
		expect(htmlRes.headers.get("Content-Security-Policy")).toContain("https://cdn.anaskhan.me");

		const apiRes = await app.fetch(new Request("https://vibes.anaskhan.me/health"));
		expect(apiRes.status).toBe(200);
		expect(apiRes.headers.get("Content-Security-Policy")).toBe(
			"default-src 'none'; frame-ancestors 'none'",
		);
	});

	it("rejects excessive choice options (>256) and score levels (>100)", async () => {
		const tooManyOptions = Array.from({ length: 260 }, (_, i) => `opt_${i}`);
		const res1 = await app.fetch(
			new Request("https://vibes.anaskhan.me/v1/decisions", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					model: "gpt-6-luna",
					input: "test",
					questions: [{ type: "choice", name: "c", instructions: "pick", choices: tooManyOptions }],
				}),
			}),
		);
		expect(res1.status).toBe(400);

		const tooManyLevels = Array.from({ length: 105 }, (_, i) => `lvl_${i}`);
		const res2 = await app.fetch(
			new Request("https://vibes.anaskhan.me/v1/decisions", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					model: "gpt-6-luna",
					input: "test",
					questions: [{ type: "score", name: "s", instructions: "rate", levels: tooManyLevels }],
				}),
			}),
		);
		expect(res2.status).toBe(400);
	});

	it("handles __proto__ as a choice option without prototype pollution", () => {
		const res = vibeChoice("deadbeef", ["__proto__", "constructor", "safe"]);
		expect(Object.getPrototypeOf(res.probabilities)).toBeNull();
		expect(typeof res.probabilities.__proto__).toBe("number");
		expect(({} as Record<string, unknown>).polluted).toBeUndefined();
	});
});
