export interface PageOptions {
	title: string;
	description: string;
	activeNav: "overview" | "playground";
	body: string;
	script?: string;
	embeddedHeader?: boolean;
}

export const SHARED_CSS = `
:root {
	--paper: #f7f5f0;
	--surface: #ffffff;
	--surface-alt: #faf9f6;
	--surface-code: #fcfbf9;
	--paper-pill: #ece9e0;
	--ink: #141518;
	--muted: #5a5d66;
	--line: #e2dfd7;
	--line-strong: #c8c3b8;
	--cobalt: #1638b8;
	--cobalt-deep: #0f2887;
	--cobalt-tint: #eff3fc;
	--cobalt-active: #f2f5fc;
	--cobalt-code: #0b1954;
	--cobalt-field: rgba(8, 18, 62, 0.45);
	--cobalt-panel: rgba(8, 18, 62, 0.35);
	--match: #7ce8b1;
	--match-ink: #116d43;
	--match-bg: #eefbf3;
	--match-line: #bce8cf;
	--diff: #ff9f89;
	--diff-ink: #b42318;
	--diff-bg: #fef3f2;
	--diff-line: #fecdca;
	--font-sans: "Figtree", system-ui, -apple-system, sans-serif;
	--font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
	--ease-out-quint: cubic-bezier(0.22, 1, 0.36, 1);
}

*, *::before, *::after {
	box-sizing: border-box;
	margin: 0;
	padding: 0;
}

html {
	scroll-behavior: smooth;
	background: var(--paper);
	color: var(--ink);
}

body {
	font-family: var(--font-sans);
	font-size: 15px;
	line-height: 1.5;
	background: var(--paper);
	color: var(--ink);
	-webkit-font-smoothing: antialiased;
	min-height: 100vh;
	display: flex;
	flex-direction: column;
}

::selection {
	background: rgba(22, 56, 184, 0.16);
	color: var(--ink);
}

:focus-visible {
	outline: 2px solid var(--cobalt);
	outline-offset: 2px;
}

a {
	color: inherit;
	text-decoration: none;
}

.mono {
	font-family: var(--font-mono);
	font-variant-numeric: tabular-nums;
}

/* Shared Navigation */
.site-header {
	background: var(--paper);
	border-bottom: 1px solid var(--line);
}

.site-header-inner {
	max-width: 1180px;
	margin: 0 auto;
	padding: 20px 40px;
	display: flex;
	align-items: center;
	justify-content: space-between;
	flex-wrap: wrap;
	gap: 16px 24px;
}

.top-nav {
	display: flex;
	align-items: center;
	justify-content: space-between;
	flex-wrap: wrap;
	gap: 14px 24px;
}

.brand {
	font-size: 18px;
	font-weight: 600;
	letter-spacing: -0.02em;
	color: var(--ink);
	text-decoration: none;
}

.nav-links {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 12px 24px;
	list-style: none;
}

.nav-link {
	font-size: 15px;
	font-weight: 500;
	color: var(--muted);
	text-decoration: none;
	transition: color 0.15s;
}

.nav-link:hover,
.nav-link.active {
	color: var(--ink);
}

.nav-link.active {
	box-shadow: inset 0 -2px 0 var(--cobalt);
	padding-bottom: 3px;
}

/* Buttons */
.btn-solid {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 8px;
	padding: 12px 20px;
	background: var(--cobalt);
	color: #ffffff;
	font-family: var(--font-sans);
	font-weight: 500;
	font-size: 15px;
	line-height: 1.2;
	text-decoration: none;
	border: 1px solid var(--cobalt);
	cursor: pointer;
	transition: background 0.15s, border-color 0.15s, transform 0.14s var(--ease-out-quint);
}

.btn-solid:hover:not(:disabled) {
	background: var(--cobalt-deep);
	border-color: var(--cobalt-deep);
}

.btn-solid:active:not(:disabled),
.btn-outline:active:not(:disabled),
.copy-btn:active,
.run-btn:active:not(:disabled),
.preset-btn:active,
.mutate-btn:active {
	transform: scale(0.98);
}

.btn-solid:disabled {
	opacity: 0.6;
	cursor: wait;
}

.btn-outline {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 8px;
	padding: 11px 18px;
	background: transparent;
	color: var(--ink);
	font-family: var(--font-sans);
	font-weight: 500;
	font-size: 15px;
	line-height: 1.2;
	text-decoration: none;
	border: 1px solid var(--line);
	cursor: pointer;
	transition: border-color 0.15s, background 0.15s;
}

.btn-outline:hover:not(:disabled) {
	border-color: var(--ink);
	background: var(--surface);
}

.btn-sm {
	padding: 7px 14px;
	font-size: 13.5px;
}

.copy-btn {
	display: inline-flex;
	align-items: center;
	gap: 6px;
	background: var(--paper);
	border: 1px solid var(--line);
	color: var(--ink);
	padding: 6px 14px;
	font-family: var(--font-sans);
	font-size: 13px;
	font-weight: 500;
	cursor: pointer;
	transition: border-color 0.15s, background 0.15s;
}

.copy-btn:hover {
	border-color: var(--ink);
	background: var(--surface);
}

/* ==================== LANDING: SPLIT OPENING ==================== */
.opening {
	display: grid;
	grid-template-columns: 1.05fr 0.95fr;
	min-height: 84vh;
	border-bottom: 1px solid var(--line);
}

.opening-left {
	padding: 36px 56px 56px;
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	background: var(--paper);
}

.hero-copy {
	max-width: 520px;
	margin: 68px 0 44px;
}

.hero-copy h1 {
	font-size: clamp(40px, 5vw, 64px);
	font-weight: 600;
	line-height: 1.04;
	letter-spacing: -0.03em;
	margin-bottom: 22px;
	color: var(--ink);
}

.hero-copy p {
	font-size: 18px;
	color: var(--muted);
	margin-bottom: 30px;
	max-width: 46ch;
	line-height: 1.55;
}

.hero-copy p code {
	color: var(--ink);
	background: var(--paper-pill);
	padding: 2px 6px;
	font-size: 15px;
}

.hero-actions {
	display: flex;
	flex-wrap: wrap;
	gap: 12px;
	align-items: center;
}

.base-line {
	font-size: 13px;
	color: var(--muted);
	display: flex;
	gap: 12px;
	align-items: center;
	flex-wrap: wrap;
}

.base-line code {
	color: var(--ink);
	background: var(--paper-pill);
	padding: 4px 8px;
	font-size: 13px;
}

/* Right Cobalt Live Panel */
.opening-right {
	background: var(--cobalt);
	color: #ffffff;
	padding: 36px 48px 48px;
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	gap: 18px;
}

.panel-head {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 24px;
	gap: 16px;
}

.panel-title {
	font-size: 15px;
	font-weight: 500;
	color: rgba(255, 255, 255, 0.88);
}

.run-btn {
	background: #ffffff;
	color: var(--cobalt-deep);
	border: none;
	padding: 9px 16px;
	font-family: var(--font-sans);
	font-size: 14px;
	font-weight: 600;
	cursor: pointer;
	transition: opacity 0.15s;
}

.run-btn:hover {
	opacity: 0.92;
}

.run-btn:disabled {
	opacity: 0.6;
	cursor: wait;
}

.prompt-stack {
	display: grid;
	gap: 14px;
	margin-bottom: 20px;
}

.prompt-field label {
	display: block;
	font-size: 13px;
	color: rgba(255, 255, 255, 0.76);
	margin-bottom: 6px;
}

.prompt-field input {
	width: 100%;
	background: var(--cobalt-field);
	border: 1px solid rgba(255, 255, 255, 0.24);
	color: #ffffff;
	padding: 12px 14px;
	font-family: var(--font-sans);
	font-size: 15px;
	outline: none;
}

.prompt-field input:focus {
	border-color: #ffffff;
}

.verdict-grid {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: 12px;
	padding: 16px;
	background: var(--cobalt-panel);
	margin-bottom: 14px;
}

.verdict-item span {
	display: block;
	font-size: 12px;
	color: rgba(255, 255, 255, 0.68);
	margin-bottom: 4px;
}

.verdict-item strong {
	font-size: 13.5px;
	font-weight: 500;
	color: #ffffff;
	word-break: break-word;
}

.verdict-item strong.is-match {
	color: var(--match);
}

.verdict-item strong.is-diff {
	color: var(--diff);
}

.cobalt-prob-track {
	height: 4px;
	background: rgba(255, 255, 255, 0.2);
	overflow: hidden;
}

.cobalt-prob-fill {
	height: 100%;
	background: var(--match);
	transform-origin: left;
	transform: scaleX(0);
	transition: transform 0.32s var(--ease-out-quint);
}

/* Perturbation Matrix */
.perturb-bar {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 6px;
	margin-top: 10px;
}

.perturb-label {
	font-family: var(--font-mono);
	font-size: 11px;
	color: rgba(255, 255, 255, 0.65);
	margin-right: 4px;
}

.mutate-btn {
	background: rgba(8, 18, 62, 0.4);
	border: 1px solid rgba(255, 255, 255, 0.22);
	color: rgba(255, 255, 255, 0.88);
	font-family: var(--font-mono);
	font-size: 11.5px;
	padding: 5px 9px;
	cursor: pointer;
	transition: background 0.16s var(--ease-out-quint), border-color 0.16s var(--ease-out-quint), color 0.16s var(--ease-out-quint), transform 0.14s var(--ease-out-quint);
}

.mutate-btn:hover {
	background: rgba(255, 255, 255, 0.14);
	border-color: rgba(255, 255, 255, 0.6);
	color: #ffffff;
}

.mutate-btn.active {
	background: #ffffff;
	border-color: #ffffff;
	color: var(--cobalt-deep);
	font-weight: 600;
}

.mutate-btn[data-mutation="negated"].active {
	background: var(--diff);
	border-color: var(--diff);
	color: #3a0d08;
}

/* Bespoke Vibe Calibration Dial */
.dial-plate {
	background: var(--cobalt-panel);
	border: 1px solid rgba(255, 255, 255, 0.14);
	padding: 12px 16px 10px;
	margin-bottom: 14px;
}

.dial-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
	margin-bottom: 4px;
	font-size: 11.5px;
	color: rgba(255, 255, 255, 0.72);
}

.dial-state {
	font-weight: 600;
	letter-spacing: 0.04em;
	color: #ffffff;
}

.dial-state.is-match {
	color: var(--match);
}

.dial-state.is-diff {
	color: var(--diff);
}

.dial-svg {
	display: block;
	width: 100%;
	max-width: 340px;
	height: auto;
	margin: 0 auto;
	overflow: visible;
}

.dial-needle-group {
	transform-origin: 160px 104px;
	transition: transform 0.52s var(--ease-out-quint);
}

.dial-ref-group {
	transform-origin: 160px 104px;
	transition: transform 0.42s var(--ease-out-quint), opacity 0.25s ease;
}

.dial-meta {
	display: flex;
	justify-content: space-between;
	align-items: center;
	gap: 10px;
	margin-top: 4px;
	font-size: 11.5px;
	color: rgba(255, 255, 255, 0.72);
}

.json-box {
	background: var(--cobalt-code);
	padding: 18px;
	font-size: 12.5px;
	line-height: 1.55;
	overflow: auto;
	max-height: 290px;
	color: #dce5ff;
	white-space: pre;
}

/* Syntax Highlighting: Cobalt Dark JSON */
.tok-key {
	color: #8ab4ff;
}
.tok-str {
	color: #9cefb8;
}
.tok-num {
	color: #ffd27d;
}
.tok-bool {
	color: #ff9f89;
}
.tok-null {
	color: #b4beda;
}
.tok-punc {
	color: #7c92cc;
}

/* Syntax Highlighting: Alabaster Paper JS */
.js-kw {
	color: #1638b8;
	font-weight: 500;
}
.js-str {
	color: #116d43;
}
.js-num {
	color: #b45309;
}
.js-prop {
	color: #3d4659;
}
.js-com {
	color: #8a919e;
}

/* ==================== LANDING SECTIONS ==================== */
.wrap {
	max-width: 1180px;
	width: 100%;
	margin: 0 auto;
	padding: 76px 40px 0;
}

.wrap:last-of-type {
	padding-bottom: 64px;
}

.section-head {
	display: flex;
	align-items: flex-end;
	justify-content: space-between;
	gap: 16px;
	flex-wrap: wrap;
	margin-bottom: 28px;
}

.section-title {
	font-size: clamp(26px, 3vw, 36px);
	font-weight: 600;
	letter-spacing: -0.025em;
	line-height: 1.15;
	margin-bottom: 8px;
	color: var(--ink);
}

.section-sub {
	color: var(--muted);
	font-size: 16px;
}

/* Side-rail SDK Switcher */
.sdk-layout {
	display: grid;
	grid-template-columns: 230px minmax(0, 1fr);
	background: var(--surface);
	border: 1px solid var(--line);
}

.sdk-rail {
	position: relative;
	border-right: 1px solid var(--line);
	padding: 10px 0;
	display: flex;
	flex-direction: column;
	background: var(--surface);
}

.sdk-indicator {
	position: absolute;
	left: 0;
	top: 0;
	width: 3px;
	height: 1px;
	background: var(--cobalt);
	transform-origin: top left;
	transition: transform 0.24s var(--ease-out-quint);
	pointer-events: none;
	will-change: transform;
}

.sdk-tab {
	text-align: left;
	background: none;
	border: none;
	border-left: 3px solid transparent;
	padding: 11px 20px;
	font-family: var(--font-sans);
	font-size: 14.5px;
	font-weight: 500;
	color: var(--muted);
	cursor: pointer;
	transition: background 0.16s var(--ease-out-quint), color 0.16s var(--ease-out-quint);
}

.sdk-tab:hover {
	color: var(--ink);
	background: var(--surface-alt);
}

.sdk-tab[aria-selected="true"] {
	color: var(--cobalt);
	background: var(--cobalt-active);
}

.sdk-stage {
	display: flex;
	flex-direction: column;
	min-width: 0;
}

.sdk-bar {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 14px 22px;
	border-bottom: 1px solid var(--line);
	gap: 16px;
	flex-wrap: wrap;
	background: var(--surface);
}

.sdk-meta {
	display: flex;
	gap: 16px;
	font-size: 13px;
	color: var(--muted);
	flex-wrap: wrap;
}

.sdk-meta strong {
	color: var(--cobalt);
	font-weight: 500;
}

.sdk-code {
	padding: 24px;
	font-size: 13.5px;
	line-height: 1.65;
	overflow-x: auto;
	color: #1d2330;
	background: var(--surface-code);
	flex: 1;
	white-space: pre;
}

/* Ledger Tables (Benchmarks + Endpoints) */
.table-wrap {
	overflow-x: auto;
	background: var(--surface);
	border: 1px solid var(--line);
}

.table-wrap + .table-wrap {
	margin-top: 20px;
}

.bench-table {
	width: 100%;
	border-collapse: collapse;
	background: var(--surface);
}

.bench-table th,
.bench-table td {
	padding: 14px 18px;
	text-align: left;
	border-bottom: 1px solid var(--line);
	font-size: 14px;
	white-space: nowrap;
}

.bench-table th {
	font-weight: 500;
	color: var(--muted);
	background: var(--surface-alt);
	font-size: 13px;
}

.bench-table td.num {
	font-variant-numeric: tabular-nums;
}

.bench-table tr.vibes-row td {
	background: var(--cobalt-tint);
	font-weight: 600;
	color: var(--cobalt-deep);
}

.bench-table tr:last-child td {
	border-bottom: none;
}

.table-caption {
	padding: 12px 18px;
	border-bottom: 1px solid var(--line);
	background: var(--surface);
	font-size: 13px;
	color: var(--muted);
	display: flex;
	justify-content: space-between;
	align-items: center;
	gap: 12px;
	flex-wrap: wrap;
}

.table-caption strong {
	color: var(--ink);
	font-weight: 600;
}

.route-cell {
	color: var(--cobalt);
	font-size: 13px;
}

.models-cell {
	color: var(--muted);
	font-size: 13px;
	white-space: normal;
}

/* ==================== PLAYGROUND WORKBENCH ==================== */
.workbench-main {
	flex: 1;
	width: 100%;
	max-width: 1180px;
	margin: 0 auto;
	padding: 36px 40px 64px;
}

.workbench-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	flex-wrap: wrap;
	gap: 16px;
	padding-bottom: 20px;
	border-bottom: 1px solid var(--line);
}

.workbench-title {
	font-size: clamp(26px, 3vw, 34px);
	font-weight: 600;
	letter-spacing: -0.025em;
	color: var(--ink);
}

.mode-switch {
	position: relative;
	display: inline-flex;
	background: var(--surface);
	border: 1px solid var(--line);
}

.mode-indicator {
	position: absolute;
	top: 0;
	left: 0;
	width: 1px;
	height: 100%;
	background: var(--cobalt);
	transform-origin: left center;
	transition: transform 0.24s var(--ease-out-quint);
	pointer-events: none;
	z-index: 0;
	will-change: transform;
}

.mode-btn {
	position: relative;
	z-index: 1;
	padding: 9px 16px;
	border: none;
	border-right: 1px solid var(--line);
	background: transparent;
	font-family: var(--font-sans);
	font-size: 13.5px;
	font-weight: 500;
	color: var(--muted);
	cursor: pointer;
	transition: color 0.18s var(--ease-out-quint), background 0.15s;
}

.mode-btn:last-child {
	border-right: none;
}

.mode-btn:hover:not([aria-pressed="true"]) {
	color: var(--ink);
	background: var(--surface-alt);
}

.mode-btn[aria-pressed="true"] {
	background: transparent;
	color: #ffffff;
}

/* Presets Bar */
.presets-bar {
	padding: 16px 0;
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 8px;
	border-bottom: 1px solid var(--line);
}

.presets-label {
	font-family: var(--font-mono);
	font-size: 12px;
	color: var(--muted);
	margin-right: 6px;
}

.preset-btn {
	padding: 6px 12px;
	border: 1px solid var(--line);
	background: var(--surface);
	color: var(--muted);
	font-family: var(--font-sans);
	font-size: 13px;
	font-weight: 500;
	cursor: pointer;
	transition: border-color 0.12s, color 0.12s, background 0.12s;
}

.preset-btn:hover:not(.active) {
	border-color: var(--ink);
	color: var(--ink);
}

.preset-btn.active {
	background: var(--cobalt-tint);
	border-color: var(--cobalt);
	color: var(--cobalt-deep);
	font-weight: 600;
}

/* Builder */
.workbench-body {
	padding-top: 22px;
	display: flex;
	flex-direction: column;
	gap: 20px;
}

.builder-panel {
	background: var(--surface);
	border: 1px solid var(--line);
	padding: 20px;
	display: flex;
	flex-direction: column;
	gap: 16px;
}

.config-grid {
	display: grid;
	grid-template-columns: repeat(4, minmax(0, 1fr));
	gap: 14px;
}

.field {
	display: flex;
	flex-direction: column;
	gap: 6px;
}

.field-span-2 {
	grid-column: span 2;
}

.field-label {
	font-size: 13px;
	font-weight: 600;
	color: var(--ink);
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
}

.field-hint {
	font-weight: 400;
	font-size: 12px;
	color: var(--cobalt);
	font-family: var(--font-mono);
}

.input,
.select,
.textarea {
	width: 100%;
	font-family: var(--font-sans);
	font-size: 14px;
	color: var(--ink);
	background: var(--surface-code);
	border: 1px solid var(--line);
	padding: 9px 12px;
	transition: border-color 0.15s, background 0.15s;
}

.input:focus,
.select:focus,
.textarea:focus {
	background: var(--surface);
	border-color: var(--cobalt);
	outline: none;
}

.textarea {
	min-height: 82px;
	resize: vertical;
	line-height: 1.5;
}

.prompts-grid {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 14px;
}

.prompts-grid.single-mode {
	grid-template-columns: minmax(0, 1fr);
}

.action-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	flex-wrap: wrap;
	gap: 12px;
	padding-top: 14px;
	border-top: 1px solid var(--line);
}

.action-left,
.action-right {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 10px;
}

.kbd-hint {
	font-family: var(--font-mono);
	font-size: 12px;
	color: var(--muted);
}

/* Results */
.results-stack {
	display: flex;
	flex-direction: column;
	gap: 16px;
}

.verdict-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	flex-wrap: wrap;
	gap: 14px;
	padding: 14px 18px;
	border: 1px solid var(--line);
	border-left: 4px solid var(--cobalt);
	background: var(--surface);
}

.verdict-bar.match {
	background: var(--match-bg);
	border-color: var(--match-line);
	border-left-color: var(--match-ink);
}

.verdict-bar.distinct,
.verdict-bar.error {
	background: var(--diff-bg);
	border-color: var(--diff-line);
	border-left-color: var(--diff-ink);
}

.verdict-bar.single {
	background: var(--cobalt-tint);
	border-color: #cbd8f6;
	border-left-color: var(--cobalt);
}

.verdict-main {
	display: flex;
	align-items: baseline;
	flex-wrap: wrap;
	gap: 12px;
}

.verdict-title {
	font-size: 18px;
	font-weight: 600;
	color: var(--ink);
}

.verdict-meta {
	font-family: var(--font-mono);
	font-size: 12.5px;
	color: var(--muted);
}

.verdict-seeds {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 14px;
	font-family: var(--font-mono);
	font-size: 12.5px;
	color: var(--ink);
}

/* Telemetry */
.telemetry-panel {
	background: var(--surface);
	border: 1px solid var(--line);
}

.telemetry-row {
	display: grid;
	grid-template-columns: 76px repeat(5, minmax(0, 1fr));
	gap: 12px;
	padding: 12px 16px;
	border-bottom: 1px solid var(--line);
	align-items: start;
}

.telemetry-row:last-child {
	border-bottom: none;
}

.telemetry-cell {
	display: flex;
	flex-direction: column;
	gap: 3px;
	min-width: 0;
}

.telemetry-key {
	font-family: var(--font-mono);
	font-size: 11px;
	color: var(--muted);
}

.telemetry-val {
	font-family: var(--font-mono);
	font-size: 12.5px;
	font-weight: 500;
	color: var(--ink);
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.tier-exact {
	color: var(--match-ink);
}

.tier-lsh {
	color: var(--cobalt);
}

.tier-new {
	color: var(--muted);
}

/* Outputs */
.outputs-grid {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 16px;
}

.outputs-grid.single-mode {
	grid-template-columns: minmax(0, 1fr);
}

.output-card {
	background: var(--surface);
	border: 1px solid var(--line);
	display: flex;
	flex-direction: column;
	min-width: 0;
}

.output-head {
	padding: 11px 16px;
	background: var(--surface-alt);
	border-bottom: 1px solid var(--line);
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 10px;
	font-family: var(--font-mono);
	font-size: 12.5px;
}

.output-title {
	font-weight: 600;
	color: var(--ink);
	display: flex;
	align-items: center;
	gap: 10px;
}

.output-status {
	color: var(--cobalt);
	font-weight: 500;
}

.output-latency {
	color: var(--muted);
}

.visual-body {
	padding: 16px;
	border-bottom: 1px solid var(--line);
	display: flex;
	flex-direction: column;
	gap: 12px;
}

.prob-row {
	display: flex;
	flex-direction: column;
	gap: 5px;
}

.prob-meta {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	gap: 12px;
	font-size: 13.5px;
}

.prob-label {
	font-weight: 500;
	color: var(--ink);
	display: inline-flex;
	align-items: center;
	gap: 8px;
}

.prob-winner {
	font-family: var(--font-mono);
	font-size: 11px;
	font-weight: 600;
	color: var(--match-ink);
	background: var(--match-bg);
	padding: 1px 6px;
}

.prob-num {
	font-family: var(--font-mono);
	font-size: 12.5px;
	color: var(--muted);
}

.prob-track {
	height: 6px;
	background: var(--paper-pill);
	overflow: hidden;
}

.prob-fill {
	height: 100%;
	background: var(--cobalt);
	transform-origin: left;
	transform: scaleX(0);
	transition: transform 0.25s ease;
}

.prob-fill.winner {
	background: var(--match-ink);
}

/* Locate Span */
.locate-box {
	padding: 12px 14px;
	background: var(--paper);
	border: 1px solid var(--line);
	font-size: 14px;
	line-height: 1.6;
}

.locate-mark {
	background: var(--cobalt-tint);
	color: var(--cobalt-deep);
	border-bottom: 2px solid var(--cobalt);
	padding: 0 3px;
}

.locate-meta {
	margin-top: 8px;
	display: flex;
	flex-wrap: wrap;
	gap: 12px;
	font-family: var(--font-mono);
	font-size: 11.5px;
	color: var(--muted);
}

/* Bounding Box */
.bbox-stage {
	display: grid;
	grid-template-columns: 160px minmax(0, 1fr);
	gap: 16px;
	align-items: center;
}

.bbox-canvas {
	position: relative;
	width: 160px;
	height: 118px;
	background: var(--paper);
	border: 1px solid var(--line-strong);
	overflow: hidden;
}

.bbox-rect {
	position: absolute;
	border: 2px solid var(--cobalt);
	background: rgba(22, 56, 184, 0.14);
}

.bbox-coords {
	font-family: var(--font-mono);
	font-size: 12.5px;
	color: var(--muted);
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 6px 14px;
}

.bbox-coords strong {
	color: var(--ink);
	font-weight: 600;
}

/* JSON Block */
.json-wrap {
	background: var(--cobalt-code);
	color: #dce5ff;
	padding: 14px 16px;
	flex: 1;
	overflow-x: auto;
}

.json-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 10px;
	font-family: var(--font-mono);
	font-size: 11.5px;
	color: #8ea6e0;
}

.json-pre {
	font-family: var(--font-mono);
	font-size: 12.5px;
	line-height: 1.55;
	white-space: pre-wrap;
	word-break: break-word;
	color: #dce5ff;
}

/* Why It's Useful (2x2 Architectural Grid) */
.use-grid {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	background: var(--line);
	gap: 1px;
	border: 1px solid var(--line);
}

.use-cell {
	background: var(--surface);
	padding: 26px 28px;
	display: flex;
	flex-direction: column;
	gap: 10px;
}

.use-num {
	font-family: var(--font-mono);
	font-size: 12px;
	font-weight: 500;
	color: var(--cobalt);
}

.use-cell h3 {
	font-size: 17px;
	font-weight: 600;
	letter-spacing: -0.015em;
	color: var(--ink);
	line-height: 1.3;
}

.use-cell p {
	font-size: 14.5px;
	color: var(--muted);
	line-height: 1.55;
}

.use-cell code {
	font-family: var(--font-mono);
	font-size: 12.5px;
	color: var(--ink);
	background: var(--paper-pill);
	padding: 1px 5px;
}

/* Rate Limits & Fair Use Spec Strip */
.spec-strip {
	display: grid;
	grid-template-columns: repeat(4, minmax(0, 1fr));
	background: var(--line);
	gap: 1px;
	border: 1px solid var(--line);
}

.spec-cell {
	background: var(--surface);
	padding: 22px 22px 24px;
	display: flex;
	flex-direction: column;
	gap: 6px;
}

.spec-value {
	font-family: var(--font-mono);
	font-size: 20px;
	font-weight: 600;
	letter-spacing: -0.02em;
	color: var(--cobalt-deep);
}

.spec-label {
	font-size: 13.5px;
	font-weight: 600;
	color: var(--ink);
}

.spec-note {
	font-size: 13px;
	color: var(--muted);
	line-height: 1.45;
}

/* FAQ Accordion */
.faq-list {
	background: var(--surface);
	border: 1px solid var(--line);
}

.faq-item {
	border-bottom: 1px solid var(--line);
}

.faq-item:last-child {
	border-bottom: none;
}

.faq-q {
	list-style: none;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 20px;
	padding: 18px 22px;
	font-size: 15.5px;
	font-weight: 600;
	color: var(--ink);
	cursor: pointer;
	transition: background 0.15s, color 0.15s;
}

.faq-q::-webkit-details-marker {
	display: none;
}

.faq-q:hover {
	background: var(--surface-alt);
	color: var(--cobalt-deep);
}

.faq-plus {
	position: relative;
	width: 14px;
	height: 14px;
	flex-shrink: 0;
	transition: transform 0.24s var(--ease-out-quint);
}

.faq-plus::before,
.faq-plus::after {
	content: "";
	position: absolute;
	left: 0;
	top: 50%;
	width: 14px;
	height: 1.5px;
	background: var(--cobalt);
	transform: translateY(-50%);
}

.faq-plus::after {
	transform: translateY(-50%) rotate(90deg);
}

.faq-item[open] .faq-plus {
	transform: rotate(45deg);
}

.faq-a {
	padding: 0 22px 20px;
	color: var(--muted);
	font-size: 14.5px;
	line-height: 1.6;
	max-width: 72ch;
	opacity: 0;
	transform: translateY(-4px);
	transition: opacity 0.22s var(--ease-out-quint), transform 0.22s var(--ease-out-quint);
}

.faq-a code {
	font-family: var(--font-mono);
	font-size: 12.5px;
	color: var(--ink);
	background: var(--paper-pill);
	padding: 1px 5px;
}

.faq-item[open] .faq-a {
	opacity: 1;
	transform: translateY(0);
}

@starting-style {
	.faq-item[open] .faq-a {
		opacity: 0;
		transform: translateY(-4px);
	}
}

/* Launch Film */
.film-frame {
	border: 1px solid var(--line);
	background: var(--cobalt-code);
	--vevo-accent: var(--cobalt);
	--vevo-radius: 0px;
}

.film-frame video {
	display: block;
	width: 100%;
	height: auto;
}

/* About Band */
.about-band {
	background: var(--surface);
	border: 1px solid var(--line);
	padding: 28px 30px;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 24px;
	flex-wrap: wrap;
}

.about-copy {
	display: flex;
	flex-direction: column;
	gap: 6px;
	max-width: 56ch;
}

.about-copy h2 {
	font-size: 20px;
	font-weight: 600;
	letter-spacing: -0.02em;
	color: var(--ink);
}

.about-copy p {
	font-size: 14.5px;
	color: var(--muted);
	line-height: 1.55;
}

.about-copy a {
	color: var(--cobalt);
	text-decoration: underline;
	text-underline-offset: 3px;
}

.about-copy a:hover {
	color: var(--cobalt-deep);
}

.about-links {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 10px;
}

/* Footer */
.site-footer {
	margin-top: auto;
	border-top: 1px solid var(--line);
	background: var(--paper);
}

.footer-inner {
	max-width: 1180px;
	margin: 0 auto;
	padding: 24px 40px 44px;
	display: flex;
	justify-content: space-between;
	align-items: center;
	color: var(--muted);
	font-size: 14px;
	flex-wrap: wrap;
	gap: 14px;
}

.footer-links {
	display: flex;
	align-items: center;
	gap: 20px;
	flex-wrap: wrap;
}

.footer-links a {
	color: var(--ink);
	text-decoration: none;
	font-size: 13.5px;
}

.footer-links a:hover {
	color: var(--cobalt);
}

/* Responsive */
@media (max-width: 960px) {
	.opening {
		grid-template-columns: 1fr;
		min-height: auto;
	}
	.opening-left,
	.opening-right {
		padding: 28px 24px 36px;
	}
	.hero-copy {
		margin: 40px 0 32px;
	}
	.sdk-layout {
		grid-template-columns: 1fr;
	}
	.sdk-rail {
		flex-direction: row;
		overflow-x: auto;
		border-right: none;
		border-bottom: 1px solid var(--line);
		padding: 0;
	}
	.sdk-indicator {
		top: auto;
		bottom: 0;
		width: 1px;
		height: 2px;
		transform-origin: bottom left;
	}
	.sdk-tab {
		border-left: none;
		border-bottom: 2px solid transparent;
		white-space: nowrap;
		padding: 12px 16px;
	}
	.sdk-tab[aria-selected="true"] {
		border-left-color: transparent;
		border-bottom-color: transparent;
	}
	.spec-strip {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
	.verdict-grid {
		grid-template-columns: 1fr;
	}
	.wrap {
		padding: 52px 20px 0;
	}
	.wrap:last-of-type {
		padding-bottom: 48px;
	}
	.site-header-inner,
	.workbench-main,
	.footer-inner {
		padding-left: 20px;
		padding-right: 20px;
	}
	.config-grid {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
	.telemetry-row {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
}

@media (max-width: 700px) {
	.prompts-grid,
	.outputs-grid,
	.config-grid,
	.use-grid,
	.spec-strip {
		grid-template-columns: minmax(0, 1fr);
	}
	.field-span-2 {
		grid-column: span 1;
	}
	.bbox-stage {
		grid-template-columns: minmax(0, 1fr);
	}
}
`;

