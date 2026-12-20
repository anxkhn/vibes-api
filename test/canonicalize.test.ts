import { describe, expect, it } from "vite-plus/test";
import { canonicalizeText, extractStateContent, stemWord } from "../src/core/canonicalize.ts";

describe("canonicalizeText", () => {
	it("normalizes casing, punctuation, diacritics, and whitespace", () => {
		const a = canonicalizeText("Café Invoice: URGENT!!!");
		const b = canonicalizeText("cafe invoice urgent");
		expect(a.canonical).toBe(b.canonical);
	});

	it("expands contractions and preserves negation polarity", () => {
		const a = canonicalizeText("I don't want a refund");
		const b = canonicalizeText("I do not want a refund");
		expect(a.canonical).toBe(b.canonical);
		expect(a.negationSignature).toBe("not");

		const positive = canonicalizeText("I want a refund");
		expect(positive.negationSignature).toBe("");
		expect(positive.canonical).not.toBe(a.canonical);
	});

	it("strips conversational filler words and folds synonyms + inflections", () => {
		const a = canonicalizeText("Please refund my duplicate invoice charge immediately!");
		const b = canonicalizeText("Can you reimburse the double billing payment asap?");
		expect(a.canonical).toBe(b.canonical);
	});

	it("is invariant to word order", () => {
		const a = canonicalizeText("fast async python database server");
		const b = canonicalizeText("server database python async quick");
		expect(a.canonical).toBe(b.canonical);
	});

	it("normalizes currencies, percentages, and magnitude suffixes", () => {
		const a = canonicalizeText("Charged $10k with 50% fee");
		const b = canonicalizeText("Charged 10,000 usd with 50 percent cost");
		expect(a.canonical).toBe(b.canonical);
	});

	it("stems regular and irregular forms conservatively", () => {
		expect(stemWord("running")).toBe("run");
		expect(stemWord("broken")).toBe("break");
		expect(stemWord("invoices")).toBe("invoice");
		expect(stemWord("not")).toBe("not");
	});

	it("preserves non-Latin Unicode scripts so CJK/Arabic prompts stay distinct", () => {
		const zh = canonicalizeText("请帮我退款重复扣款");
		const ar = canonicalizeText("أريد استرداد المبلغ المكرر");
		expect(zh.canonical.length).toBeGreaterThan(0);
		expect(ar.canonical.length).toBeGreaterThan(0);
		expect(zh.canonical).not.toBe(ar.canonical);
	});
});

describe("extractStateContent", () => {
	it("does not misclassify long plain English text as an image", () => {
		const longText = "This is a long plain English paragraph about billing invoices ".repeat(10);
		const res = extractStateContent(longText);
		expect(res.rawText).toBe(longText);
		expect(res.modalities.image).toBeUndefined();
		expect(res.modalities.text).toBeGreaterThan(50);
	});
	it("canonicalizes JSON objects regardless of key order", () => {
		const a = extractStateContent({ plan: "pro", ticket: "Double charge" });
		const b = extractStateContent({ ticket: "Double charge", plan: "pro" });
		expect(a.canonicalSource).toBe(b.canonicalSource);
		expect(a.rawText).toContain("Double charge");
	});

	it("fingerprints multimodal base64 images deterministically", () => {
		const fakePng =
			"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
		const a = extractStateContent([
			{ type: "text", text: "Check this photo" },
			{ type: "image_url", image_url: { url: fakePng } },
		]);
		const b = extractStateContent([
			{ type: "text", text: "Check this photo" },
			{ type: "image", data: fakePng },
		]);
		expect(a.canonicalSource).toBe(b.canonicalSource);
		expect(a.modalities.image).toBeGreaterThan(0);
	});
});
