import { describe, expect, it } from "vite-plus/test";
import {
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
} from "../src/core/prng.ts";

describe("Deterministic Vibe PRNG & Distributions", () => {
	const seed = "a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90";

	it("produces deterministic calibrated noul probabilities", () => {
		const a = vibeNoul(seed);
		const b = vibeNoul(seed);
		expect(a).toEqual(b);
		expect(a.probability).toBeGreaterThan(0);
		expect(a.probability).toBeLessThan(1);
		expect(a.confidence).toBeCloseTo(Math.max(a.probability, 1 - a.probability), 5);
	});

	it("produces choice probabilities that sum to exactly 1.0", () => {
		const options = ["billing", "sales", "technical", "security"];
		const res = vibeChoice(seed, options);
		expect(options).toContain(res.choice);
		const sum = Object.values(res.probabilities).reduce((a, b) => a + b, 0);
		expect(sum).toBeCloseTo(1, 6);
		expect(res.confidence).toBe(res.probabilities[res.choice]);
	});

	it("produces multi_choice with consistent thresholded choices", () => {
		const options = ["vintage", "damaged", "rare"];
		const res = vibeMultiChoice(seed, options);
		for (const opt of options) {
			const p = res.probabilities[opt]!;
			if (p >= 0.5) expect(res.choices).toContain(opt);
			else expect(res.choices).not.toContain(opt);
		}
	});

	it("produces ordinal score distributions summing to 1.0", () => {
		const res = vibeScore(seed, 5);
		const sum = Object.values(res.probabilities).reduce((a, b) => a + b, 0);
		expect(sum).toBeCloseTo(1, 6);
		expect(res.score).toBeGreaterThanOrEqual(0);
		expect(res.score).toBeLessThanOrEqual(4);
	});

	it("produces real word-aligned substring spans for locate", () => {
		const text = "The headphones sound great, but the battery stopped charging after two weeks.";
		const spans = vibeLocate(seed, text);
		expect(spans.length).toBeGreaterThanOrEqual(1);
		for (const span of spans) {
			expect(text.slice(span.start, span.end)).toBe(span.text);
			expect(span.score).toBeGreaterThan(0);
			expect(span.score).toBeLessThanOrEqual(1);
		}
	});

	it("produces valid normalized bounding boxes and extended extraction types", () => {
		const { box, confidence } = vibeBox(seed);
		expect(box.left).toBeGreaterThanOrEqual(0);
		expect(box.right).toBeLessThanOrEqual(1);
		expect(box.left).toBeLessThan(box.right);
		expect(box.top).toBeLessThan(box.bottom);
		expect(confidence).toBeGreaterThan(0);

		const ord = vibeOrder(seed, ["a", "b", "c", "d"]);
		expect([...ord.order].sort()).toEqual(["a", "b", "c", "d"]);

		const num = vibeNumber(seed, [10, 20]);
		expect(num.number).toBeGreaterThanOrEqual(10);
		expect(num.number).toBeLessThanOrEqual(20);

		expect(vibeDate(seed).date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
		expect(vibeTime(seed).time).toMatch(/^\d{2}:\d{2}:\d{2}$/);
	});
});
