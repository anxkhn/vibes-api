import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "vibes-api",
		compatibilityDate: "2026-12-07",
		domains: ["vibes.anaskhan.me"],
		entrypoint,
		env: {
			VIBES_KV: bindings.kv(),
			VIBES_RATE_LIMIT: bindings.rateLimit({
				namespace: "1001",
				simple: {
					limit: 120,
					period: 60,
				},
			}),
			// All clients together. One new prompt needs up to 9 KV writes, and those cost money.
			VIBES_WRITE_LIMIT: bindings.rateLimit({
				namespace: "1002",
				simple: {
					limit: 60,
					period: 60,
				},
			}),
		},
	},
});