export function renderPage(opts: PageOptions): string {
	const topHeader = opts.embeddedHeader
		? ""
		: `<header class="site-header">
	<div class="site-header-inner">
		<a class="brand" href="/">Vibes API</a>
		<nav class="nav-links" aria-label="Primary">
			<a class="nav-link${opts.activeNav === "overview" ? " active" : ""}" href="/">Overview</a>
			<a class="nav-link${opts.activeNav === "playground" ? " active" : ""}" href="/playground">Playground</a>
			<a class="nav-link" href="/v1/models">Models</a>
		</nav>
	</div>
</header>`;

	const canonicalUrl =
		opts.activeNav === "playground"
			? "https://vibes.anaskhan.me/playground"
			: "https://vibes.anaskhan.me/";

	const jsonLd = JSON.stringify({
		"@context": "https://schema.org",
		"@graph": [
			{
				"@type": "WebApplication",
				"@id": "https://vibes.anaskhan.me/#app",
				name: "Vibes API",
				url: "https://vibes.anaskhan.me/",
				description: opts.description,
				applicationCategory: "DeveloperApplication",
				operatingSystem: "Any",
				isAccessibleForFree: true,
				author: { "@id": "https://anaskhan.me/#person" },
				offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
			},
			{
				"@type": "SoftwareSourceCode",
				"@id": "https://vibes.anaskhan.me/#code",
				name: "vibes-api",
				codeRepository: "https://github.com/anxkhn/vibes-api",
				programmingLanguage: "TypeScript",
				runtimePlatform: "Cloudflare Workers",
				author: { "@id": "https://anaskhan.me/#person" },
			},
			{
				"@type": "BreadcrumbList",
				itemListElement: [
					{
						"@type": "ListItem",
						position: 1,
						name: "Labs",
						item: "https://labs.anaskhan.me/",
					},
					{
						"@type": "ListItem",
						position: 2,
						name: "Vibes API",
						item: "https://vibes.anaskhan.me/",
					},
				],
			},
		],
	});

	const clarityScript = `<script>(()=>{if(location.hostname!=="vibes.anaskhan.me")return;if(navigator.webdriver||/bot|crawl|spider|headless|lighthouse|preview|uptime/i.test(navigator.userAgent))return;(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,"clarity","script","zvzcc41lic");const track=(n,v)=>{if(typeof window.clarity==="function"){if(v!==undefined)window.clarity("set",n,String(v));else window.clarity("event",n)}};track("project","vibes");document.addEventListener("click",(e)=>{const el=e.target&&e.target.closest?e.target.closest("a,button"):null;if(!el)return;if(el.matches(".mutate-btn"))track("mutate_"+(el.getAttribute("data-mutation")||"click"));else if(el.matches(".sdk-tab"))track("sdk_"+(el.getAttribute("data-sdk")||"switch"));else if(el.tagName==="A"){const h=el.getAttribute("href")||"";if(h.includes("/playground"))track("cta_playground");else if(h.includes("github.com/anxkhn/vibes-api"))track("cta_github");else if(h.includes("labs.anaskhan.me"))track("cta_labs")}});const v=document.querySelector("video[data-vevo]");if(v){v.addEventListener("play",()=>track("video_play"));v.addEventListener("pause",()=>track("video_pause"));v.addEventListener("ended",()=>{track("video_ended");if(typeof window.clarity==="function")window.clarity("upgrade","video_completed")});v.addEventListener("seeked",()=>track("video_seeked"))}document.addEventListener("fullscreenchange",()=>{if(document.fullscreenElement)track("video_fullscreen")})})();</script>`;

	return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${opts.title}</title>
<meta name="description" content="${opts.description}" />
<link rel="canonical" href="${canonicalUrl}" />
<link rel="describedby" type="text/plain" href="/llms.txt" />
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="https://labs.anaskhan.me/vevo.css" />
<meta property="og:type" content="website" />
<meta property="og:title" content="${opts.title}" />
<meta property="og:description" content="${opts.description}" />
<meta property="og:url" content="${canonicalUrl}" />
<meta property="og:image" content="https://labs.anaskhan.me/debut/gallery/posters/vibes-v4.jpg" />
<meta property="og:image:width" content="1280" />
<meta property="og:image:height" content="720" />
<meta property="og:video" content="https://cdn.anaskhan.me/vibes/debut.mp4?v=4" />
<meta property="og:video:secure_url" content="https://cdn.anaskhan.me/vibes/debut.mp4?v=4" />
<meta property="og:video:type" content="video/mp4" />
<meta property="og:video:width" content="1920" />
<meta property="og:video:height" content="1080" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${opts.title}" />
<meta name="twitter:description" content="${opts.description}" />
<meta name="twitter:image" content="https://labs.anaskhan.me/debut/gallery/posters/vibes-v4.jpg" />
<script type="application/ld+json">${jsonLd}</script>
<script src="https://labs.anaskhan.me/vevo.js" defer></script>
<style>${SHARED_CSS}</style>
</head>
<body data-clarity-unmask="true">
${topHeader}
${opts.body}
<footer class="site-footer">
	<div class="footer-inner">
		<span>Vibes API, deterministic, yet random. Built by <a href="https://anaskhan.me">Anas Khan</a>.</span>
		<div class="footer-links mono">
			<a href="https://labs.anaskhan.me">labs.anaskhan.me</a>
			<a href="https://github.com/anxkhn/vibes-api" target="_blank" rel="noreferrer">github</a>
			<a href="/playground">playground</a>
			<a href="/v1/models">/v1/models</a>
			<a href="/llms.txt">llms.txt</a>
		</div>
	</div>
</footer>
${opts.script ? `<script>${opts.script}</script>` : ""}
${clarityScript}
</body>
</html>`;
}
