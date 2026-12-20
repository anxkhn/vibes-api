import { renderPage } from "./styles.ts";

const PLAY_SVG = `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
	<path d="M4.5 3.2L12.5 8l-8 4.8V3.2z" fill="currentColor"/>
</svg>`;

const COPY_SVG = `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
	<rect x="5" y="5" width="9" height="9" rx="1.5" stroke="currentColor" stroke-width="1.4"/>
	<path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5" stroke="currentColor" stroke-width="1.4"/>
</svg>`;

const PLAYGROUND_BODY = `
<div class="workbench-header">
	<div>
		<h1 class="workbench-title">Vibes Workbench</h1>
		<p class="workbench-subtitle">Send live requests to every Decisions API dialect, compare perturbation stability, and inspect KV LSH telemetry headers.</p>
	</div>
	<div class="mode-switch" role="group" aria-label="Workbench mode">
		<button type="button" class="mode-btn" id="mode-diff" aria-pressed="true">Stability Diff (A vs B)</button>
		<button type="button" class="mode-btn" id="mode-single" aria-pressed="false">Single Request</button>
	</div>
</div>

<div class="presets-bar" aria-label="Preset scenarios">
	<span class="presets-label">Presets</span>
	<button type="button" class="preset-pill active" data-preset="synonym">Synonym &amp; Filler Swap</button>
	<button type="button" class="preset-pill" data-preset="lsh">1-Word Edit (LSH)</button>
	<button type="button" class="preset-pill" data-preset="typo">Typo Resilience</button>
	<button type="button" class="preset-pill" data-preset="negation">Negation Guard (Must Not Match)</button>
	<button type="button" class="preset-pill" data-preset="locate">Perplexity Locate Spans</button>
	<button type="button" class="preset-pill" data-preset="liquid">Liquid Ultra Extraction</button>
</div>

<div class="workbench-body">
	<section class="builder-card" aria-label="Request builder">
		<div class="config-grid">
			<div class="field">
				<label class="field-label" for="dialect-select">
					<span>Provider dialect</span>
					<span class="field-hint" id="endpoint-hint">/v1/decisions</span>
				</label>
				<select class="select" id="dialect-select">
					<option value="openai">OpenAI (gpt-6-luna)</option>
					<option value="gemini">Google Gemini (gemini-decision-2)</option>
					<option value="typesafe">TypeSafe Jev (jev-1.16)</option>
					<option value="perplexity">Perplexity (pplx-decider-v1.3)</option>
					<option value="openrouter">OpenRouter (typesafe/jev-1.14)</option>
					<option value="microsoft">Microsoft Foundry (microsoft-decision-1.1)</option>
					<option value="cloudflare">Cloudflare Clef (@cf/cloudflare/clef-2)</option>
					<option value="liquid">Liquid AI (d1.3-ultra)</option>
					<option value="vercel">Vercel AI Gateway (openai/gpt-6-luna-decisions)</option>
					<option value="vibes">Native Vibes (vibes-1)</option>
				</select>
			</div>

			<div class="field">
				<label class="field-label" for="qtype-select">
					<span>Question type</span>
				</label>
				<select class="select" id="qtype-select">
					<option value="noul">noul / predicate (boolean probability)</option>
					<option value="choice">choice (single select)</option>
					<option value="multi_choice">multi_choice (multi select)</option>
					<option value="score">score (ordinal levels)</option>
					<option value="locate">locate (character spans)</option>
					<option value="box">box (2D bounding box)</option>
				</select>
			</div>

			<div class="field field-span-2">
				<label class="field-label" for="instructions-input">
					<span>Question instructions</span>
				</label>
				<input type="text" class="input" id="instructions-input" value="Is the user asking for a refund?" />
			</div>
		</div>

		<div class="field" id="options-field" style="display:none;">
			<label class="field-label" for="options-input">
				<span id="options-label">Choice options</span>
				<span class="field-hint">comma-separated</span>
			</label>
			<input type="text" class="input" id="options-input" value="billing, technical, account" />
		</div>

		<div class="prompts-grid" id="prompts-grid">
			<div class="field">
				<label class="field-label" for="prompt-a">
					<span id="prompt-a-label">Prompt A (baseline)</span>
				</label>
				<textarea class="textarea" id="prompt-a">Please refund my duplicate invoice charge immediately!</textarea>
			</div>

			<div class="field" id="prompt-b-wrap">
				<label class="field-label" for="prompt-b">
					<span>Prompt B (perturbed variant)</span>
				</label>
				<textarea class="textarea" id="prompt-b">Can you reimburse the double billing payment asap?</textarea>
			</div>
		</div>

		<div class="action-bar">
			<div class="action-left">
				<button type="button" class="btn btn-primary" id="run-btn">
					${PLAY_SVG}
					<span id="run-btn-label">Run stability diff</span>
				</button>
				<span class="kbd-hint">Cmd/Ctrl + Enter</span>
			</div>
			<div class="action-right">
				<button type="button" class="btn btn-ghost" id="copy-curl-btn">
					${COPY_SVG}
					<span id="copy-curl-label">Copy as cURL</span>
				</button>
				<button type="button" class="btn btn-ghost" id="copy-fetch-btn">
					${COPY_SVG}
					<span id="copy-fetch-label">Copy as JS fetch</span>
				</button>
			</div>
		</div>
	</section>

	<section class="results-stack" id="results-section" aria-live="polite">
		<div class="verdict-banner single" id="verdict-banner">
			<div class="verdict-main">
				<span class="verdict-icon" id="verdict-icon" aria-hidden="true"></span>
				<div>
					<h2 class="verdict-title" id="verdict-title">Ready to calibrate</h2>
					<p class="verdict-sub" id="verdict-sub">Click Run stability diff or pick any preset above to send live requests to this Worker.</p>
				</div>
			</div>
			<div class="verdict-seeds" id="verdict-seeds"></div>
		</div>

		<div class="telemetry-panel" id="telemetry-panel" style="display:none;">
			<div class="telemetry-head">
				<span>Pipeline telemetry headers</span>
				<span class="mono" style="font-weight:400; color:var(--ink-muted);">X-Vibes-* diagnostic response headers</span>
			</div>
			<div class="telemetry-rows" id="telemetry-rows"></div>
		</div>

		<div class="outputs-grid" id="outputs-grid" style="display:none;"></div>
	</section>
</div>
`;

