export interface PageOptions {
	title: string;
	description: string;
	activeNav: "overview" | "playground";
	body: string;
	script?: string;
}

export const SHARED_CSS = `
:root {
	--bg: #f6f7f9;
	--surface: #ffffff;
	--surface-recessed: #eef1f5;
	--surface-hover: #f1f4f9;
	--ink: #111318;
	--ink-secondary: #434b59;
	--ink-muted: #667085;
	--border: #dce1ea;
	--border-strong: #c4ccd9;
	--cobalt: #1d4ed8;
	--cobalt-hover: #1e40af;
	--cobalt-soft: #eff4ff;
	--cobalt-border: #bfd3fe;
	--emerald: #0f766e;
	--emerald-soft: #eefbf9;
	--emerald-border: #99e2d8;
	--vermilion: #be123c;
	--vermilion-soft: #fff1f3;
	--vermilion-border: #fecdd6;
	--amber: #b45309;
	--amber-soft: #fffbeb;
	--amber-border: #fde68a;
	--code-bg: #12161f;
	--code-surface: #1a202c;
	--code-border: #2a3345;
	--code-ink: #e5ebf5;
	--code-muted: #8b98b0;
	--code-accent: #7aa7ff;
	--code-string: #6ee7b7;
	--code-key: #93c5fd;
	--code-num: #fcd34d;
	--font-display: "Space Grotesk", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
	--font-sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
	--font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
	--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
	--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
	--radius-sm: 6px;
	--radius-md: 10px;
	--radius-lg: 14px;
	--radius-pill: 999px;
}

*, *::before, *::after {
	box-sizing: border-box;
}

html {
	scroll-behavior: smooth;
	background: var(--bg);
	color: var(--ink);
}

body {
	margin: 0;
	font-family: var(--font-sans);
	font-size: 15px;
	line-height: 1.6;
	color: var(--ink);
	background: var(--bg);
	-webkit-font-smoothing: antialiased;
	text-rendering: optimizeLegibility;
	min-height: 100vh;
	display: flex;
	flex-direction: column;
}

::selection {
	background: rgba(29, 78, 216, 0.16);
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

.tabular {
	font-variant-numeric: tabular-nums;
}

/* Custom thin scrollbars */
::-webkit-scrollbar {
	width: 8px;
	height: 8px;
}
::-webkit-scrollbar-track {
	background: transparent;
}
::-webkit-scrollbar-thumb {
	background: var(--border-strong);
	border-radius: 999px;
}
::-webkit-scrollbar-thumb:hover {
	background: var(--ink-muted);
}

/* Top Navigation */
.site-header {
	position: sticky;
	top: 0;
	z-index: 40;
	background: rgba(246, 247, 249, 0.92);
	backdrop-filter: blur(10px);
	-webkit-backdrop-filter: blur(10px);
	border-bottom: 1px solid var(--border);
}

.nav-inner {
	max-width: 1180px;
	margin: 0 auto;
	padding: 0 24px;
	height: 60px;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 20px;
}

.brand {
	display: inline-flex;
	align-items: center;
	gap: 10px;
	font-family: var(--font-display);
	font-weight: 700;
	font-size: 17px;
	letter-spacing: -0.025em;
	color: var(--ink);
}

.brand-mark {
	width: 28px;
	height: 28px;
	border-radius: 7px;
	background: var(--ink);
	color: #ffffff;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}

.brand-dot {
	color: var(--cobalt);
}

.nav-links {
	display: flex;
	align-items: center;
	gap: 4px;
}

.nav-link {
	padding: 6px 12px;
	border-radius: var(--radius-sm);
	font-size: 14px;
	font-weight: 500;
	color: var(--ink-secondary);
	transition: background-color 150ms ease, color 150ms ease, transform 140ms var(--ease-out);
}

.nav-link:active {
	transform: scale(0.97);
}

.nav-link.active {
	color: var(--ink);
	background: var(--surface);
	box-shadow: inset 0 0 0 1px var(--border);
}

.nav-right {
	display: flex;
	align-items: center;
	gap: 12px;
}

.status-chip {
	display: inline-flex;
	align-items: center;
	gap: 7px;
	padding: 5px 10px;
	border-radius: var(--radius-pill);
	background: var(--surface);
	border: 1px solid var(--border);
	font-family: var(--font-mono);
	font-size: 12px;
	color: var(--ink-secondary);
}

.status-dot {
	width: 7px;
	height: 7px;
	border-radius: 50%;
	background: var(--emerald);
	box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.14);
}

/* Shared Layout Container */
.page-main {
	flex: 1;
	width: 100%;
	max-width: 1180px;
	margin: 0 auto;
	padding: 0 24px;
}

/* Buttons */
.btn {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 8px;
	padding: 10px 16px;
	border-radius: var(--radius-sm);
	font-family: var(--font-sans);
	font-size: 14px;
	font-weight: 600;
	line-height: 1.2;
	border: 1px solid transparent;
	cursor: pointer;
	user-select: none;
	transition: transform 140ms var(--ease-out), background-color 140ms ease, border-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
}

.btn:active {
	transform: scale(0.97);
}

.btn:disabled {
	opacity: 0.55;
	cursor: not-allowed;
	transform: none;
}

.btn-primary {
	background: var(--cobalt);
	color: #ffffff;
	box-shadow: 0 1px 2px rgba(17, 19, 24, 0.12);
}

.btn-secondary {
	background: var(--surface);
	color: var(--ink);
	border-color: var(--border-strong);
}

.btn-ghost {
	background: transparent;
	color: var(--ink-secondary);
	border-color: var(--border);
	padding: 7px 12px;
	font-size: 13px;
	font-weight: 500;
}

.btn-sm {
	padding: 6px 11px;
	font-size: 13px;
}

@media (hover: hover) and (pointer: fine) {
	.nav-link:hover {
		color: var(--ink);
		background: var(--surface-recessed);
	}
	.nav-link.active:hover {
		background: var(--surface);
	}
	.btn-primary:hover:not(:disabled) {
		background: var(--cobalt-hover);
	}
	.btn-secondary:hover:not(:disabled) {
		background: var(--surface-hover);
		border-color: var(--ink-muted);
	}
	.btn-ghost:hover:not(:disabled) {
		background: var(--surface);
		color: var(--ink);
		border-color: var(--border-strong);
	}
}

/* Entrance choreography */
@keyframes plateIn {
	from {
		opacity: 0;
		transform: translateY(8px) scale(0.99);
	}
	to {
		opacity: 1;
		transform: translateY(0) scale(1);
	}
}

.reveal {
	animation: plateIn 360ms var(--ease-out) both;
}

.reveal-delay-1 {
	animation-delay: 55ms;
}

.reveal-delay-2 {
	animation-delay: 110ms;
}

/* ==================== LANDING PAGE ==================== */

.hero-section {
	padding: 56px 0 64px;
	display: grid;
	grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
	gap: 44px;
	align-items: center;
	border-bottom: 1px solid var(--border);
}

.hero-title {
	margin: 0 0 18px;
	font-family: var(--font-display);
	font-size: clamp(2.35rem, 4.4vw, 3.55rem);
	font-weight: 700;
	line-height: 1.06;
	letter-spacing: -0.03em;
	color: var(--ink);
	text-wrap: balance;
}

.hero-lead {
	margin: 0 0 28px;
	font-size: 16.5px;
	line-height: 1.62;
	color: var(--ink-secondary);
	max-width: 56ch;
}

.hero-actions {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 12px;
	margin-bottom: 28px;
}

.hero-meta-strip {
	display: flex;
	flex-wrap: wrap;
	gap: 20px;
	padding-top: 20px;
	border-top: 1px solid var(--border);
}

.hero-meta-item {
	display: flex;
	flex-direction: column;
	gap: 2px;
}

.hero-meta-value {
	font-family: var(--font-mono);
	font-size: 14px;
	font-weight: 600;
	color: var(--ink);
}

.hero-meta-label {
	font-size: 12.5px;
	color: var(--ink-muted);
}

/* Hero Instrument Plate */
.instrument-plate {
	background: var(--surface);
	border: 1px solid var(--border);
	border-radius: var(--radius-lg);
	overflow: hidden;
}

.plate-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 12px 16px;
	background: var(--surface-recessed);
	border-bottom: 1px solid var(--border);
	font-family: var(--font-mono);
	font-size: 12px;
	color: var(--ink-secondary);
}

.plate-badge {
	display: inline-flex;
	align-items: center;
	gap: 6px;
	padding: 3px 9px;
	border-radius: var(--radius-pill);
	background: var(--emerald-soft);
	border: 1px solid var(--emerald-border);
	color: var(--emerald);
	font-weight: 600;
	font-size: 11.5px;
}

.plate-body {
	padding: 18px;
	display: flex;
	flex-direction: column;
	gap: 14px;
}

.plate-prompt-pair {
	display: flex;
	flex-direction: column;
	gap: 8px;
}

.plate-prompt-row {
	display: grid;
	grid-template-columns: 28px minmax(0, 1fr);
	gap: 10px;
	align-items: start;
	padding: 10px 12px;
	border-radius: var(--radius-sm);
	background: var(--bg);
	border: 1px solid var(--border);
}

.plate-tag {
	font-family: var(--font-mono);
	font-size: 11px;
	font-weight: 700;
	color: var(--cobalt);
	background: var(--cobalt-soft);
	border: 1px solid var(--cobalt-border);
	border-radius: 4px;
	text-align: center;
	padding: 2px 0;
}

.plate-prompt-text {
	font-size: 13.5px;
	color: var(--ink);
	line-height: 1.45;
}

.plate-converge {
	display: flex;
	align-items: center;
	gap: 10px;
	padding: 0 4px;
	font-family: var(--font-mono);
	font-size: 11.5px;
	color: var(--ink-muted);
}

.plate-converge-line {
	flex: 1;
	height: 1px;
	background: var(--border);
}

.plate-readout {
	background: var(--code-bg);
	color: var(--code-ink);
	border-radius: var(--radius-md);
	padding: 14px 16px;
	font-family: var(--font-mono);
	font-size: 12.5px;
	display: flex;
	flex-direction: column;
	gap: 10px;
}

.plate-readout-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
}

.plate-readout-key {
	color: var(--code-muted);
}

.plate-readout-val {
	color: var(--code-string);
	font-weight: 600;
}

.plate-bar-track {
	height: 7px;
	border-radius: 999px;
	background: rgba(255, 255, 255, 0.1);
	overflow: hidden;
}

.plate-bar-fill {
	height: 100%;
	border-radius: 999px;
	background: var(--code-accent);
	transform-origin: left;
}

/* Landing Sections */
.landing-section {
	padding: 64px 0;
	border-bottom: 1px solid var(--border);
}

.landing-section:last-of-type {
	border-bottom: none;
}

.section-head {
	display: flex;
	align-items: flex-end;
	justify-content: space-between;
	flex-wrap: wrap;
	gap: 16px;
	margin-bottom: 32px;
}

.section-title {
	margin: 0 0 8px;
	font-family: var(--font-display);
	font-size: clamp(1.5rem, 2.6vw, 2rem);
	font-weight: 700;
	letter-spacing: -0.025em;
	color: var(--ink);
	text-wrap: balance;
}

.section-desc {
	margin: 0;
	font-size: 15px;
	color: var(--ink-secondary);
	max-width: 62ch;
}

/* 3-Stage Pipeline Diagram */
.pipeline-grid {
	display: grid;
	grid-template-columns: minmax(0, 1fr) 28px minmax(0, 1fr) 28px minmax(0, 1fr);
	gap: 0;
	align-items: stretch;
}

.pipeline-stage {
	background: var(--surface);
	border: 1px solid var(--border);
	border-radius: var(--radius-md);
	padding: 22px;
	display: flex;
	flex-direction: column;
	gap: 12px;
}

.stage-top {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 10px;
}

.stage-num {
	font-family: var(--font-mono);
	font-size: 12px;
	font-weight: 700;
	color: var(--cobalt);
	background: var(--cobalt-soft);
	border: 1px solid var(--cobalt-border);
	border-radius: var(--radius-pill);
	padding: 2px 9px;
}

.stage-metric {
	font-family: var(--font-mono);
	font-size: 11.5px;
	color: var(--ink-muted);
}

.stage-title {
	margin: 0;
	font-family: var(--font-display);
	font-size: 18px;
	font-weight: 700;
	letter-spacing: -0.02em;
	color: var(--ink);
}

.stage-body {
	margin: 0;
	font-size: 14px;
	line-height: 1.58;
	color: var(--ink-secondary);
	flex: 1;
}

.stage-spec {
	padding: 10px 12px;
	border-radius: var(--radius-sm);
	background: var(--bg);
	border: 1px solid var(--border);
	font-family: var(--font-mono);
	font-size: 11.5px;
	color: var(--ink-secondary);
	line-height: 1.5;
	overflow-x: auto;
}

.pipeline-connector {
	display: flex;
	align-items: center;
	justify-content: center;
	color: var(--ink-muted);
}

/* SDK Switcher */
.sdk-shell {
	background: var(--surface);
	border: 1px solid var(--border);
	border-radius: var(--radius-lg);
	overflow: hidden;
}

.sdk-tabs {
	display: flex;
	flex-wrap: wrap;
	gap: 6px;
	padding: 12px 16px;
	background: var(--surface-recessed);
	border-bottom: 1px solid var(--border);
}

.sdk-tab {
	padding: 7px 12px;
	border-radius: var(--radius-sm);
	border: 1px solid transparent;
	background: transparent;
	font-family: var(--font-sans);
	font-size: 13px;
	font-weight: 500;
	color: var(--ink-secondary);
	cursor: pointer;
	transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease, transform 140ms var(--ease-out);
}

.sdk-tab:active {
	transform: scale(0.97);
}

.sdk-tab[aria-selected="true"] {
	background: var(--surface);
	color: var(--ink);
	font-weight: 600;
	border-color: var(--border-strong);
}

@media (hover: hover) and (pointer: fine) {
	.sdk-tab:hover:not([aria-selected="true"]) {
		color: var(--ink);
		background: rgba(255, 255, 255, 0.55);
	}
}

.sdk-meta-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	flex-wrap: wrap;
	gap: 12px;
	padding: 12px 18px;
	background: var(--code-surface);
	border-bottom: 1px solid var(--code-border);
	color: var(--code-ink);
}

.sdk-meta-info {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 14px;
	font-family: var(--font-mono);
	font-size: 12px;
}

.sdk-endpoint-pill {
	padding: 3px 8px;
	border-radius: 4px;
	background: rgba(122, 167, 255, 0.14);
	color: var(--code-accent);
	font-weight: 600;
}

.sdk-model-label {
	color: var(--code-muted);
}

.sdk-copy-btn {
	display: inline-flex;
	align-items: center;
	gap: 6px;
	padding: 6px 11px;
	border-radius: var(--radius-sm);
	border: 1px solid var(--code-border);
	background: rgba(255, 255, 255, 0.05);
	color: var(--code-ink);
	font-family: var(--font-sans);
	font-size: 12.5px;
	font-weight: 500;
	cursor: pointer;
	transition: background-color 140ms ease, border-color 140ms ease, transform 140ms var(--ease-out);
}

.sdk-copy-btn:active {
	transform: scale(0.97);
}

@media (hover: hover) and (pointer: fine) {
	.sdk-copy-btn:hover {
		background: rgba(255, 255, 255, 0.11);
		border-color: #46546e;
	}
}

.sdk-code-wrap {
	background: var(--code-bg);
	padding: 20px;
	overflow-x: auto;
}

.sdk-code {
	margin: 0;
	font-family: var(--font-mono);
	font-size: 13px;
	line-height: 1.65;
	color: var(--code-ink);
	white-space: pre;
}

/* Provider Matrix Table */
.matrix-wrap {
	background: var(--surface);
	border: 1px solid var(--border);
	border-radius: var(--radius-lg);
	overflow-x: auto;
}

.matrix-table {
	width: 100%;
	border-collapse: collapse;
	text-align: left;
	font-size: 13.5px;
}

.matrix-table th {
	padding: 12px 16px;
	background: var(--surface-recessed);
	border-bottom: 1px solid var(--border);
	font-weight: 600;
	font-size: 12.5px;
	color: var(--ink-secondary);
	white-space: nowrap;
}

.matrix-table td {
	padding: 13px 16px;
	border-bottom: 1px solid var(--border);
	vertical-align: top;
	color: var(--ink);
}

.matrix-table tr:last-child td {
	border-bottom: none;
}

.matrix-provider {
	font-weight: 600;
	color: var(--ink);
	white-space: nowrap;
}

.matrix-route {
	font-family: var(--font-mono);
	font-size: 12.5px;
	color: var(--cobalt);
	white-space: nowrap;
}

.matrix-models {
	font-family: var(--font-mono);
	font-size: 12px;
	color: var(--ink-secondary);
	line-height: 1.55;
}

.schema-tag {
	display: inline-block;
	padding: 2px 8px;
	border-radius: var(--radius-pill);
	font-family: var(--font-mono);
	font-size: 11.5px;
	background: var(--surface-recessed);
	border: 1px solid var(--border);
	color: var(--ink-secondary);
	white-space: nowrap;
}

/* Bottom CTA Band */
.cta-band {
	margin: 24px 0 64px;
	padding: 32px;
	background: var(--surface);
	border: 1px solid var(--border);
	border-radius: var(--radius-lg);
	display: flex;
	align-items: center;
	justify-content: space-between;
	flex-wrap: wrap;
	gap: 20px;
}

.cta-band-title {
	margin: 0 0 6px;
	font-family: var(--font-display);
	font-size: 22px;
	font-weight: 700;
	letter-spacing: -0.02em;
}

.cta-band-desc {
	margin: 0;
	font-size: 14.5px;
	color: var(--ink-secondary);
}

/* ==================== PLAYGROUND WORKBENCH ==================== */

.workbench-header {
	padding: 28px 0 20px;
	display: flex;
	align-items: flex-end;
	justify-content: space-between;
	flex-wrap: wrap;
	gap: 16px;
	border-bottom: 1px solid var(--border);
}

.workbench-title {
	margin: 0 0 4px;
	font-family: var(--font-display);
	font-size: 26px;
	font-weight: 700;
	letter-spacing: -0.025em;
}

.workbench-subtitle {
	margin: 0;
	font-size: 14px;
	color: var(--ink-secondary);
}

/* Segmented Mode Switcher */
.mode-switch {
	display: inline-flex;
	padding: 3px;
	background: var(--surface-recessed);
	border: 1px solid var(--border);
	border-radius: var(--radius-sm);
	gap: 3px;
}

.mode-btn {
	padding: 7px 14px;
	border: none;
	border-radius: 4px;
	background: transparent;
	font-family: var(--font-sans);
	font-size: 13px;
	font-weight: 500;
	color: var(--ink-secondary);
	cursor: pointer;
	transition: background-color 150ms ease, color 150ms ease, transform 140ms var(--ease-out);
}

.mode-btn:active {
	transform: scale(0.97);
}

.mode-btn[aria-pressed="true"] {
	background: var(--surface);
	color: var(--ink);
	font-weight: 600;
	box-shadow: 0 1px 2px rgba(17, 19, 24, 0.08), inset 0 0 0 1px var(--border);
}

/* Presets Bar */
.presets-bar {
	padding: 16px 0;
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 8px;
	border-bottom: 1px solid var(--border);
}

.presets-label {
	font-size: 12.5px;
	font-weight: 600;
	color: var(--ink-muted);
	margin-right: 4px;
}

.preset-pill {
	padding: 6px 12px;
	border-radius: var(--radius-pill);
	border: 1px solid var(--border);
	background: var(--surface);
	color: var(--ink-secondary);
	font-family: var(--font-sans);
	font-size: 12.5px;
	font-weight: 500;
	cursor: pointer;
	transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease, transform 140ms var(--ease-out);
}

.preset-pill:active {
	transform: scale(0.97);
}

.preset-pill.active {
	background: var(--cobalt-soft);
	border-color: var(--cobalt-border);
	color: var(--cobalt);
	font-weight: 600;
}

@media (hover: hover) and (pointer: fine) {
	.preset-pill:hover:not(.active) {
		border-color: var(--border-strong);
		color: var(--ink);
		background: var(--surface-hover);
	}
}

/* Builder Panel */
.workbench-body {
	padding: 22px 0 64px;
	display: flex;
	flex-direction: column;
	gap: 20px;
}

.builder-card {
	background: var(--surface);
	border: 1px solid var(--border);
	border-radius: var(--radius-lg);
	padding: 20px;
	display: flex;
	flex-direction: column;
	gap: 18px;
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
	font-size: 12.5px;
	font-weight: 600;
	color: var(--ink-secondary);
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.field-hint {
	font-weight: 400;
	font-size: 11.5px;
	color: var(--ink-muted);
	font-family: var(--font-mono);
}

.input, .select, .textarea {
	width: 100%;
	font-family: var(--font-sans);
	font-size: 14px;
	color: var(--ink);
	background: var(--bg);
	border: 1px solid var(--border);
	border-radius: var(--radius-sm);
	padding: 9px 12px;
	transition: border-color 140ms ease, background-color 140ms ease;
}

.input:focus, .select:focus, .textarea:focus {
	background: var(--surface);
	border-color: var(--cobalt);
	outline: none;
	box-shadow: 0 0 0 3px rgba(29, 78, 216, 0.12);
}

.textarea {
	min-height: 92px;
	resize: vertical;
	line-height: 1.5;
}

.prompts-grid {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 16px;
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
	border-top: 1px solid var(--border);
}

.action-left {
	display: flex;
	align-items: center;
	gap: 12px;
}

.action-right {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 8px;
}

.kbd-hint {
	font-family: var(--font-mono);
	font-size: 11.5px;
	color: var(--ink-muted);
}

/* Results Area */
.results-stack {
	display: flex;
	flex-direction: column;
	gap: 16px;
}

.verdict-banner {
	display: flex;
	align-items: center;
	justify-content: space-between;
	flex-wrap: wrap;
	gap: 16px;
	padding: 16px 20px;
	border-radius: var(--radius-md);
	border: 1px solid var(--border);
	background: var(--surface);
	transition: background-color 200ms var(--ease-out), border-color 200ms var(--ease-out);
}

.verdict-banner.match {
	background: var(--emerald-soft);
	border-color: var(--emerald-border);
}

.verdict-banner.distinct {
	background: var(--vermilion-soft);
	border-color: var(--vermilion-border);
}

.verdict-banner.single {
	background: var(--cobalt-soft);
	border-color: var(--cobalt-border);
}

.verdict-banner.error {
	background: var(--vermilion-soft);
	border-color: var(--vermilion-border);
}

.verdict-main {
	display: flex;
	align-items: center;
	gap: 12px;
}

.verdict-icon {
	width: 32px;
	height: 32px;
	border-radius: 50%;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}

.verdict-banner.match .verdict-icon {
	background: rgba(15, 118, 110, 0.14);
	color: var(--emerald);
}

.verdict-banner.distinct .verdict-icon,
.verdict-banner.error .verdict-icon {
	background: rgba(190, 18, 60, 0.12);
	color: var(--vermilion);
}

.verdict-banner.single .verdict-icon {
	background: rgba(29, 78, 216, 0.12);
	color: var(--cobalt);
}

.verdict-title {
	margin: 0;
	font-family: var(--font-display);
	font-size: 17px;
	font-weight: 700;
	letter-spacing: -0.015em;
	color: var(--ink);
}

.verdict-sub {
	margin: 2px 0 0;
	font-size: 13px;
	color: var(--ink-secondary);
}

.verdict-seeds {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 8px;
	font-family: var(--font-mono);
	font-size: 12px;
}

.seed-chip {
	padding: 4px 10px;
	border-radius: var(--radius-sm);
	background: rgba(255, 255, 255, 0.85);
	border: 1px solid var(--border);
	color: var(--ink);
}

/* Telemetry Strip */
.telemetry-panel {
	background: var(--surface);
	border: 1px solid var(--border);
	border-radius: var(--radius-md);
	overflow: hidden;
}

.telemetry-head {
	padding: 10px 16px;
	background: var(--surface-recessed);
	border-bottom: 1px solid var(--border);
	display: flex;
	align-items: center;
	justify-content: space-between;
	font-size: 12.5px;
	font-weight: 600;
	color: var(--ink-secondary);
}

.telemetry-rows {
	display: flex;
	flex-direction: column;
}

.telemetry-row {
	display: grid;
	grid-template-columns: 72px repeat(5, minmax(0, 1fr));
	gap: 12px;
	padding: 12px 16px;
	border-bottom: 1px solid var(--border);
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
	color: var(--ink-muted);
}

.telemetry-val {
	font-family: var(--font-mono);
	font-size: 12.5px;
	font-weight: 600;
	color: var(--ink);
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.tier-badge {
	display: inline-block;
	width: fit-content;
	padding: 1px 7px;
	border-radius: 4px;
	font-size: 11.5px;
	font-weight: 600;
}

.tier-exact {
	background: var(--emerald-soft);
	color: var(--emerald);
	border: 1px solid var(--emerald-border);
}

.tier-lsh {
	background: var(--cobalt-soft);
	color: var(--cobalt);
	border: 1px solid var(--cobalt-border);
}

.tier-new, .tier-stateless {
	background: var(--amber-soft);
	color: var(--amber);
	border: 1px solid var(--amber-border);
}

/* Visual Answer + JSON Grid */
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
	border: 1px solid var(--border);
	border-radius: var(--radius-md);
	overflow: hidden;
	display: flex;
	flex-direction: column;
}

.output-head {
	padding: 11px 16px;
	background: var(--surface-recessed);
	border-bottom: 1px solid var(--border);
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 10px;
}

.output-title {
	font-size: 13px;
	font-weight: 600;
	color: var(--ink);
	display: flex;
	align-items: center;
	gap: 8px;
}

.output-latency {
	font-family: var(--font-mono);
	font-size: 11.5px;
	color: var(--ink-muted);
}

.visual-body {
	padding: 16px;
	border-bottom: 1px solid var(--border);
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
	font-size: 13px;
}

.prob-label {
	font-weight: 500;
	color: var(--ink);
	display: inline-flex;
	align-items: center;
	gap: 6px;
}

.prob-winner {
	font-family: var(--font-mono);
	font-size: 10.5px;
	font-weight: 700;
	color: var(--emerald);
	background: var(--emerald-soft);
	border: 1px solid var(--emerald-border);
	padding: 1px 6px;
	border-radius: 4px;
}

.prob-num {
	font-family: var(--font-mono);
	font-size: 12.5px;
	font-weight: 600;
	color: var(--ink-secondary);
}

.prob-track {
	height: 9px;
	border-radius: 999px;
	background: var(--surface-recessed);
	overflow: hidden;
}

.prob-fill {
	height: 100%;
	border-radius: 999px;
	background: var(--cobalt);
	transform-origin: left;
	transform: scaleX(0);
	transition: transform 320ms var(--ease-out);
}

.prob-fill.winner {
	background: var(--emerald);
}

/* Locate span highlight box */
.locate-box {
	padding: 12px 14px;
	border-radius: var(--radius-sm);
	background: var(--bg);
	border: 1px solid var(--border);
	font-size: 13.5px;
	line-height: 1.65;
	color: var(--ink);
}

.locate-mark {
	background: rgba(29, 78, 216, 0.14);
	color: var(--ink);
	border-bottom: 2px solid var(--cobalt);
	padding: 1px 2px;
	border-radius: 2px;
}

.locate-meta {
	margin-top: 8px;
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
	font-family: var(--font-mono);
	font-size: 11.5px;
	color: var(--ink-muted);
}

/* Bounding box reticle visual */
.bbox-stage {
	display: grid;
	grid-template-columns: 160px minmax(0, 1fr);
	gap: 16px;
	align-items: center;
}

.bbox-canvas {
	position: relative;
	width: 160px;
	height: 120px;
	background: var(--bg);
	border: 1px solid var(--border-strong);
	border-radius: var(--radius-sm);
	overflow: hidden;
}

.bbox-rect {
	position: absolute;
	border: 2px solid var(--cobalt);
	background: rgba(29, 78, 216, 0.12);
	border-radius: 2px;
	transition: top 260ms var(--ease-out), left 260ms var(--ease-out), width 260ms var(--ease-out), height 260ms var(--ease-out);
}

.bbox-coords {
	font-family: var(--font-mono);
	font-size: 12px;
	color: var(--ink-secondary);
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 6px 12px;
}

/* Raw JSON block */
.json-wrap {
	background: var(--code-bg);
	color: var(--code-ink);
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
	color: var(--code-muted);
}

.json-pre {
	margin: 0;
	font-family: var(--font-mono);
	font-size: 12px;
	line-height: 1.55;
	white-space: pre-wrap;
	word-break: break-word;
	color: var(--code-ink);
}

/* Footer */
.site-footer {
	margin-top: auto;
	border-top: 1px solid var(--border);
	background: var(--surface);
}

.footer-inner {
	max-width: 1180px;
	margin: 0 auto;
	padding: 20px 24px;
	display: flex;
	align-items: center;
	justify-content: space-between;
	flex-wrap: wrap;
	gap: 12px;
	font-size: 13px;
	color: var(--ink-muted);
}

.footer-links {
	display: flex;
	align-items: center;
	gap: 18px;
}

.footer-links a {
	color: var(--ink-secondary);
	transition: color 140ms ease;
}

@media (hover: hover) and (pointer: fine) {
	.footer-links a:hover {
		color: var(--cobalt);
	}
}

/* Responsive */
@media (max-width: 960px) {
	.hero-section {
		grid-template-columns: minmax(0, 1fr);
		gap: 32px;
		padding: 36px 0 44px;
	}
	.pipeline-grid {
		grid-template-columns: minmax(0, 1fr);
		gap: 12px;
	}
	.pipeline-connector {
		transform: rotate(90deg);
		height: 24px;
	}
	.config-grid {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
	.telemetry-row {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
}

@media (max-width: 720px) {
	.nav-inner {
		padding: 0 16px;
	}
	.page-main {
		padding: 0 16px;
	}
	.status-chip {
		display: none;
	}
	.prompts-grid,
	.outputs-grid {
		grid-template-columns: minmax(0, 1fr);
	}
	.config-grid {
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

const BRAND_SVG = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
	<path d="M2 8h2.2l1.8-4.5L8.2 12.5 10.4 6 11.8 8H14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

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
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet" />
<style>${SHARED_CSS}</style>
</head>
<body>
<header class="site-header">
	<div class="nav-inner">
		<a class="brand" href="/">
			<span class="brand-mark">${BRAND_SVG}</span>
			<span>vibes<span class="brand-dot">.</span>api</span>
		</a>
		<nav class="nav-links" aria-label="Primary">
			<a class="nav-link${opts.activeNav === "overview" ? " active" : ""}" href="/">Overview</a>
			<a class="nav-link${opts.activeNav === "playground" ? " active" : ""}" href="/playground">Playground</a>
			<a class="nav-link" href="/v1/models">Models JSON</a>
		</nav>
		<div class="nav-right">
			<span class="status-chip"><span class="status-dot" aria-hidden="true"></span>0ms LLM / Edge KV</span>
		</div>
	</div>
</header>
<main class="page-main">
${opts.body}
</main>
<footer class="site-footer">
	<div class="footer-inner">
		<span>vibes.api, deterministic Decisions API at vibes.anaskhan.me. Zero auth, zero LLMs, pure vibes.</span>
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
