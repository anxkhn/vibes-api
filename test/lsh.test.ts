import { describe, expect, it } from "vite-plus/test";
import {
	computeMinHash,
	jaccardSimilarity,
	resolveVibeSeed,
	type KVLike,
} from "../src/core/lsh.ts";

class MemoryKV implements KVLike {
	store = new Map<string, string>();
	async get(key: string, type: "text" | "json"): Promise<any> {
		const val = this.store.get(key);
		if (val === undefined) return null;
		return type === "json" ? JSON.parse(val) : val;
	}
	async put(key: string, value: string): Promise<void> {
		this.store.set(key, value);
	}
}

describe("MinHash LSH seed resolution", () => {
	it("returns exact KV hit on identical canonical query", async () => {
		const kv = new MemoryKV();
		const first = await resolveVibeSeed(
			"The database connection timed out in production",
			"noul:outage",
			kv,
		);
		expect(first.tier).toBe("new");

		const second = await resolveVibeSeed(
			"database connection timed out in production!",
			"noul:outage",
			kv,
		);
		expect(second.tier).toBe("exact");
		expect(second.seed).toBe(first.seed);
	});

	it("matches 1-word content edits to the exact same centroid seed via 16-band LSH", async () => {
		const kv = new MemoryKV();
		const q1 =
			"Customer reported duplicate invoice billing charge on annual enterprise subscription";
		const q2 =
			"Customer reported duplicate invoice billing charge on monthly enterprise subscription";

		const r1 = await resolveVibeSeed(q1, "noul:refund", kv);
		const r2 = await resolveVibeSeed(q2, "noul:refund", kv);

		expect(r1.tier).toBe("new");
		expect(r2.tier).toBe("lsh");
		expect(r2.seed).toBe(r1.seed);
		expect(r2.jaccard).toBeGreaterThanOrEqual(0.55);

		// Subsequent call with q2 should hit fast O(1) exact cache
		const r2Again = await resolveVibeSeed(q2, "noul:refund", kv);
		expect(r2Again.tier).toBe("exact");
		expect(r2Again.seed).toBe(r1.seed);
	});

	it("tolerates minor typos via character 3-gram features", async () => {
		const kv = new MemoryKV();
		const r1 = await resolveVibeSeed(
			"Headphones battery stopped charging after two weeks",
			"noul:defect",
			kv,
		);
		const r2 = await resolveVibeSeed(
			"Headphons battry stopped charging after two weeks",
			"noul:defect",
			kv,
		);

		expect(r2.tier).toBe("lsh");
		expect(r2.seed).toBe(r1.seed);
	});

	it("enforces strict negation polarity guard so opposite prompts never merge", async () => {
		const kv = new MemoryKV();
		const r1 = await resolveVibeSeed(
			"This production database billing outage is urgent",
			"noul:urgent",
			kv,
		);
		const r2 = await resolveVibeSeed(
			"This production database billing outage is not urgent",
			"noul:urgent",
			kv,
		);

		expect(r2.tier).toBe("new");
		expect(r2.seed).not.toBe(r1.seed);
	});

	it("keeps unrelated prompts distinct with zero false collisions", async () => {
		const kv = new MemoryKV();
		const r1 = await resolveVibeSeed(
			"Vintage red bicycle with scratched aluminum frame",
			"noul:check",
			kv,
		);
		const r2 = await resolveVibeSeed(
			"Kubernetes ingress controller TLS certificate expired",
			"noul:check",
			kv,
		);

		expect(r2.tier).toBe("new");
		expect(r2.seed).not.toBe(r1.seed);
	});

	it("falls back cleanly to stateless determinism when KV is omitted", async () => {
		const a = await resolveVibeSeed("Please refund my duplicate invoice", "noul:refund");
		const b = await resolveVibeSeed("reimburse double billing", "noul:refund");
		expect(a.tier).toBe("stateless");
		expect(b.tier).toBe("stateless");
		expect(a.seed).toBe(b.seed);
	});

	it("computes deterministic MinHash signatures and accurate Jaccard", () => {
		const sig1 = computeMinHash(["alpha", "beta", "gamma"]);
		const sig2 = computeMinHash(["alpha", "beta", "gamma"]);
		expect(Array.from(sig1)).toEqual(Array.from(sig2));
		expect(jaccardSimilarity(["a", "b", "c"], ["b", "c", "d"])).toBeCloseTo(0.5, 5);
	});
});
