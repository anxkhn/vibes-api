import { renderPage } from "./styles.ts";

const COPY_SVG = `<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
	<rect x="5" y="5" width="9" height="9" stroke="currentColor" stroke-width="1.4"/>
	<path d="M11 5V3H3v8h2" stroke="currentColor" stroke-width="1.4"/>
</svg>`;

const PLAYGROUND_BODY = `
<main class="workbench-main" data-clarity-mask="true">
	<div class="workbench-header">
		<h1 class="workbench-title">Vibes Workbench</h1>
		<div class="mode-switch" role="group" aria-label="Mode">
			<span class="mode-indicator" id="mode-indicator" aria-hidden="true"></span>
			<button type="button" class="mode-btn" id="mode-diff" aria-pressed="true">Stability Diff (A vs B)</button>
			<button type="button" class="mode-btn" id="mode-single" aria-pressed="false">Single Request</button>
		</div>
	</div>

	<div class="presets-bar" aria-label="Presets">
		<span class="presets-label">Presets</span>
		<button type="button" class="preset-btn active" data-preset="synonym">Synonym Swap</button>
		<button type="button" class="preset-btn" data-preset="lsh">1-Word Edit</button>
		<button type="button" class="preset-btn" data-preset="typo">Typos</button>
		<button type="button" class="preset-btn" data-preset="negation">Negation</button>
		<button type="button" class="preset-btn" data-preset="locate">Locate Spans</button>
		<button type="button" class="preset-btn" data-preset="liquid">Bounding Box</button>
	</div>

	<div class="workbench-body">
		<section class="builder-panel" aria-label="Request builder">
			<div class="config-grid">
				<div class="field">
					<label class="field-label" for="dialect-select">
						<span>Dialect</span>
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
						<span>Type</span>
					</label>
					<select class="select" id="qtype-select">
						<option value="noul">noul / predicate</option>
						<option value="choice">choice</option>
						<option value="multi_choice">multi_choice</option>
						<option value="score">score</option>
						<option value="locate">locate</option>
						<option value="box">box</option>
					</select>
				</div>

				<div class="field field-span-2">
					<label class="field-label" for="instructions-input">
						<span>Question</span>
					</label>
					<input type="text" class="input" id="instructions-input" value="Is the user asking for a refund?" />
				</div>
			</div>

			<div class="field" id="options-field" style="display:none;">
				<label class="field-label" for="options-input">
					<span id="options-label">Options</span>
					<span class="field-hint">comma-separated</span>
				</label>
				<input type="text" class="input" id="options-input" value="billing, technical, account" />
			</div>

			<div class="prompts-grid" id="prompts-grid">
				<div class="field">
					<label class="field-label" for="prompt-a">
						<span id="prompt-a-label">Prompt A</span>
					</label>
					<textarea class="textarea" id="prompt-a">Please refund my duplicate invoice charge immediately!</textarea>
				</div>

				<div class="field" id="prompt-b-wrap">
					<label class="field-label" for="prompt-b">
						<span>Prompt B</span>
					</label>
					<textarea class="textarea" id="prompt-b">Can you reimburse the double billing payment asap?</textarea>
				</div>
			</div>

			<div class="action-bar">
				<div class="action-left">
					<button type="button" class="btn-solid btn-sm" id="run-btn">
						<span id="run-btn-label">Run diff</span>
					</button>
					<span class="kbd-hint">Cmd/Ctrl + Enter</span>
				</div>
				<div class="action-right">
					<button type="button" class="copy-btn" id="copy-curl-btn">
						${COPY_SVG}
						<span id="copy-curl-label">Copy cURL</span>
					</button>
					<button type="button" class="copy-btn" id="copy-fetch-btn">
						${COPY_SVG}
						<span id="copy-fetch-label">Copy fetch</span>
					</button>
				</div>
			</div>
		</section>

		<section class="results-stack" id="results-section" aria-live="polite">
			<div class="verdict-bar single" id="verdict-bar">
				<div class="verdict-main">
					<h2 class="verdict-title" id="verdict-title">Ready</h2>
					<span class="verdict-meta" id="verdict-meta"></span>
				</div>
				<div class="verdict-seeds" id="verdict-seeds"></div>
			</div>

			<div class="telemetry-panel" id="telemetry-panel" style="display:none;">
				<div id="telemetry-rows"></div>
			</div>

			<div class="outputs-grid" id="outputs-grid" style="display:none;"></div>
		</section>
	</div>
</main>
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
	const modeIndicator = document.getElementById("mode-indicator");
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
	const verdictBar = document.getElementById("verdict-bar");
	const verdictTitle = document.getElementById("verdict-title");
	const verdictMeta = document.getElementById("verdict-meta");
	const verdictSeeds = document.getElementById("verdict-seeds");
	const telemetryPanel = document.getElementById("telemetry-panel");
	const telemetryRows = document.getElementById("telemetry-rows");
	const outputsGrid = document.getElementById("outputs-grid");
	const presetBtns = document.querySelectorAll(".preset-btn");

	function escapeHtml(str) {
		return String(str)
			.replace(/&/g, "&amp;")
			.replace(/</g, "&lt;")
			.replace(/>/g, "&gt;")
			.replace(/"/g, "&quot;");
	}

	function highlightJson(text) {
		const re = /(&quot;(?:\\\\.|[^&]|&(?!quot;))*?&quot;)(\\s*:)?|(\\b(?:true|false)\\b)|(\\bnull\\b)|(-?\\b\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?\\b)|([{}[\\],:])/g;
		return escapeHtml(text).replace(re, (m, str, colon, bool, nul, num, punc) => {
			if (str) {
				return colon
					? '<span class="tok-key">' + str + '</span><span class="tok-punc">' + colon + "</span>"
					: '<span class="tok-str">' + str + "</span>";
			}
			if (bool) return '<span class="tok-bool">' + bool + "</span>";
			if (nul) return '<span class="tok-null">' + nul + "</span>";
			if (num) return '<span class="tok-num">' + num + "</span>";
			if (punc) return '<span class="tok-punc">' + punc + "</span>";
			return m;
		});
	}

	function parseList(raw, fallback) {
		const items = raw
			.split(",")
			.map((s) => s.trim())
			.filter(Boolean);
		return items.length >= 2 ? items : fallback;
	}

	function positionModeIndicator() {
		if (!modeIndicator) return;
		const activeBtn = state.mode === "diff" ? modeDiffBtn : modeSingleBtn;
		if (!activeBtn) return;
		const left = activeBtn.offsetLeft;
		const width = activeBtn.offsetWidth;
		modeIndicator.style.transform = "translate3d(" + left + "px, 0, 0) scaleX(" + width + ")";
	}

	function setMode(mode) {
		state.mode = mode;
		const isDiff = mode === "diff";
		modeDiffBtn.setAttribute("aria-pressed", isDiff ? "true" : "false");
		modeSingleBtn.setAttribute("aria-pressed", isDiff ? "false" : "true");
		promptBWrap.style.display = isDiff ? "flex" : "none";
		promptsGrid.classList.toggle("single-mode", !isDiff);
		promptALabel.textContent = isDiff ? "Prompt A" : "Prompt";
		runBtnLabel.textContent = isDiff ? "Run diff" : "Run";
		positionModeIndicator();
	}

	function syncControls() {
		const dialect = DIALECTS[dialectSelect.value] || DIALECTS.openai;
		endpointHint.textContent = dialect.endpoint;

		const qt = qtypeSelect.value;
		if (qt === "choice" || qt === "multi_choice") {
			optionsField.style.display = "flex";
			optionsLabel.textContent = "Options";
		} else if (qt === "score") {
			optionsField.style.display = "flex";
			optionsLabel.textContent = "Levels";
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
			return '<div class="mono" style="font-size:12px; color:var(--muted);">No answer</div>';
		}

		if (ans.type === "noul" || ans.type === "predicate") {
			const p = typeof ans.probability === "number" ? ans.probability : Number(ans.noul || 0);
			const inv = Math.max(0, 1 - p);
			const trueWins = p >= 0.5;
			return renderBars([
				{ label: "True", prob: p, winner: trueWins, badge: trueWins ? "Top" : "" },
				{ label: "False", prob: inv, winner: !trueWins, badge: !trueWins ? "Top" : "" },
			]);
		}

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
						badge: isWin ? "Selected" : "",
					});
				}
			} else if (ans.probabilities && typeof ans.probabilities === "object") {
				for (const [k, v] of Object.entries(ans.probabilities)) {
					const isWin = selectedSet.has(String(k));
					items.push({
						label: String(k),
						prob: Number(v || 0),
						winner: isWin,
						badge: isWin ? "Selected" : "",
					});
				}
			}
			items.sort((a, b) => b.prob - a.prob);
			return renderBars(items);
		}

		if (ans.type === "score") {
			const items = [];
			if (Array.isArray(ans.probabilities)) {
				let bestIdx = 0;
				for (let i = 1; i < ans.probabilities.length; i++) {
					if (Number(ans.probabilities[i].probability || 0) > Number(ans.probabilities[bestIdx].probability || 0)) {
						bestIdx = i;
					}
				}
				for (let i = 0; i < ans.probabilities.length; i++) {
					const item = ans.probabilities[i];
					const isWin = i === bestIdx;
					items.push({
						label: item.value + ": " + (item.label || item.value),
						prob: Number(item.probability || 0),
						winner: isWin,
						badge: isWin ? "Score " + Number(ans.score || 0).toFixed(2) : "",
					});
				}
			} else if (ans.probabilities && typeof ans.probabilities === "object") {
				const legend = ans.legend || {};
				const entries = Object.entries(ans.probabilities);
				let bestKey = entries[0] ? entries[0][0] : "";
				for (const [k, v] of entries) {
					if (Number(v || 0) > Number(ans.probabilities[bestKey] || 0)) bestKey = k;
				}
				for (const [k, v] of entries) {
					const isWin = k === bestKey;
					const lbl = legend[k] ? k + ": " + legend[k] : k;
					items.push({
						label: lbl,
						prob: Number(v || 0),
						winner: isWin,
						badge: isWin ? "Score " + Number(ans.score || 0).toFixed(2) : "",
					});
				}
			}
			return renderBars(items);
		}

		if (ans.type === "locate" || ans.type === "spans") {
			const spans = Array.isArray(ans.spans) ? ans.spans : [];
			if (spans.length === 0) {
				return '<div class="locate-box">No spans</div>';
			}
			const sorted = spans.slice().sort((a, b) => (a.start || 0) - (b.start || 0));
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
						(typeof sp.confidence === "number" ? " " + sp.confidence.toFixed(3) : "") +
						"</span>",
				)
				.join("");
			return '<div class="locate-box">' + html + '<div class="locate-meta">' + metaHtml + "</div></div>";
		}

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
				"<div>conf: <strong>" + Number(ans.confidence || 0).toFixed(4) + "</strong></div>" +
				"</div>" +
				"</div>"
			);
		}

		return '<div class="mono" style="font-size:12px; color:var(--muted);">See JSON</div>';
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
			'<div class="telemetry-cell"><span class="telemetry-key">Req</span><span class="telemetry-val">' +
			escapeHtml(tag) +
			"</span></div>" +
			'<div class="telemetry-cell"><span class="telemetry-key">Dialect</span><span class="telemetry-val">' +
			escapeHtml(h.dialect) +
			"</span></div>" +
			'<div class="telemetry-cell"><span class="telemetry-key">Match</span><span class="telemetry-val ' +
			tierClass +
			'">' +
			escapeHtml(h.match) +
			"</span></div>" +
			'<div class="telemetry-cell"><span class="telemetry-key">Jaccard</span><span class="telemetry-val">' +
			escapeHtml(h.jaccard) +
			"</span></div>" +
			'<div class="telemetry-cell"><span class="telemetry-key">Seed</span><span class="telemetry-val" title="' +
			escapeHtml(h.seed) +
			'">' +
			escapeHtml(h.seed ? h.seed.slice(0, 14) : "none") +
			"</span></div>" +
			'<div class="telemetry-cell"><span class="telemetry-key">Canonical</span><span class="telemetry-val" title="' +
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
			' <span class="output-status">HTTP ' +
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
			'<div class="json-head"><span>JSON</span><span>' +
			escapeHtml(res.headers.dialect) +
			"</span></div>" +
			'<pre class="json-pre">' +
			highlightJson(jsonText) +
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
		const runMode = state.mode;
		const textA = promptAInput.value;
		const textB = promptBInput.value;
		runBtn.disabled = true;
		dialectSelect.disabled = true;
		qtypeSelect.disabled = true;
		runBtnLabel.textContent = "Running...";

		try {
			if (runMode === "diff") {
				const resA = await callApi(textA);
				const resB = await callApi(textB);
				if (!resA.ok || !resB.ok) {
					const failed = !resA.ok ? resA : resB;
					verdictBar.className = "verdict-bar error";
					verdictTitle.textContent = "Error " + failed.status;
					verdictMeta.textContent =
						(failed.body && failed.body.error && failed.body.error.message) || "Request failed";
					verdictSeeds.innerHTML = "";
					telemetryPanel.style.display = "none";
					outputsGrid.style.display = "grid";
					outputsGrid.classList.remove("single-mode");
					outputsGrid.innerHTML =
						renderOutputCard("Response A", resA) + renderOutputCard("Response B", resB);
					return;
				}
				const sameSeed = Boolean(resA.headers.seed && resA.headers.seed === resB.headers.seed);

				verdictBar.className = "verdict-bar " + (sameSeed ? "match" : "distinct");
				verdictTitle.textContent = sameSeed ? "Match" : "Distinct";
				verdictMeta.textContent = resB.headers.match + " | J = " + resB.headers.jaccard;
				verdictSeeds.innerHTML =
					"<span>A: " +
					escapeHtml(resA.headers.seed.slice(0, 12)) +
					"</span><span>B: " +
					escapeHtml(resB.headers.seed.slice(0, 12)) +
					"</span>";

				telemetryPanel.style.display = "block";
				telemetryRows.innerHTML =
					renderTelemetryRow("A", resA.headers) +
					renderTelemetryRow("B", resB.headers);

				outputsGrid.style.display = "grid";
				outputsGrid.classList.remove("single-mode");
				outputsGrid.innerHTML =
					renderOutputCard("Response A", resA) +
					renderOutputCard("Response B", resB);
				animateProbabilityBars();
			} else {
				const resA = await callApi(textA);
				verdictBar.className = "verdict-bar " + (resA.ok ? "single" : "error");
				verdictTitle.textContent = resA.ok ? "OK" : "Error " + resA.status;
				verdictMeta.textContent = resA.ok
					? resA.headers.dialect + " | " + resA.headers.match + " | " + resA.elapsed + " ms"
					: (resA.body && resA.body.error && resA.body.error.message) || "Request failed";
				verdictSeeds.innerHTML = resA.headers.seed
					? "<span>Seed: " + escapeHtml(resA.headers.seed.slice(0, 16)) + "</span>"
					: "";

				telemetryPanel.style.display = resA.ok ? "block" : "none";
				telemetryRows.innerHTML = resA.ok ? renderTelemetryRow("Req", resA.headers) : "";

				outputsGrid.style.display = "grid";
				outputsGrid.classList.add("single-mode");
				outputsGrid.innerHTML = renderOutputCard("Response", resA);
				animateProbabilityBars();
			}
		} catch (err) {
			verdictBar.className = "verdict-bar error";
			verdictTitle.textContent = "Error";
			verdictMeta.textContent = err instanceof Error ? err.message : String(err);
			verdictSeeds.innerHTML = "";
			telemetryPanel.style.display = "none";
			outputsGrid.style.display = "none";
		} finally {
			state.running = false;
			runBtn.disabled = false;
			dialectSelect.disabled = false;
			qtypeSelect.disabled = false;
			runBtnLabel.textContent = state.mode === "diff" ? "Run diff" : "Run";
		}
	}

	function applyPreset(name, autoRun) {
		const p = PRESETS[name];
		if (!p) return;
		state.preset = name;
		presetBtns.forEach((btn) => {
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
				labelEl.textContent = "Failed";
			}
			if (timer) clearTimeout(timer);
			timer = setTimeout(() => {
				labelEl.textContent = defaultText;
			}, 1500);
		});
	}

	modeDiffBtn.addEventListener("click", () => setMode("diff"));
	modeSingleBtn.addEventListener("click", () => setMode("single"));
	dialectSelect.addEventListener("change", syncControls);
	qtypeSelect.addEventListener("change", syncControls);
	runBtn.addEventListener("click", execute);

	presetBtns.forEach((btn) => {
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

	wireCopy(copyCurlBtn, copyCurlLabel, "Copy cURL", buildCurlSnippet);
	wireCopy(copyFetchBtn, copyFetchLabel, "Copy fetch", buildFetchSnippet);

	window.addEventListener("resize", positionModeIndicator);
	requestAnimationFrame(positionModeIndicator);
	applyPreset("synonym", true);
})();
`;

export const PLAYGROUND_HTML = renderPage({
	title: "Playground, Vibes API",
	description: "Interactive workbench for Vibes API.",
	activeNav: "playground",
	body: PLAYGROUND_BODY,
	script: PLAYGROUND_SCRIPT,
});
