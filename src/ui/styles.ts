export interface PageOptions {
	title: string;
	description: string;
	activeNav: "overview" | "playground";
	body: string;
	script?: string;
}

export const SHARED_CSS = `
:root {
	--bg: #f8f6f1;
	--surface: #ffffff;
	--surface-recessed: #efece4;
	--ink: #141413;
	--ink-secondary: #57534e;
	--ink-muted: #78716c;
	--border: #d6d2c8;
	--border-strong: #b8b2a6;
	--accent: #c2410c;
	--accent-hover: #9a3412;
	--accent-soft: #fdf2ec;
	--match: #15803d;
	--match-soft: #f0f9f2;
	--match-border: #bbf7d0;
	--distinct: #b91c1c;
	--distinct-soft: #fef2f2;
	--distinct-border: #fecaca;
	--code-bg: #161615;
	--code-surface: #1f1e1c;
	--code-border: #2e2d2a;
	--code-ink: #f3f1ec;
	--code-muted: #a6a29a;
	--code-accent: #fb923c;
	--code-match: #4ade80;
	--font-display: "Newsreader", Georgia, "Times New Roman", serif;
	--font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
	--font-mono: "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
	--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
	--radius-sm: 2px;
	--radius-md: 4px;
}

*, *::before, *::after {
	box-sizing: border-box;
}

html {
	background: var(--bg);
	color: var(--ink);
}

body {
	margin: 0;
	font-family: var(--font-sans);
	font-size: 15px;
	line-height: 1.55;
	color: var(--ink);
	background: var(--bg);
	-webkit-font-smoothing: antialiased;
	text-rendering: optimizeLegibility;
	min-height: 100vh;
	display: flex;
	flex-direction: column;
}

::selection {
	background: rgba(194, 65, 12, 0.16);
	color: var(--ink);
}

:focus-visible {
	outline: 2px solid var(--accent);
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

/* Header */
.site-header {
	position: sticky;
	top: 0;
	z-index: 40;
	background: var(--bg);
	border-bottom: 1px solid var(--border);
}

.nav-inner {
	max-width: 1120px;
	margin: 0 auto;
	padding: 0 24px;
	height: 56px;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 20px;
}

.brand {
	font-family: var(--font-mono);
	font-weight: 500;
	font-size: 15px;
	letter-spacing: -0.02em;
	color: var(--ink);
}

.brand-dot {
	color: var(--accent);
}

.nav-links {
	display: flex;
	align-items: center;
	gap: 6px;
}

.nav-link {
	padding: 5px 10px;
	border-radius: var(--radius-sm);
	font-size: 13.5px;
	font-weight: 500;
	color: var(--ink-secondary);
	transition: background-color 120ms ease, color 120ms ease;
}

.nav-link.active {
	color: var(--ink);
	background: var(--surface-recessed);
}

/* Layout */
.page-main {
	flex: 1;
	width: 100%;
	max-width: 1120px;
	margin: 0 auto;
	padding: 0 24px;
}

/* Buttons */
.btn {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 7px;
	padding: 8px 14px;
	border-radius: var(--radius-sm);
	font-family: var(--font-sans);
	font-size: 13.5px;
	font-weight: 600;
	line-height: 1.2;
	border: 1px solid transparent;
	cursor: pointer;
	user-select: none;
	transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease, transform 120ms var(--ease-out);
}

.btn:active {
	transform: scale(0.98);
}

.btn:disabled {
	opacity: 0.55;
	cursor: not-allowed;
	transform: none;
}

.btn-primary {
	background: var(--accent);
	color: #ffffff;
	border-color: var(--accent);
}

.btn-secondary {
	background: transparent;
	color: var(--ink);
	border-color: var(--border-strong);
}

.btn-ghost {
	background: transparent;
	color: var(--ink-secondary);
	border-color: var(--border);
	padding: 6px 11px;
	font-size: 12.5px;
	font-weight: 500;
}

.btn-sm {
	padding: 5px 10px;
	font-size: 12px;
}

@media (hover: hover) and (pointer: fine) {
	.nav-link:hover {
		color: var(--ink);
		background: var(--surface-recessed);
	}
	.btn-primary:hover:not(:disabled) {
		background: var(--accent-hover);
		border-color: var(--accent-hover);
	}
	.btn-secondary:hover:not(:disabled) {
		background: var(--surface-recessed);
		border-color: var(--ink-muted);
	}
	.btn-ghost:hover:not(:disabled) {
		background: var(--surface-recessed);
		color: var(--ink);
		border-color: var(--border-strong);
	}
}

/* ==================== LANDING PAGE ==================== */

.hero-section {
	padding: 48px 0 52px;
	display: grid;
	grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
	gap: 44px;
	align-items: start;
	border-bottom: 1px solid var(--border);
}

.hero-title {
	margin: 0 0 14px;
	font-family: var(--font-display);
	font-size: clamp(2.2rem, 4vw, 3.25rem);
	font-weight: 500;
	line-height: 1.08;
	letter-spacing: -0.02em;
	color: var(--ink);
	text-wrap: balance;
}

.hero-lead {
	margin: 0 0 24px;
	font-size: 15.5px;
	line-height: 1.55;
	color: var(--ink-secondary);
	max-width: 48ch;
}

.hero-actions {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 10px;
}

/* Live Hero Check */
.live-check {
	border: 1px solid var(--border);
	border-radius: var(--radius-md);
	background: var(--surface);
	overflow: hidden;
}

.live-check-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
	padding: 10px 14px;
	background: var(--surface-recessed);
	border-bottom: 1px solid var(--border);
	font-family: var(--font-mono);
	font-size: 12px;
	color: var(--ink-secondary);
}

.live-check-body {
	padding: 14px;
	display: flex;
	flex-direction: column;
	gap: 10px;
}

.live-prompt-row {
	display: grid;
	grid-template-columns: 22px minmax(0, 1fr);
	gap: 8px;
	align-items: center;
}

.live-tag {
	font-family: var(--font-mono);
	font-size: 11px;
	font-weight: 500;
	color: var(--accent);
	text-align: center;
}

.live-input {
	width: 100%;
	font-family: var(--font-sans);
	font-size: 13px;
	color: var(--ink);
	background: var(--bg);
	border: 1px solid var(--border);
	border-radius: var(--radius-sm);
	padding: 7px 10px;
}

.live-input:focus {
	background: var(--surface);
	border-color: var(--accent);
	outline: 2px solid var(--accent);
	outline-offset: -1px;
}

.live-readout {
	background: var(--code-bg);
	color: var(--code-ink);
	border-radius: var(--radius-sm);
	padding: 12px 14px;
	font-family: var(--font-mono);
	font-size: 12px;
	display: flex;
	flex-direction: column;
	gap: 8px;
}

.live-readout-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
}

.live-readout-key {
	color: var(--code-muted);
}

.live-readout-val {
	color: var(--code-ink);
	font-weight: 500;
	text-align: right;
	word-break: break-all;
}

.live-readout-val.is-match {
	color: var(--code-match);
}

.live-readout-val.is-distinct {
	color: var(--code-accent);
}

.live-bar-track {
	height: 4px;
	background: rgba(255, 255, 255, 0.12);
	overflow: hidden;
}

.live-bar-fill {
	height: 100%;
	background: var(--code-accent);
	transform-origin: left;
	transform: scaleX(0);
	transition: transform 240ms var(--ease-out);
}

.live-json {
	margin: 4px 0 0;
	padding-top: 8px;
	border-top: 1px solid var(--code-border);
	font-family: var(--font-mono);
	font-size: 11.5px;
	line-height: 1.5;
	color: var(--code-ink);
	white-space: pre-wrap;
	word-break: break-word;
	max-height: 150px;
	overflow: auto;
}

/* Syntax highlighting tokens (on #161615 dark ink) */
.tok-key {
	color: #e7c697;
}
.tok-str {
	color: #86efac;
}
.tok-num {
	color: #fb923c;
}
.tok-bool {
	color: #fda4af;
}
.tok-null {
	color: #a6a29a;
}
.tok-kw {
	color: #fb923c;
}
.tok-prop {
	color: #e7c697;
}
.tok-com {
	color: #78716c;
	font-style: italic;
}
.tok-punc {
	color: #a6a29a;
}

/* Landing Sections */
.landing-section {
	padding: 44px 0;
	border-bottom: 1px solid var(--border);
}

.landing-section:last-of-type {
	border-bottom: none;
}

.section-head {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	flex-wrap: wrap;
	gap: 12px;
	margin-bottom: 18px;
}

.section-title {
	margin: 0;
	font-family: var(--font-display);
	font-size: 1.55rem;
	font-weight: 500;
	letter-spacing: -0.015em;
	color: var(--ink);
}

/* SDK Switcher */
.sdk-shell {
	border: 1px solid var(--border);
	border-radius: var(--radius-md);
	overflow: hidden;
	background: var(--code-bg);
}

.sdk-tabs {
	display: flex;
	flex-wrap: wrap;
	gap: 2px;
	padding: 8px 10px;
	background: var(--surface-recessed);
	border-bottom: 1px solid var(--border);
}

.sdk-tab {
	padding: 5px 10px;
	border-radius: var(--radius-sm);
	border: 1px solid transparent;
	background: transparent;
	font-family: var(--font-sans);
	font-size: 12.5px;
	font-weight: 500;
	color: var(--ink-secondary);
	cursor: pointer;
	transition: background-color 120ms ease, color 120ms ease, border-color 120ms ease;
}

.sdk-tab[aria-selected="true"] {
	background: var(--surface);
	color: var(--ink);
	border-color: var(--border-strong);
}

@media (hover: hover) and (pointer: fine) {
	.sdk-tab:hover:not([aria-selected="true"]) {
		color: var(--ink);
		background: rgba(255, 255, 255, 0.5);
	}
}

.sdk-meta-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	flex-wrap: wrap;
	gap: 10px;
	padding: 10px 16px;
	background: var(--code-surface);
	border-bottom: 1px solid var(--code-border);
	font-family: var(--font-mono);
	font-size: 12px;
	color: var(--code-ink);
}

.sdk-meta-info {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 16px;
}

.sdk-endpoint {
	color: var(--code-accent);
	font-weight: 500;
}

.sdk-model {
	color: var(--code-muted);
}

.sdk-copy-btn {
	display: inline-flex;
	align-items: center;
	gap: 6px;
	padding: 4px 10px;
	border-radius: var(--radius-sm);
	border: 1px solid var(--code-border);
	background: transparent;
	color: var(--code-ink);
	font-family: var(--font-mono);
	font-size: 11.5px;
	cursor: pointer;
	transition: background-color 120ms ease, border-color 120ms ease;
}

@media (hover: hover) and (pointer: fine) {
	.sdk-copy-btn:hover {
		background: rgba(255, 255, 255, 0.08);
		border-color: var(--code-muted);
	}
}

.sdk-code-wrap {
	background: var(--code-bg);
	padding: 16px 18px;
	overflow-x: auto;
}

.sdk-code {
	margin: 0;
	font-family: var(--font-mono);
	font-size: 12.5px;
	line-height: 1.6;
	color: var(--code-ink);
	white-space: pre;
}

/* Endpoint Table */
.matrix-wrap {
	overflow-x: auto;
	border-top: 1px solid var(--border);
}

.matrix-table {
	width: 100%;
	border-collapse: collapse;
	text-align: left;
	font-size: 13.5px;
}

.matrix-table th {
	padding: 10px 12px 10px 0;
	border-bottom: 1px solid var(--border-strong);
	font-family: var(--font-mono);
	font-size: 11.5px;
	font-weight: 500;
	color: var(--ink-muted);
	white-space: nowrap;
}

.matrix-table td {
	padding: 10px 12px 10px 0;
	border-bottom: 1px solid var(--border);
	vertical-align: top;
	color: var(--ink);
}

.matrix-provider {
	font-weight: 600;
	white-space: nowrap;
}

.matrix-route {
	font-family: var(--font-mono);
	font-size: 12px;
	color: var(--accent);
	white-space: nowrap;
}

.matrix-models {
	font-family: var(--font-mono);
	font-size: 12px;
	color: var(--ink-secondary);
}

.bench-row-vibes td {
	background: var(--surface-recessed);
	font-weight: 600;
	color: var(--ink);
}

.bench-row-vibes td:first-child {
	color: var(--accent);
}

/* ==================== PLAYGROUND WORKBENCH ==================== */

.workbench-header {
	padding: 22px 0 16px;
	display: flex;
	align-items: center;
	justify-content: space-between;
	flex-wrap: wrap;
	gap: 14px;
	border-bottom: 1px solid var(--border);
}

.workbench-title {
	margin: 0;
	font-family: var(--font-display);
	font-size: 1.65rem;
	font-weight: 500;
	letter-spacing: -0.015em;
}

.mode-switch {
	display: inline-flex;
	padding: 2px;
	background: var(--surface-recessed);
	border: 1px solid var(--border);
	border-radius: var(--radius-sm);
	gap: 2px;
}

.mode-btn {
	padding: 6px 12px;
	border: 1px solid transparent;
	border-radius: var(--radius-sm);
	background: transparent;
	font-family: var(--font-sans);
	font-size: 12.5px;
	font-weight: 500;
	color: var(--ink-secondary);
	cursor: pointer;
	transition: background-color 120ms ease, color 120ms ease;
}

.mode-btn[aria-pressed="true"] {
	background: var(--surface);
	color: var(--ink);
	font-weight: 600;
	border-color: var(--border);
}

/* Presets Bar */
.presets-bar {
	padding: 12px 0;
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 6px;
	border-bottom: 1px solid var(--border);
}

.presets-label {
	font-family: var(--font-mono);
	font-size: 11.5px;
	color: var(--ink-muted);
	margin-right: 4px;
}

.preset-btn {
	padding: 4px 10px;
	border-radius: var(--radius-sm);
	border: 1px solid var(--border);
	background: transparent;
	color: var(--ink-secondary);
	font-family: var(--font-sans);
	font-size: 12.5px;
	font-weight: 500;
	cursor: pointer;
	transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease;
}

.preset-btn.active {
	background: var(--accent-soft);
	border-color: var(--accent);
	color: var(--accent);
	font-weight: 600;
}

@media (hover: hover) and (pointer: fine) {
	.preset-btn:hover:not(.active) {
		border-color: var(--border-strong);
		color: var(--ink);
		background: var(--surface-recessed);
	}
}

/* Builder */
.workbench-body {
	padding: 18px 0 48px;
	display: flex;
	flex-direction: column;
	gap: 18px;
}

.builder-panel {
	background: var(--surface);
	border: 1px solid var(--border);
	border-radius: var(--radius-md);
	padding: 16px;
	display: flex;
	flex-direction: column;
	gap: 14px;
}

.config-grid {
	display: grid;
	grid-template-columns: repeat(4, minmax(0, 1fr));
	gap: 12px;
}

.field {
	display: flex;
	flex-direction: column;
	gap: 5px;
}

.field-span-2 {
	grid-column: span 2;
}

.field-label {
	font-size: 12px;
	font-weight: 600;
	color: var(--ink-secondary);
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
}

.field-hint {
	font-weight: 400;
	font-size: 11px;
	color: var(--ink-muted);
	font-family: var(--font-mono);
}

.input, .select, .textarea {
	width: 100%;
	font-family: var(--font-sans);
	font-size: 13.5px;
	color: var(--ink);
	background: var(--bg);
	border: 1px solid var(--border);
	border-radius: var(--radius-sm);
	padding: 7px 10px;
	transition: border-color 120ms ease, background-color 120ms ease;
}

.input:focus, .select:focus, .textarea:focus {
	background: var(--surface);
	border-color: var(--accent);
	outline: 2px solid var(--accent);
	outline-offset: -1px;
}

.textarea {
	min-height: 78px;
	resize: vertical;
	line-height: 1.45;
}

.prompts-grid {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 12px;
}

.prompts-grid.single-mode {
	grid-template-columns: minmax(0, 1fr);
}

.action-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	flex-wrap: wrap;
	gap: 10px;
	padding-top: 12px;
	border-top: 1px solid var(--border);
}

.action-left, .action-right {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 8px;
}

.kbd-hint {
	font-family: var(--font-mono);
	font-size: 11px;
	color: var(--ink-muted);
}

/* Results */
.results-stack {
	display: flex;
	flex-direction: column;
	gap: 14px;
}

.verdict-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	flex-wrap: wrap;
	gap: 12px;
	padding: 12px 16px;
	border: 1px solid var(--border);
	border-left-width: 3px;
	border-radius: var(--radius-sm);
	background: var(--surface);
}

.verdict-bar.match {
	background: var(--match-soft);
	border-color: var(--match-border);
	border-left-color: var(--match);
}

.verdict-bar.distinct, .verdict-bar.error {
	background: var(--distinct-soft);
	border-color: var(--distinct-border);
	border-left-color: var(--distinct);
}

.verdict-bar.single {
	background: var(--surface-recessed);
	border-color: var(--border);
	border-left-color: var(--accent);
}

.verdict-main {
	display: flex;
	align-items: baseline;
	flex-wrap: wrap;
	gap: 10px;
}

.verdict-title {
	margin: 0;
	font-family: var(--font-display);
	font-size: 17px;
	font-weight: 600;
	color: var(--ink);
}

.verdict-meta {
	font-family: var(--font-mono);
	font-size: 12px;
	color: var(--ink-secondary);
}

.verdict-seeds {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 12px;
	font-family: var(--font-mono);
	font-size: 12px;
	color: var(--ink-secondary);
}

/* Telemetry */
.telemetry-panel {
	background: var(--surface);
	border: 1px solid var(--border);
	border-radius: var(--radius-md);
	overflow: hidden;
}

.telemetry-row {
	display: grid;
	grid-template-columns: 76px repeat(5, minmax(0, 1fr));
	gap: 10px;
	padding: 10px 14px;
	border-bottom: 1px solid var(--border);
	align-items: start;
}

.telemetry-row:last-child {
	border-bottom: none;
}

.telemetry-cell {
	display: flex;
	flex-direction: column;
	gap: 2px;
	min-width: 0;
}

.telemetry-key {
	font-family: var(--font-mono);
	font-size: 10.5px;
	color: var(--ink-muted);
}

.telemetry-val {
	font-family: var(--font-mono);
	font-size: 12px;
	font-weight: 500;
	color: var(--ink);
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.tier-exact {
	color: var(--match);
}

.tier-lsh {
	color: var(--accent);
}

.tier-new {
	color: var(--ink-secondary);
}

/* Outputs */
.outputs-grid {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 14px;
}

.outputs-grid.single-mode {
	grid-template-columns: minmax(0, 1fr);
}

.output-card {
	background: var(--surface);
	border: 1px solid var(--border);
	border-radius: var(--radius-md);
	overflow: hidden;
	display: flex;
	flex-direction: column;
}

.output-head {
	padding: 9px 14px;
	background: var(--surface-recessed);
	border-bottom: 1px solid var(--border);
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 10px;
	font-family: var(--font-mono);
	font-size: 12px;
}

.output-title {
	font-weight: 500;
	color: var(--ink);
	display: flex;
	align-items: center;
	gap: 10px;
}

.output-status {
	color: var(--ink-muted);
	font-weight: 400;
}

.output-latency {
	color: var(--ink-muted);
}

.visual-body {
	padding: 14px;
	border-bottom: 1px solid var(--border);
	display: flex;
	flex-direction: column;
	gap: 10px;
}

.prob-row {
	display: flex;
	flex-direction: column;
	gap: 4px;
}

.prob-meta {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	gap: 12px;
	font-size: 13px;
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
	font-weight: 500;
	color: var(--match);
}

.prob-num {
	font-family: var(--font-mono);
	font-size: 12px;
	color: var(--ink-secondary);
}

.prob-track {
	height: 6px;
	background: var(--surface-recessed);
	overflow: hidden;
}

.prob-fill {
	height: 100%;
	background: var(--accent);
	transform-origin: left;
	transform: scaleX(0);
	transition: transform 240ms var(--ease-out);
}

.prob-fill.winner {
	background: var(--match);
}

/* Locate span */
.locate-box {
	padding: 10px 12px;
	background: var(--bg);
	border: 1px solid var(--border);
	border-radius: var(--radius-sm);
	font-size: 13.5px;
	line-height: 1.6;
}

.locate-mark {
	background: rgba(194, 65, 12, 0.14);
	color: var(--ink);
	border-bottom: 2px solid var(--accent);
	padding: 0 2px;
}

.locate-meta {
	margin-top: 6px;
	display: flex;
	flex-wrap: wrap;
	gap: 10px;
	font-family: var(--font-mono);
	font-size: 11px;
	color: var(--ink-muted);
}

/* Bounding box */
.bbox-stage {
	display: grid;
	grid-template-columns: 150px minmax(0, 1fr);
	gap: 14px;
	align-items: center;
}

.bbox-canvas {
	position: relative;
	width: 150px;
	height: 112px;
	background: var(--bg);
	border: 1px solid var(--border-strong);
	border-radius: var(--radius-sm);
	overflow: hidden;
}

.bbox-rect {
	position: absolute;
	border: 2px solid var(--accent);
	background: rgba(194, 65, 12, 0.12);
}

.bbox-coords {
	font-family: var(--font-mono);
	font-size: 12px;
	color: var(--ink-secondary);
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 5px 12px;
}

/* JSON block */
.json-wrap {
	background: var(--code-bg);
	color: var(--code-ink);
	padding: 12px 14px;
	flex: 1;
	overflow-x: auto;
}

.json-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 8px;
	font-family: var(--font-mono);
	font-size: 11px;
	color: var(--code-muted);
}

.json-pre {
	margin: 0;
	font-family: var(--font-mono);
	font-size: 12px;
	line-height: 1.5;
	white-space: pre-wrap;
	word-break: break-word;
	color: var(--code-ink);
}

/* Footer */
.site-footer {
	margin-top: auto;
	border-top: 1px solid var(--border);
	background: var(--bg);
}

.footer-inner {
	max-width: 1120px;
	margin: 0 auto;
	padding: 16px 24px;
	display: flex;
	align-items: center;
	justify-content: space-between;
	flex-wrap: wrap;
	gap: 12px;
	font-family: var(--font-mono);
	font-size: 12px;
	color: var(--ink-muted);
}

.footer-links {
	display: flex;
	align-items: center;
	gap: 16px;
}

@media (hover: hover) and (pointer: fine) {
	.footer-links a:hover {
		color: var(--accent);
	}
}

/* Responsive */
@media (max-width: 920px) {
	.hero-section {
		grid-template-columns: minmax(0, 1fr);
		gap: 28px;
		padding: 32px 0 36px;
	}
	.config-grid {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
	.telemetry-row {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
}

@media (max-width: 700px) {
	.nav-inner, .page-main, .footer-inner {
		padding-left: 16px;
		padding-right: 16px;
	}
	.prompts-grid, .outputs-grid, .config-grid {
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
	return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${opts.title}</title>
<meta name="description" content="${opts.description}" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Newsreader:opsz,wght@6..72,400;6..72,500;6..72,600&display=swap" rel="stylesheet" />
<style>${SHARED_CSS}</style>
</head>
<body>
<header class="site-header">
	<div class="nav-inner">
		<a class="brand" href="/">Vibes API</a>
		<nav class="nav-links" aria-label="Primary">
			<a class="nav-link${opts.activeNav === "overview" ? " active" : ""}" href="/">Overview</a>
			<a class="nav-link${opts.activeNav === "playground" ? " active" : ""}" href="/playground">Playground</a>
			<a class="nav-link" href="/v1/models">Models</a>
		</nav>
	</div>
</header>
<main class="page-main">
${opts.body}
</main>
<footer class="site-footer">
	<div class="footer-inner">
		<span>Vibes API</span>
		<div class="footer-links">
			<a href="/">Overview</a>
			<a href="/playground">Playground</a>
			<a href="/v1/models">/v1/models</a>
			<a href="/health">/health</a>
		</div>
	</div>
</footer>
${opts.script ? `<script>${opts.script}</script>` : ""}
</body>
</html>`;
}