const PLAYGROUND_SCRIPT = `
(() => {
	const DIALECTS = {
		openai: {
			label: "OpenAI",
			endpoint: "/v1/decisions",
			model: "gpt-6-luna",
			format: "array",
			headers: { Authorization: "Bearer vibes-demo" },
		},
		gemini: {
			label: "Google Gemini",
			endpoint: "/v1beta/decisions",
			model: "gemini-decision-2",
			format: "gemini",
			headers: { "x-goog-api-key": "vibes-demo" },
		},
		typesafe: {
			label: "TypeSafe Jev",
			endpoint: "/v1/systemone",
			model: "jev-1.16",
			format: "map",
			headers: { Authorization: "Bearer vibes-demo" },
		},
		perplexity: {
			label: "Perplexity",
			endpoint: "/v1/decisions",
			model: "pplx-decider-v1.3",
			format: "map",
			headers: { Authorization: "Bearer vibes-demo" },
		},
		openrouter: {
			label: "OpenRouter",
			endpoint: "/api/v1/decisions",
			model: "typesafe/jev-1.14",
			format: "map",
			headers: { Authorization: "Bearer vibes-demo" },
		},
		microsoft: {
			label: "Microsoft Foundry",
			endpoint: "/providers/microsoft/v1/systemone",
			model: "microsoft-decision-1.1",
			format: "map",
			headers: { "api-key": "vibes-demo" },
		},
		cloudflare: {
			label: "Cloudflare Clef",
			endpoint: "/client/v4/accounts/demo/ai/run",
			model: "@cf/cloudflare/clef-2",
			format: "cloudflare",
			headers: { Authorization: "Bearer vibes-demo" },
		},
		liquid: {
			label: "Liquid AI",
			endpoint: "/decisions/v1/systemone",
			model: "d1.3-ultra",
			format: "map",
			headers: { Authorization: "Bearer vibes-demo" },
		},
		vercel: {
			label: "Vercel AI Gateway",
			endpoint: "/v1/decisions",
			model: "openai/gpt-6-luna-decisions",
			format: "array",
			headers: { Authorization: "Bearer vibes-demo", "x-vercel-gateway": "1" },
		},
		vibes: {
			label: "Native Vibes",
			endpoint: "/v1/vibes",
			model: "vibes-1",
			format: "map",
			headers: {},
		},
	};

	const PRESETS = {
		synonym: {
			mode: "diff",
			dialect: "openai",
			qtype: "noul",
			instructions: "Is the user asking for a refund?",
			options: "billing, technical, account",
			promptA: "Please refund my duplicate invoice charge immediately!",
			promptB: "Can you reimburse the double billing payment asap?",
		},
		lsh: {
			mode: "diff",
			dialect: "typesafe",
			qtype: "choice",
			instructions: "Which team should handle this support ticket?",
			options: "billing, technical, security, account",
			promptA: "Customer reported an unexpected timeout error on the checkout payment webhook in production.",
			promptB: "Customer reported an unexpected timeout failure on the checkout payment webhook in production.",
		},
		typo: {
			mode: "diff",
			dialect: "gemini",
			qtype: "score",
			instructions: "Rate the urgency of this incident report.",
			options: "Low, Medium, High, Critical",
			promptA: "Database replica failover caused elevated latency across European edge regions.",
			promptB: "Databse replcia failovr caused elevted latency across Europen edge regons.",
		},
		negation: {
			mode: "diff",
			dialect: "openai",
			qtype: "noul",
			instructions: "Is the customer requesting a refund?",
			options: "billing, technical, account",
			promptA: "I want a full refund for my annual subscription renewal.",
			promptB: "I do not want a refund for my annual subscription renewal.",
		},
		locate: {
			mode: "single",
			dialect: "perplexity",
			qtype: "locate",
			instructions: "Locate the exact span describing the hardware defect.",
			options: "positive, mixed, negative",
			promptA: "The headphones sound great and pair quickly, but the battery stopped charging after two weeks of daily use.",
			promptB: "",
		},
		liquid: {
			mode: "single",
			dialect: "liquid",
			qtype: "box",
			instructions: "Locate the signature block bounding box in the freight receipt.",
			options: "signed, unsigned",
			promptA: "Scanned freight manifest #48219: consignee verified 14 pallets at dock 3 with handwritten signature at bottom right.",
			promptB: "",
		},
	};

	const state = {
		mode: "diff",
		preset: "synonym",
		running: false,
	};

	const modeDiffBtn = document.getElementById("mode-diff");
	const modeSingleBtn = document.getElementById("mode-single");
	const dialectSelect = document.getElementById("dialect-select");
	const endpointHint = document.getElementById("endpoint-hint");
	const qtypeSelect = document.getElementById("qtype-select");
	const instructionsInput = document.getElementById("instructions-input");
	const optionsField = document.getElementById("options-field");
	const optionsLabel = document.getElementById("options-label");
	const optionsInput = document.getElementById("options-input");
	const promptsGrid = document.getElementById("prompts-grid");
	const promptALabel = document.getElementById("prompt-a-label");
	const promptAInput = document.getElementById("prompt-a");
	const promptBWrap = document.getElementById("prompt-b-wrap");
	const promptBInput = document.getElementById("prompt-b");
	const runBtn = document.getElementById("run-btn");
	const runBtnLabel = document.getElementById("run-btn-label");
	const copyCurlBtn = document.getElementById("copy-curl-btn");
	const copyCurlLabel = document.getElementById("copy-curl-label");
	const copyFetchBtn = document.getElementById("copy-fetch-btn");
	const copyFetchLabel = document.getElementById("copy-fetch-label");
	const verdictBanner = document.getElementById("verdict-banner");
	const verdictIcon = document.getElementById("verdict-icon");
	const verdictTitle = document.getElementById("verdict-title");
	const verdictSub = document.getElementById("verdict-sub");
	const verdictSeeds = document.getElementById("verdict-seeds");
	const telemetryPanel = document.getElementById("telemetry-panel");
	const telemetryRows = document.getElementById("telemetry-rows");
	const outputsGrid = document.getElementById("outputs-grid");
	const presetPills = document.querySelectorAll(".preset-pill");

	const ICONS = {
		check: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3.2 8.4l3 3 6.6-6.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
		split: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
		pulse: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 8h2.2l1.8-4.5L8.2 12.5 10.4 6 11.8 8H14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
	};

	function escapeHtml(str) {
		return String(str)
			.replace(/&/g, "&amp;")
			.replace(/</g, "&lt;")
			.replace(/>/g, "&gt;")
			.replace(/"/g, "&quot;");
	}

	function parseList(raw, fallback) {
		const items = raw
			.split(",")
			.map((s) => s.trim())
			.filter(Boolean);
		return items.length >= 2 ? items : fallback;
	}

	function setMode(mode) {
		state.mode = mode;
		const isDiff = mode === "diff";
		modeDiffBtn.setAttribute("aria-pressed", isDiff ? "true" : "false");
		modeSingleBtn.setAttribute("aria-pressed", isDiff ? "false" : "true");
		promptBWrap.style.display = isDiff ? "flex" : "none";
		promptsGrid.classList.toggle("single-mode", !isDiff);
		promptALabel.textContent = isDiff ? "Prompt A (baseline)" : "Prompt input";
		runBtnLabel.textContent = isDiff ? "Run stability diff" : "Run decision";
	}

	function syncControls() {
		const dialect = DIALECTS[dialectSelect.value] || DIALECTS.openai;
		endpointHint.textContent = dialect.endpoint;

		const qt = qtypeSelect.value;
		if (qt === "choice" || qt === "multi_choice") {
			optionsField.style.display = "flex";
			optionsLabel.textContent = qt === "multi_choice" ? "Multi-choice options" : "Choice options";
		} else if (qt === "score") {
			optionsField.style.display = "flex";
			optionsLabel.textContent = "Ordinal score levels";
		} else {
			optionsField.style.display = "none";
		}
	}

	function buildPayload(promptText) {
		const d = DIALECTS[dialectSelect.value] || DIALECTS.openai;
		const qt = qtypeSelect.value;
		const instructions = instructionsInput.value.trim() || "Evaluate this input";
		const list = parseList(
			optionsInput.value,
			qt === "score" ? ["Low", "Medium", "High"] : ["billing", "technical"],
		);

		if (d.format === "array") {
			const q = {
				type: qt === "noul" ? "predicate" : qt,
				name: "decision",
				instructions,
			};
			if (qt === "choice" || qt === "multi_choice") {
				q.choices = list.map((v) => ({ value: v }));
			} else if (qt === "score") {
				q.levels = list.map((label) => ({ label }));
			}
			return {
				model: d.model,
				input: promptText,
				questions: [q],
			};
		}

		const qMapSpec = {
			type: qt,
			instructions,
		};
		if (qt === "choice" || qt === "multi_choice") {
			const criteria = {};
			for (const opt of list) criteria[opt] = opt;
			qMapSpec.criteria = criteria;
		} else if (qt === "score") {
			qMapSpec.criteria = list;
		}

		if (d.format === "gemini") {
			return {
				model: d.model,
				input: [{ type: "text", text: promptText }],
				questions: { decision: qMapSpec },
			};
		}

		if (d.format === "cloudflare") {
			return {
				model: d.model,
				input: {
					state: promptText,
					questions: { decision: qMapSpec },
				},
			};
		}

		return {
			model: d.model,
			state: promptText,
			questions: { decision: qMapSpec },
		};
	}

	function buildCurlSnippet() {
		const d = DIALECTS[dialectSelect.value] || DIALECTS.openai;
		const origin = window.location.origin;
		const payload = buildPayload(promptAInput.value);
		const headerLines = ['  -H "Content-Type: application/json"'];
		for (const [k, v] of Object.entries(d.headers)) {
			headerLines.push('  -H "' + k + ': ' + v + '"');
		}
		const bodyJson = JSON.stringify(payload, null, 2).replace(/'/g, "'\\\\''");
		return (
			'curl -i -X POST "' +
			origin +
			d.endpoint +
			'" \\\\\\n' +
			headerLines.join(" \\\\\\n") +
			" \\\\\\n  -d '" +
			bodyJson +
			"'"
		);
	}

	function buildFetchSnippet() {
		const d = DIALECTS[dialectSelect.value] || DIALECTS.openai;
		const origin = window.location.origin;
		const payload = buildPayload(promptAInput.value);
		const headers = Object.assign({ "Content-Type": "application/json" }, d.headers);
		return (
			'const res = await fetch("' +
			origin +
			d.endpoint +
			'", {\\n' +
			'  method: "POST",\\n' +
			"  headers: " +
			JSON.stringify(headers, null, 2).replace(/\\n/g, "\\n  ") +
			",\\n" +
			"  body: JSON.stringify(" +
			JSON.stringify(payload, null, 2).replace(/\\n/g, "\\n  ") +
			"),\\n" +
			"});\\n" +
			"const data = await res.json();\\n" +
			'console.log(res.headers.get("X-Vibes-Match"), res.headers.get("X-Vibes-Seed"), data);'
		);
	}

	async function callApi(promptText) {
		const d = DIALECTS[dialectSelect.value] || DIALECTS.openai;
		const payload = buildPayload(promptText);
		const headers = Object.assign({ "Content-Type": "application/json" }, d.headers);
		const t0 = performance.now();
		const res = await fetch(d.endpoint, {
			method: "POST",
			headers,
			body: JSON.stringify(payload),
		});
		const elapsed = Math.max(1, Math.round(performance.now() - t0));
		const body = await res.json();
		return {
			ok: res.ok,
			status: res.status,
			elapsed,
			promptText,
			body,
			headers: {
				dialect: res.headers.get("X-Vibes-Dialect") || dialectSelect.value,
				match: res.headers.get("X-Vibes-Match") || "unknown",
				jaccard: res.headers.get("X-Vibes-Jaccard") || "0",
				seed: res.headers.get("X-Vibes-Seed") || "",
				canonical: res.headers.get("X-Vibes-Canonical") || "",
			},
		};
	}

	function extractPrimaryAnswer(body) {
		if (!body || typeof body !== "object") return null;
		if (Array.isArray(body.answers)) return body.answers[0] || null;
		if (body.answers && typeof body.answers === "object") {
			return body.answers.decision || Object.values(body.answers)[0] || null;
		}
		if (body.result && body.result.answers) {
			return body.result.answers.decision || Object.values(body.result.answers)[0] || null;
		}
		return null;
	}

	function renderAnswerVisual(ans, promptText) {
		if (!ans) {
			return '<div class="mono" style="font-size:12.5px; color:var(--ink-muted);">No structured answer returned.</div>';
		}

		// 1. Boolean noul / predicate
		if (ans.type === "noul" || ans.type === "predicate") {
			const p = typeof ans.probability === "number" ? ans.probability : Number(ans.noul || 0);
			const inv = Math.max(0, 1 - p);
			const trueWins = p >= 0.5;
			return renderBars([
				{ label: "True", prob: p, winner: trueWins, badge: trueWins ? "Likely" : "" },
				{ label: "False", prob: inv, winner: !trueWins, badge: !trueWins ? "Likely" : "" },
			]);
		}

		// 2. Choice / Multi-choice
		if (ans.type === "choice" || ans.type === "multi_choice") {
			const items = [];
			const selectedSet = new Set(
				Array.isArray(ans.choices)
					? ans.choices.map(String)
					: ans.choice !== undefined
						? [String(ans.choice)]
						: [],
			);

			if (Array.isArray(ans.probabilities)) {
				for (const item of ans.probabilities) {
					const label = String(item.value);
					const isWin = selectedSet.has(label);
					items.push({
						label,
						prob: Number(item.probability || 0),
						winner: isWin,
						badge: isWin ? (Array.isArray(ans.choices) ? "Selected" : "Winner") : "",
					});
				}
			} else if (ans.probabilities && typeof ans.probabilities === "object") {
				for (const [k, v] of Object.entries(ans.probabilities)) {
					const isWin = selectedSet.has(String(k));
					items.push({
						label: String(k),
						prob: Number(v || 0),
						winner: isWin,
						badge: isWin ? (Array.isArray(ans.choices) ? "Selected" : "Winner") : "",
					});
				}
			}
			items.sort((a, b) => b.prob - a.prob);
			return renderBars(items);
		}

		// 3. Score
		if (ans.type === "score") {
			const items = [];
			if (Array.isArray(ans.probabilities)) {
				for (const item of ans.probabilities) {
					const isWin = item.value === ans.score;
					items.push({
						label: item.value + ": " + (item.label || item.value),
						prob: Number(item.probability || 0),
						winner: isWin,
						badge: isWin ? "Score " + ans.score : "",
					});
				}
			} else if (ans.probabilities && typeof ans.probabilities === "object") {
				const legend = ans.legend || {};
				for (const [k, v] of Object.entries(ans.probabilities)) {
					const idx = Number(k);
					const isWin = idx === ans.score;
					const lbl = legend[k] ? k + ": " + legend[k] : k;
					items.push({
						label: lbl,
						prob: Number(v || 0),
						winner: isWin,
						badge: isWin ? "Score " + ans.score : "",
					});
				}
			}
			return renderBars(items);
		}

		// 4. Locate spans
		if (ans.type === "locate" || ans.type === "spans") {
			const spans = Array.isArray(ans.spans) ? ans.spans : [];
			if (spans.length === 0) {
				return '<div class="locate-box">No spans returned for this prompt.</div>';
			}
			const sorted = spans
				.slice()
				.sort((a, b) => (a.start || 0) - (b.start || 0));
			let html = "";
			let cursor = 0;
			for (const sp of sorted) {
				const start = Math.max(cursor, Math.min(promptText.length, Number(sp.start || 0)));
				const end = Math.max(start, Math.min(promptText.length, Number(sp.end || start)));
				if (start > cursor) {
					html += escapeHtml(promptText.slice(cursor, start));
				}
				html += '<mark class="locate-mark">' + escapeHtml(promptText.slice(start, end)) + "</mark>";
				cursor = end;
			}
			if (cursor < promptText.length) {
				html += escapeHtml(promptText.slice(cursor));
			}
			const metaHtml = sorted
				.map(
					(sp) =>
						"<span>[" +
						sp.start +
						".." +
						sp.end +
						"]" +
						(typeof sp.confidence === "number" ? " conf " + sp.confidence.toFixed(3) : "") +
						"</span>",
				)
				.join("");
			return '<div class="locate-box">' + html + '<div class="locate-meta">' + metaHtml + "</div></div>";
		}

		// 5. Bounding box
		if (ans.type === "box" && ans.box) {
			const b = ans.box;
			const top = Math.max(0, Math.min(1, Number(b.top || 0)));
			const left = Math.max(0, Math.min(1, Number(b.left || 0)));
			const bottom = Math.max(top, Math.min(1, Number(b.bottom || 1)));
			const right = Math.max(left, Math.min(1, Number(b.right || 1)));
			const width = Math.max(0.02, right - left);
			const height = Math.max(0.02, bottom - top);
			return (
				'<div class="bbox-stage">' +
				'<div class="bbox-canvas">' +
				'<div class="bbox-rect" style="top:' +
				(top * 100).toFixed(1) +
				"%; left:" +
				(left * 100).toFixed(1) +
				"%; width:" +
				(width * 100).toFixed(1) +
				"%; height:" +
				(height * 100).toFixed(1) +
				'%;"></div>' +
				"</div>" +
				'<div class="bbox-coords">' +
				"<div>top: <strong>" + top.toFixed(4) + "</strong></div>" +
				"<div>left: <strong>" + left.toFixed(4) + "</strong></div>" +
				"<div>bottom: <strong>" + bottom.toFixed(4) + "</strong></div>" +
				"<div>right: <strong>" + right.toFixed(4) + "</strong></div>" +
				"<div>confidence: <strong>" + Number(ans.confidence || 0).toFixed(4) + "</strong></div>" +
				"</div>" +
				"</div>"
			);
		}

		return '<div class="mono" style="font-size:12.5px; color:var(--ink-muted);">Structured response ready below.</div>';
	}

	function renderBars(items) {
		return items
			.map((it) => {
				const pct = Math.max(0, Math.min(1, it.prob));
				return (
					'<div class="prob-row">' +
					'<div class="prob-meta">' +
					'<span class="prob-label">' +
					escapeHtml(it.label) +
					(it.badge ? ' <span class="prob-winner">' + escapeHtml(it.badge) + "</span>" : "") +
					"</span>" +
					'<span class="prob-num">' +
					(pct * 100).toFixed(2) +
					"% (" +
					pct.toFixed(6) +
					")</span>" +
					"</div>" +
					'<div class="prob-track">' +
					'<div class="prob-fill' +
					(it.winner ? " winner" : "") +
					'" data-scale="' +
					pct.toFixed(6) +
					'"></div>' +
					"</div>" +
					"</div>"
				);
			})
			.join("");
	}

	function renderTelemetryRow(tag, h) {
		const tierClass =
			h.match === "exact"
				? "tier-exact"
				: h.match === "lsh"
					? "tier-lsh"
					: "tier-new";
		return (
			'<div class="telemetry-row">' +
			'<div class="telemetry-cell"><span class="telemetry-key">Request</span><span class="telemetry-val">' +
			escapeHtml(tag) +
			"</span></div>" +
			'<div class="telemetry-cell"><span class="telemetry-key">X-Vibes-Dialect</span><span class="telemetry-val">' +
			escapeHtml(h.dialect) +
			"</span></div>" +
			'<div class="telemetry-cell"><span class="telemetry-key">X-Vibes-Match</span><span class="tier-badge ' +
			tierClass +
			'">' +
			escapeHtml(h.match) +
			"</span></div>" +
			'<div class="telemetry-cell"><span class="telemetry-key">X-Vibes-Jaccard</span><span class="telemetry-val">' +
			escapeHtml(h.jaccard) +
			"</span></div>" +
			'<div class="telemetry-cell"><span class="telemetry-key">X-Vibes-Seed</span><span class="telemetry-val" title="' +
			escapeHtml(h.seed) +
			'">' +
			escapeHtml(h.seed ? h.seed.slice(0, 14) + "..." : "none") +
			"</span></div>" +
			'<div class="telemetry-cell"><span class="telemetry-key">X-Vibes-Canonical</span><span class="telemetry-val" title="' +
			escapeHtml(h.canonical) +
			'">' +
			escapeHtml(h.canonical || "(empty)") +
			"</span></div>" +
			"</div>"
		);
	}

	function renderOutputCard(title, res) {
		const ans = extractPrimaryAnswer(res.body);
		const visualHtml = renderAnswerVisual(ans, res.promptText);
		const jsonText = JSON.stringify(res.body, null, 2);
		return (
			'<article class="output-card">' +
			'<div class="output-head">' +
			'<span class="output-title">' +
			escapeHtml(title) +
			' <span class="schema-tag">HTTP ' +
			res.status +
			"</span></span>" +
			'<span class="output-latency">' +
			res.elapsed +
			" ms</span>" +
			"</div>" +
			'<div class="visual-body">' +
			visualHtml +
			"</div>" +
			'<div class="json-wrap">' +
			'<div class="json-head"><span>Raw JSON response</span><span>' +
			escapeHtml(res.headers.dialect) +
			"</span></div>" +
			'<pre class="json-pre">' +
			escapeHtml(jsonText) +
			"</pre>" +
			"</div>" +
			"</article>"
		);
	}

	function animateProbabilityBars() {
		requestAnimationFrame(() => {
			const fills = outputsGrid.querySelectorAll(".prob-fill[data-scale]");
			fills.forEach((el) => {
				const scale = el.getAttribute("data-scale") || "0";
				el.style.transform = "scaleX(" + scale + ")";
			});
		});
	}

	async function execute() {
		if (state.running) return;
		state.running = true;
		runBtn.disabled = true;
		runBtnLabel.textContent = "Calibrating...";

		try {
			if (state.mode === "diff") {
				// Run A first so KV stores its signature before B probes LSH
				const resA = await callApi(promptAInput.value);
				const resB = await callApi(promptBInput.value);
				const sameSeed = Boolean(resA.headers.seed && resA.headers.seed === resB.headers.seed);

				verdictBanner.className = "verdict-banner " + (sameSeed ? "match" : "distinct");
				verdictIcon.innerHTML = sameSeed ? ICONS.check : ICONS.split;
				verdictTitle.textContent = sameSeed ? "Identical Vibe" : "Distinct Vibe";
				verdictSub.textContent = sameSeed
					? "Prompt B converged to Prompt A via " +
						resB.headers.match +
						" match (Jaccard " +
						resB.headers.jaccard +
						"). Identical calibrated output returned."
					: "Prompt A and Prompt B resolved to separate seeds (match tier: " +
						resB.headers.match +
						", Jaccard " +
						resB.headers.jaccard +
						"). Negation guard or low overlap kept them distinct.";

				verdictSeeds.innerHTML =
					'<span class="seed-chip">A: ' +
					escapeHtml(resA.headers.seed.slice(0, 12)) +
					"</span>" +
					'<span class="seed-chip">B: ' +
					escapeHtml(resB.headers.seed.slice(0, 12)) +
					"</span>";

				telemetryPanel.style.display = "block";
				telemetryRows.innerHTML =
					renderTelemetryRow("Prompt A", resA.headers) +
					renderTelemetryRow("Prompt B", resB.headers);

				outputsGrid.style.display = "grid";
				outputsGrid.classList.remove("single-mode");
				outputsGrid.innerHTML =
					renderOutputCard("Response A (baseline)", resA) +
					renderOutputCard("Response B (variant)", resB);
				animateProbabilityBars();
			} else {
				const resA = await callApi(promptAInput.value);
				verdictBanner.className = "verdict-banner " + (resA.ok ? "single" : "error");
				verdictIcon.innerHTML = resA.ok ? ICONS.pulse : ICONS.split;
				verdictTitle.textContent = resA.ok ? "Decision calibrated" : "Request error (" + resA.status + ")";
				verdictSub.textContent = resA.ok
					? "Dialect " +
						resA.headers.dialect +
						" resolved via " +
						resA.headers.match +
						" in " +
						resA.elapsed +
						" ms."
					: (resA.body && resA.body.error && resA.body.error.message) || "The Worker returned an error.";
				verdictSeeds.innerHTML = resA.headers.seed
					? '<span class="seed-chip">Seed: ' + escapeHtml(resA.headers.seed.slice(0, 16)) + "</span>"
					: "";

				telemetryPanel.style.display = "block";
				telemetryRows.innerHTML = renderTelemetryRow("Request", resA.headers);

				outputsGrid.style.display = "grid";
				outputsGrid.classList.add("single-mode");
				outputsGrid.innerHTML = renderOutputCard("Response", resA);
				animateProbabilityBars();
			}
		} catch (err) {
			verdictBanner.className = "verdict-banner error";
			verdictIcon.innerHTML = ICONS.split;
			verdictTitle.textContent = "Network or execution error";
			verdictSub.textContent = err instanceof Error ? err.message : String(err);
			verdictSeeds.innerHTML = "";
		} finally {
			state.running = false;
			runBtn.disabled = false;
			runBtnLabel.textContent = state.mode === "diff" ? "Run stability diff" : "Run decision";
		}
	}

	function applyPreset(name, autoRun) {
		const p = PRESETS[name];
		if (!p) return;
		state.preset = name;
		presetPills.forEach((btn) => {
			btn.classList.toggle("active", btn.getAttribute("data-preset") === name);
		});
		setMode(p.mode);
		dialectSelect.value = p.dialect;
		qtypeSelect.value = p.qtype;
		instructionsInput.value = p.instructions;
		optionsInput.value = p.options;
		promptAInput.value = p.promptA;
		promptBInput.value = p.promptB;
		syncControls();
		if (autoRun) execute();
	}

	function wireCopy(btn, labelEl, defaultText, getText) {
		let timer = null;
		btn.addEventListener("click", async () => {
			try {
				await navigator.clipboard.writeText(getText());
				labelEl.textContent = "Copied";
			} catch {
				labelEl.textContent = "Copy failed";
			}
			if (timer) clearTimeout(timer);
			timer = setTimeout(() => {
				labelEl.textContent = defaultText;
			}, 1600);
		});
	}

	modeDiffBtn.addEventListener("click", () => setMode("diff"));
	modeSingleBtn.addEventListener("click", () => setMode("single"));
	dialectSelect.addEventListener("change", syncControls);
	qtypeSelect.addEventListener("change", syncControls);
	runBtn.addEventListener("click", execute);

	presetPills.forEach((btn) => {
		btn.addEventListener("click", () => {
			const key = btn.getAttribute("data-preset");
			if (key) applyPreset(key, true);
		});
	});

	document.addEventListener("keydown", (e) => {
		if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
			e.preventDefault();
			execute();
		}
	});

	wireCopy(copyCurlBtn, copyCurlLabel, "Copy as cURL", buildCurlSnippet);
	wireCopy(copyFetchBtn, copyFetchLabel, "Copy as JS fetch", buildFetchSnippet);

	verdictIcon.innerHTML = ICONS.pulse;
	applyPreset("synonym", true);
})();
`;

export const PLAYGROUND_HTML = renderPage({
	title: "Playground, vibes.api",
	description:
		"Interactive developer workbench for vibes.api. Test stability diffs, negation guards, calibrated probabilities, spans, bounding boxes, and X-Vibes telemetry headers live.",
	activeNav: "playground",
	body: PLAYGROUND_BODY,
	script: PLAYGROUND_SCRIPT,
});
