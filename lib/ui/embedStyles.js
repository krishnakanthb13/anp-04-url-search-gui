/**
 * Pure CSS generator for the URL-Search GUI embed (Peek Viewer and Full Screen).
 * Implements 8 selectable themes (4 light + 4 dark) layered over Amplenote theme
 * variables, plus fluid narrow/medium/wide layouts and accessibility polish.
 */

/**
 * Sanitizes CSS custom property declarations from `app.context.getStyleProperties()`
 * so they cannot close a `<style>` tag.
 * @param {string} [styleProperties=""] - Raw CSS custom properties string.
 * @returns {string} Safe CSS declarations.
 */
export function sanitizeStyleProperties(styleProperties = "") {
    if (typeof styleProperties !== "string") return "";
    return styleProperties.replace(/<\/style/gi, "");
}

/**
 * Builds the stylesheet for the Search GUI embed, including 4 light and 4 dark
 * themes, responsive breakpoints, micro-interactions, and accessibility focus rings.
 * @param {string} [styleProperties=""] - CSS custom properties from `getStyleProperties()`.
 * @returns {string} Complete CSS stylesheet contents.
 */
export function buildEmbedStyles(styleProperties = "") {
    const safeThemeVars = sanitizeStyleProperties(styleProperties);
    return `
:root {
    --usg-bg: var(--color-background, #f4f7f9);
    --usg-surface: var(--color-surface, #ffffff);
    --usg-surface-alt: var(--color-surface-secondary, #f0f5f5);
    --usg-surface-elevated: var(--color-surface, #ffffff);
    --usg-border: var(--color-border, #d8e2e6);
    --usg-text: var(--color-text-high-contrast, #0f292e);
    --usg-muted: var(--color-text-low-contrast, #4b6369);
    --usg-primary: var(--color-accent, #0d9488);
    --usg-primary-hover: #0f766e;
    --usg-primary-soft: rgba(13, 148, 136, 0.12);
    --usg-primary-border: rgba(13, 148, 136, 0.35);
    --usg-cta: #ea580c;
    --usg-cta-hover: #c2410c;
    --usg-cta-text: #ffffff;
    --usg-accent-text: #ffffff;
    --usg-inc-bg: rgba(13, 148, 136, 0.12);
    --usg-inc-fg: #0f766e;
    --usg-inc-border: rgba(13, 148, 136, 0.38);
    --usg-exc-bg: rgba(220, 38, 38, 0.1);
    --usg-exc-fg: #b91c1c;
    --usg-exc-border: rgba(220, 38, 38, 0.35);
    --usg-warn-bg: rgba(217, 119, 6, 0.12);
    --usg-warn-fg: #92400e;
    --usg-warn-border: rgba(217, 119, 6, 0.35);
    --usg-shadow-sm: 0 1px 2px rgba(15, 41, 46, 0.05);
    --usg-shadow-md: 0 6px 20px rgba(15, 41, 46, 0.07);
    --usg-radius: 12px;
    --usg-radius-sm: 8px;
    --usg-font-sans: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    --usg-font-mono: "Fira Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    ${safeThemeVars}
}

@media (prefers-color-scheme: dark) {
    :root:not([data-theme^="light-"]) {
        --usg-bg: var(--color-background, #0b1218);
        --usg-surface: var(--color-surface, #111b24);
        --usg-surface-alt: var(--color-surface-secondary, #172430);
        --usg-surface-elevated: #15212c;
        --usg-border: var(--color-border, #253646);
        --usg-text: var(--color-text-high-contrast, #e6f4f1);
        --usg-muted: var(--color-text-low-contrast, #94adb5);
        --usg-primary: var(--color-accent, #14b8a6);
        --usg-primary-hover: #2dd4bf;
        --usg-primary-soft: rgba(20, 184, 166, 0.16);
        --usg-primary-border: rgba(20, 184, 166, 0.4);
        --usg-inc-bg: rgba(20, 184, 166, 0.18);
        --usg-inc-fg: #5eead4;
        --usg-inc-border: rgba(20, 184, 166, 0.42);
        --usg-exc-bg: rgba(248, 113, 113, 0.15);
        --usg-exc-fg: #fca5a5;
        --usg-exc-border: rgba(248, 113, 113, 0.4);
        --usg-warn-bg: rgba(251, 191, 36, 0.14);
        --usg-warn-fg: #fcd34d;
        --usg-warn-border: rgba(251, 191, 36, 0.38);
        --usg-shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.25);
        --usg-shadow-md: 0 8px 24px rgba(0, 0, 0, 0.35);
    }
}

/* 4 Light Themes */
:root[data-theme="light-teal"] {
    --usg-bg: #f0fdfa;
    --usg-surface: #ffffff;
    --usg-surface-alt: #e6f7f5;
    --usg-surface-elevated: #ffffff;
    --usg-border: #cce8e4;
    --usg-text: #0f292e;
    --usg-muted: #426469;
    --usg-primary: #0d9488;
    --usg-primary-hover: #0f766e;
    --usg-primary-soft: rgba(13, 148, 136, 0.12);
    --usg-primary-border: rgba(13, 148, 136, 0.38);
    --usg-cta: #ea580c;
    --usg-cta-hover: #c2410c;
    --usg-inc-bg: rgba(13, 148, 136, 0.12);
    --usg-inc-fg: #0f766e;
    --usg-inc-border: rgba(13, 148, 136, 0.38);
    --usg-exc-bg: rgba(220, 38, 38, 0.1);
    --usg-exc-fg: #b91c1c;
    --usg-exc-border: rgba(220, 38, 38, 0.35);
    --usg-warn-bg: rgba(217, 119, 6, 0.12);
    --usg-warn-fg: #92400e;
    --usg-warn-border: rgba(217, 119, 6, 0.35);
}

:root[data-theme="light-ocean"] {
    --usg-bg: #eff6ff;
    --usg-surface: #ffffff;
    --usg-surface-alt: #e8effc;
    --usg-surface-elevated: #ffffff;
    --usg-border: #cddbf3;
    --usg-text: #0f172a;
    --usg-muted: #475569;
    --usg-primary: #2563eb;
    --usg-primary-hover: #1d4ed8;
    --usg-primary-soft: rgba(37, 99, 235, 0.11);
    --usg-primary-border: rgba(37, 99, 235, 0.36);
    --usg-cta: #e11d48;
    --usg-cta-hover: #be123c;
    --usg-inc-bg: rgba(37, 99, 235, 0.12);
    --usg-inc-fg: #1d4ed8;
    --usg-inc-border: rgba(37, 99, 235, 0.35);
    --usg-exc-bg: rgba(220, 38, 38, 0.1);
    --usg-exc-fg: #b91c1c;
    --usg-exc-border: rgba(220, 38, 38, 0.35);
    --usg-warn-bg: rgba(217, 119, 6, 0.12);
    --usg-warn-fg: #92400e;
    --usg-warn-border: rgba(217, 119, 6, 0.35);
}

:root[data-theme="light-paper"] {
    --usg-bg: #faf6ef;
    --usg-surface: #fffdf9;
    --usg-surface-alt: #f3ece0;
    --usg-surface-elevated: #fffdf9;
    --usg-border: #e3d7c3;
    --usg-text: #292018;
    --usg-muted: #665848;
    --usg-primary: #b45309;
    --usg-primary-hover: #92400e;
    --usg-primary-soft: rgba(180, 83, 9, 0.11);
    --usg-primary-border: rgba(180, 83, 9, 0.36);
    --usg-cta: #0f766e;
    --usg-cta-hover: #115e59;
    --usg-inc-bg: rgba(15, 118, 110, 0.12);
    --usg-inc-fg: #0f766e;
    --usg-inc-border: rgba(15, 118, 110, 0.35);
    --usg-exc-bg: rgba(185, 28, 28, 0.1);
    --usg-exc-fg: #991b1b;
    --usg-exc-border: rgba(185, 28, 28, 0.35);
    --usg-warn-bg: rgba(217, 119, 6, 0.14);
    --usg-warn-fg: #92400e;
    --usg-warn-border: rgba(217, 119, 6, 0.35);
}

:root[data-theme="light-lavender"] {
    --usg-bg: #f5f3ff;
    --usg-surface: #ffffff;
    --usg-surface-alt: #ede9fe;
    --usg-surface-elevated: #ffffff;
    --usg-border: #d8cff8;
    --usg-text: #1e1b4b;
    --usg-muted: #524c7a;
    --usg-primary: #6d28d9;
    --usg-primary-hover: #5b21b6;
    --usg-primary-soft: rgba(109, 40, 217, 0.11);
    --usg-primary-border: rgba(109, 40, 217, 0.35);
    --usg-cta: #059669;
    --usg-cta-hover: #047857;
    --usg-inc-bg: rgba(109, 40, 217, 0.12);
    --usg-inc-fg: #5b21b6;
    --usg-inc-border: rgba(109, 40, 217, 0.35);
    --usg-exc-bg: rgba(220, 38, 38, 0.1);
    --usg-exc-fg: #b91c1c;
    --usg-exc-border: rgba(220, 38, 38, 0.35);
    --usg-warn-bg: rgba(217, 119, 6, 0.12);
    --usg-warn-fg: #92400e;
    --usg-warn-border: rgba(217, 119, 6, 0.35);
}

/* 4 Dark Themes */
:root[data-theme="dark-midnight"] {
    --usg-bg: #0b1218;
    --usg-surface: #111b24;
    --usg-surface-alt: #172430;
    --usg-surface-elevated: #15212c;
    --usg-border: #253646;
    --usg-text: #e6f4f1;
    --usg-muted: #94adb5;
    --usg-primary: #14b8a6;
    --usg-primary-hover: #2dd4bf;
    --usg-primary-soft: rgba(20, 184, 166, 0.16);
    --usg-primary-border: rgba(20, 184, 166, 0.42);
    --usg-cta: #f97316;
    --usg-cta-hover: #ea580c;
    --usg-inc-bg: rgba(20, 184, 166, 0.18);
    --usg-inc-fg: #5eead4;
    --usg-inc-border: rgba(20, 184, 166, 0.42);
    --usg-exc-bg: rgba(248, 113, 113, 0.15);
    --usg-exc-fg: #fca5a5;
    --usg-exc-border: rgba(248, 113, 113, 0.4);
    --usg-warn-bg: rgba(251, 191, 36, 0.14);
    --usg-warn-fg: #fcd34d;
    --usg-warn-border: rgba(251, 191, 36, 0.38);
    --usg-shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
    --usg-shadow-md: 0 8px 24px rgba(0, 0, 0, 0.4);
}

:root[data-theme="dark-obsidian"] {
    --usg-bg: #0d0f12;
    --usg-surface: #161a20;
    --usg-surface-alt: #1f252e;
    --usg-surface-elevated: #1b2028;
    --usg-border: #2d3542;
    --usg-text: #f3f4f6;
    --usg-muted: #9ca3af;
    --usg-primary: #f59e0b;
    --usg-primary-hover: #fbbf24;
    --usg-primary-soft: rgba(245, 158, 11, 0.16);
    --usg-primary-border: rgba(245, 158, 11, 0.42);
    --usg-cta: #0891b2;
    --usg-cta-hover: #0e7490;
    --usg-accent-text: #111827;
    --usg-inc-bg: rgba(245, 158, 11, 0.18);
    --usg-inc-fg: #fcd34d;
    --usg-inc-border: rgba(245, 158, 11, 0.42);
    --usg-exc-bg: rgba(248, 113, 113, 0.15);
    --usg-exc-fg: #fca5a5;
    --usg-exc-border: rgba(248, 113, 113, 0.4);
    --usg-warn-bg: rgba(251, 191, 36, 0.14);
    --usg-warn-fg: #fde68a;
    --usg-warn-border: rgba(251, 191, 36, 0.38);
    --usg-shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.35);
    --usg-shadow-md: 0 8px 24px rgba(0, 0, 0, 0.45);
}

:root[data-theme="dark-nord"] {
    --usg-bg: #0f172a;
    --usg-surface: #162033;
    --usg-surface-alt: #1e293b;
    --usg-surface-elevated: #19253a;
    --usg-border: #30415c;
    --usg-text: #e2e8f0;
    --usg-muted: #94a3b8;
    --usg-primary: #38bdf8;
    --usg-primary-hover: #7dd3fc;
    --usg-primary-soft: rgba(56, 189, 248, 0.16);
    --usg-primary-border: rgba(56, 189, 248, 0.42);
    --usg-cta: #f43f5e;
    --usg-cta-hover: #e11d48;
    --usg-accent-text: #082f49;
    --usg-inc-bg: rgba(56, 189, 248, 0.18);
    --usg-inc-fg: #7dd3fc;
    --usg-inc-border: rgba(56, 189, 248, 0.42);
    --usg-exc-bg: rgba(248, 113, 113, 0.16);
    --usg-exc-fg: #fca5a5;
    --usg-exc-border: rgba(248, 113, 113, 0.4);
    --usg-warn-bg: rgba(251, 191, 36, 0.14);
    --usg-warn-fg: #fcd34d;
    --usg-warn-border: rgba(251, 191, 36, 0.38);
    --usg-shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
    --usg-shadow-md: 0 8px 24px rgba(0, 0, 0, 0.42);
}

:root[data-theme="dark-forest"] {
    --usg-bg: #08120e;
    --usg-surface: #0f1f19;
    --usg-surface-alt: #162b23;
    --usg-surface-elevated: #13251e;
    --usg-border: #254437;
    --usg-text: #e6f5ee;
    --usg-muted: #8fb4a4;
    --usg-primary: #10b981;
    --usg-primary-hover: #34d399;
    --usg-primary-soft: rgba(16, 185, 129, 0.17);
    --usg-primary-border: rgba(16, 185, 129, 0.42);
    --usg-cta: #d97706;
    --usg-cta-hover: #b45309;
    --usg-accent-text: #052e16;
    --usg-inc-bg: rgba(16, 185, 129, 0.18);
    --usg-inc-fg: #6ee7b7;
    --usg-inc-border: rgba(16, 185, 129, 0.42);
    --usg-exc-bg: rgba(248, 113, 113, 0.15);
    --usg-exc-fg: #fca5a5;
    --usg-exc-border: rgba(248, 113, 113, 0.4);
    --usg-warn-bg: rgba(251, 191, 36, 0.14);
    --usg-warn-fg: #fcd34d;
    --usg-warn-border: rgba(251, 191, 36, 0.38);
    --usg-shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.32);
    --usg-shadow-md: 0 8px 24px rgba(0, 0, 0, 0.42);
}

* {
    box-sizing: border-box;
}

html,
body {
    margin: 0;
    padding: 0;
    overflow-x: hidden;
}

body {
    padding: 16px;
    font-family: var(--usg-font-sans);
    font-size: 13px;
    line-height: 1.48;
    color: var(--usg-text);
    background:
        radial-gradient(circle at top right, var(--usg-primary-soft), transparent 46%),
        var(--usg-bg);
    transition: background-color 200ms ease, color 200ms ease;
}

.usg-shell {
    width: 100%;
    max-width: 1280px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 14px;
    container-type: inline-size;
}

/* Header */
.usg-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 14px 16px;
    background: var(--usg-surface);
    border: 1px solid var(--usg-border);
    border-radius: var(--usg-radius);
    box-shadow: var(--usg-shadow-sm);
}

.usg-brand {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
}

.usg-brand-icon {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, var(--usg-primary), var(--usg-primary-hover));
    color: var(--usg-accent-text);
    flex-shrink: 0;
    box-shadow: 0 3px 10px var(--usg-primary-soft);
}

.usg-title-wrap {
    min-width: 0;
}

.usg-title-row {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
}

.usg-title-wrap h1 {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: -0.01em;
}

.usg-title-wrap p {
    margin: 2px 0 0;
    font-size: 12px;
    color: var(--usg-muted);
}

.usg-header-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 7px;
}

/* Adaptive Responsive Grid — one column by default, two when the embed itself is wide.
   Container queries key off the embed's own width (not the host viewport), so a
   narrow Peek sidebar stays single-column even on a wide monitor. */
.usg-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
    align-items: start;
}

.usg-builder-col,
.usg-preview-col {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
}

@container (min-width: 720px) {
    .usg-layout {
        grid-template-columns: minmax(0, 1.45fr) minmax(320px, 0.95fr);
        align-items: start;
    }

    .usg-preview-col {
        position: sticky;
        top: 14px;
    }
}

@container (max-width: 719px) {
    .usg-layout {
        grid-template-columns: minmax(0, 1fr);
    }

    .usg-preview-col {
        position: static;
    }
}

/* Fallback for hosts without container query support: drive the grid from the
   viewport but keep the Peek sidebar conservative (single column under 1100px). */
@supports not (container-type: inline-size) {
    @media (min-width: 900px) {
        .usg-layout {
            grid-template-columns: minmax(0, 1.45fr) minmax(330px, 0.95fr);
        }

        .usg-preview-col {
            position: sticky;
            top: 14px;
        }
    }

    @media (min-width: 1100px) {
        body[data-view="peek"] .usg-layout {
            grid-template-columns: minmax(0, 1.35fr) minmax(310px, 0.95fr);
        }
    }
}

/* Builder Toolbar (Collapse / Expand All) */
.usg-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
    padding: 8px 12px;
    background: var(--usg-surface);
    border: 1px solid var(--usg-border);
    border-radius: var(--usg-radius-sm);
}

.usg-toolbar-label {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--usg-muted);
}

.usg-toolbar-actions {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
}

/* Presets Bar */
.usg-presets-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
}

.usg-preset-btn {
    border: 1px dashed var(--usg-border);
    background: var(--usg-surface-alt);
    color: var(--usg-text);
    border-radius: 999px;
    padding: 3px 9px;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    transition: border-color 140ms ease, background-color 140ms ease;
}

.usg-preset-btn:hover {
    border-color: var(--usg-primary);
    border-style: solid;
    background: var(--usg-primary-soft);
}

/* Cards & Accordions */
.usg-card {
    background: var(--usg-surface);
    border: 1px solid var(--usg-border);
    border-radius: var(--usg-radius);
    padding: 13px 15px;
    display: flex;
    flex-direction: column;
    gap: 11px;
    box-shadow: var(--usg-shadow-sm);
    transition: opacity 180ms ease, border-color 180ms ease, box-shadow 180ms ease;
    min-width: 0;
}

.usg-card-accent {
    background: var(--usg-surface-elevated);
    border-color: var(--usg-primary-border);
    box-shadow: var(--usg-shadow-md);
}

.usg-card.is-dimmed,
.usg-card.is-disabled {
    opacity: 0.56;
    background: var(--usg-surface-alt);
}

.usg-card.is-disabled .usg-card-icon {
    color: var(--usg-muted);
}

.usg-card.is-disabled .usg-card-body,
.usg-card.is-disabled .usg-toggle {
    pointer-events: none;
}

.usg-card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
}

.usg-card-title-group {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    min-width: 0;
}

.usg-card-icon {
    color: var(--usg-primary);
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
}

.usg-card-title {
    margin: 0;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: -0.005em;
}

.usg-card-controls {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
}

.usg-collapse-btn {
    border: 1px solid var(--usg-border);
    background: var(--usg-surface-alt);
    color: var(--usg-muted);
    border-radius: 7px;
    width: 26px;
    height: 26px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background-color 150ms ease, color 150ms ease, transform 150ms ease;
}

.usg-collapse-btn:hover {
    color: var(--usg-text);
    border-color: var(--usg-primary);
}

.usg-collapse-btn svg {
    transition: transform 180ms ease;
}

.usg-card.is-collapsed .usg-collapse-btn svg {
    transform: rotate(-90deg);
}

.usg-card-body {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.usg-card.is-collapsed .usg-card-body {
    display: none;
}

/* Badges */
.usg-badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 11px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    padding: 2px 9px;
    border-radius: 999px;
    background: var(--usg-surface-alt);
    color: var(--usg-muted);
    border: 1px solid var(--usg-border);
    white-space: nowrap;
}

.usg-badge.is-primary {
    background: var(--usg-primary-soft);
    color: var(--usg-inc-fg);
    border-color: var(--usg-primary-border);
}

.usg-badge.is-warn {
    background: var(--usg-warn-bg);
    color: var(--usg-warn-fg);
    border-color: var(--usg-warn-border);
}

.usg-status-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--usg-muted);
}

.usg-badge.is-primary .usg-status-dot {
    background: var(--usg-primary);
}

.usg-badge.is-warn .usg-status-dot {
    background: #d97706;
}

/* Mode Tabs */
.usg-segmented {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 6px;
    padding: 4px;
    background: var(--usg-surface-alt);
    border: 1px solid var(--usg-border);
    border-radius: 10px;
}

.usg-mode-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--usg-muted);
    border-radius: 7px;
    padding: 8px 8px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    min-height: 34px;
    transition: background-color 160ms ease, color 160ms ease, border-color 160ms ease, box-shadow 160ms ease;
}

.usg-mode-btn:hover {
    color: var(--usg-text);
    background: var(--usg-surface);
}

.usg-mode-btn.is-active {
    background: var(--usg-primary);
    color: var(--usg-accent-text);
    border-color: var(--usg-primary);
    box-shadow: 0 2px 8px var(--usg-primary-soft);
}

/* Active Filters Strip */
.usg-active-summary {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding-top: 4px;
    border-top: 1px dashed var(--usg-border);
}

.usg-active-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11px;
    font-weight: 600;
    color: var(--usg-muted);
}

/* Buttons & Inputs */
.usg-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    border: 1px solid var(--usg-border);
    background: var(--usg-surface);
    color: var(--usg-text);
    border-radius: var(--usg-radius-sm);
    padding: 7px 11px;
    min-height: 34px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 150ms ease, border-color 150ms ease, transform 120ms ease, opacity 150ms ease;
}

.usg-btn:hover:not(:disabled) {
    border-color: var(--usg-primary);
    background: var(--usg-surface-alt);
}

.usg-btn:active:not(:disabled) {
    transform: translateY(1px);
}

.usg-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
}

.usg-btn-primary {
    background: var(--usg-cta);
    color: var(--usg-cta-text);
    border-color: var(--usg-cta);
    box-shadow: 0 2px 8px rgba(234, 88, 12, 0.25);
}

.usg-btn-primary:hover:not(:disabled) {
    background: var(--usg-cta-hover);
    border-color: var(--usg-cta-hover);
}

.usg-btn-teal {
    background: var(--usg-primary);
    color: var(--usg-accent-text);
    border-color: var(--usg-primary);
}

.usg-btn-teal:hover:not(:disabled) {
    background: var(--usg-primary-hover);
    border-color: var(--usg-primary-hover);
}

.usg-btn-sm {
    min-height: 28px;
    padding: 4px 8px;
    font-size: 11px;
}

.usg-input {
    width: 100%;
    min-height: 34px;
    padding: 7px 10px;
    border: 1px solid var(--usg-border);
    border-radius: var(--usg-radius-sm);
    background: var(--usg-surface);
    color: var(--usg-text);
    font-size: 12px;
    font-family: inherit;
    transition: border-color 150ms ease, box-shadow 150ms ease;
}

.usg-input:focus {
    outline: none;
    border-color: var(--usg-primary);
    box-shadow: 0 0 0 3px var(--usg-primary-soft);
}

.usg-btn:focus-visible,
.usg-mode-btn:focus-visible,
.usg-preset-btn:focus-visible,
.usg-mini-toggle:focus-visible,
.usg-collapse-btn:focus-visible,
.usg-op-btn:focus-visible,
.usg-chip-remove:focus-visible,
.usg-url-link:focus-visible,
input[type="checkbox"]:focus-visible {
    outline: 2px solid var(--usg-primary);
    outline-offset: 2px;
}

.usg-inline-row {
    display: flex;
    gap: 6px;
    align-items: center;
}

.usg-two-col {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
}

.usg-field-label {
    display: block;
    font-size: 11px;
    font-weight: 600;
    color: var(--usg-muted);
    margin-bottom: 4px;
}

/* Categorized Group Chips */
.usg-group-cats {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
}

.usg-group-cat {
    padding: 8px 10px;
    border: 1px solid var(--usg-border);
    border-radius: var(--usg-radius-sm);
    background: var(--usg-surface-alt);
}

.usg-group-cat-title {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--usg-muted);
    margin-bottom: 6px;
}

.usg-group-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
}

.usg-group-pill {
    display: inline-flex;
    align-items: center;
    border: 1px solid var(--usg-border);
    background: var(--usg-surface);
    border-radius: 7px;
    overflow: hidden;
    font-size: 11px;
    transition: border-color 140ms ease, background-color 140ms ease;
}

.usg-group-pill.is-inc {
    border-color: var(--usg-inc-border);
    background: var(--usg-inc-bg);
}

.usg-group-pill.is-exc {
    border-color: var(--usg-exc-border);
    background: var(--usg-exc-bg);
}

.usg-group-name {
    padding: 4px 7px;
    font-weight: 500;
}

.usg-mini-toggle {
    border: none;
    border-left: 1px solid var(--usg-border);
    background: transparent;
    color: var(--usg-muted);
    padding: 4px 7px;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
    transition: background-color 140ms ease, color 140ms ease;
}

.usg-mini-toggle:hover {
    background: var(--usg-surface-alt);
    color: var(--usg-text);
}

.usg-mini-toggle.is-inc-active {
    background: var(--usg-inc-fg);
    color: #ffffff;
}

.usg-mini-toggle.is-exc-active {
    background: var(--usg-exc-fg);
    color: #ffffff;
}

/* Chips & Pickers */
.usg-chip-list {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    min-height: 24px;
    align-items: center;
}

.usg-chip {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 9px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 600;
    border: 1px solid var(--usg-border);
    background: var(--usg-surface);
    max-width: 100%;
    overflow-wrap: anywhere;
}

.usg-chip.is-inc {
    background: var(--usg-inc-bg);
    color: var(--usg-inc-fg);
    border-color: var(--usg-inc-border);
}

.usg-chip.is-exc {
    background: var(--usg-exc-bg);
    color: var(--usg-exc-fg);
    border-color: var(--usg-exc-border);
}

.usg-chip-remove {
    border: none;
    background: transparent;
    color: inherit;
    cursor: pointer;
    font-weight: 700;
    padding: 0 2px;
    line-height: 1;
    border-radius: 999px;
}

.usg-picker-list {
    max-height: 160px;
    overflow-y: auto;
    border: 1px solid var(--usg-border);
    border-radius: var(--usg-radius-sm);
    background: var(--usg-surface);
}

.usg-picker-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 6px 9px;
    border-bottom: 1px solid var(--usg-border);
    font-size: 12px;
    transition: background-color 120ms ease;
}

.usg-picker-row:hover {
    background: var(--usg-surface-alt);
}

.usg-picker-row:last-child {
    border-bottom: none;
}

.usg-picker-label {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.usg-color-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
}

.usg-picker-actions {
    display: inline-flex;
    gap: 4px;
    flex-shrink: 0;
}

/* Keyword Operators & Toggles */
.usg-op-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
}

.usg-op-btn {
    border: 1px solid var(--usg-border);
    background: var(--usg-surface-alt);
    color: var(--usg-text);
    border-radius: 6px;
    padding: 4px 8px;
    font-size: 11px;
    font-family: var(--usg-font-mono);
    font-weight: 600;
    cursor: pointer;
    transition: border-color 140ms ease, background-color 140ms ease;
}

.usg-op-btn:hover {
    border-color: var(--usg-primary);
    background: var(--usg-primary-soft);
}

.usg-toggle {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    user-select: none;
}

.usg-toggle input[type="checkbox"] {
    accent-color: var(--usg-primary);
    width: 15px;
    height: 15px;
    cursor: pointer;
}

/* Preview Output & Actions */
.usg-url-box {
    padding: 10px 11px;
    border-radius: var(--usg-radius-sm);
    border: 1px solid var(--usg-border);
    background: var(--usg-surface-alt);
    word-break: break-all;
    font-family: var(--usg-font-mono);
    font-size: 12px;
}

.usg-url-box.is-ready {
    border-color: var(--usg-primary-border);
    background: var(--usg-primary-soft);
}

.usg-url-link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: var(--usg-inc-fg);
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 2px;
    cursor: pointer;
}

.usg-url-link:hover {
    color: var(--usg-primary);
}

.usg-url-placeholder {
    color: var(--usg-muted);
    font-family: var(--usg-font-sans);
    font-size: 12px;
}

.usg-shortcut-hint {
    font-size: 11px;
    color: var(--usg-muted);
    text-align: right;
}

.usg-alert {
    padding: 8px 10px;
    border-radius: var(--usg-radius-sm);
    font-size: 12px;
    border: 1px solid var(--usg-warn-border);
    background: var(--usg-warn-bg);
    color: var(--usg-warn-fg);
}

.usg-status {
    padding: 8px 10px;
    border-radius: var(--usg-radius-sm);
    font-size: 12px;
    font-weight: 500;
    border: 1px solid var(--usg-border);
    background: var(--usg-surface-alt);
    color: var(--usg-text);
}

.usg-status.is-error {
    border-color: var(--usg-exc-border);
    background: var(--usg-exc-bg);
    color: var(--usg-exc-fg);
}

.usg-status.is-success {
    border-color: var(--usg-inc-border);
    background: var(--usg-inc-bg);
    color: var(--usg-inc-fg);
}

.usg-actions-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 7px;
}

.usg-actions-grid .usg-btn-primary {
    grid-column: 1 / -1;
}

/* Sticky mobile / narrow bottom bar */
.usg-sticky-bar {
    display: none;
}

/* Narrow / Medium / Mobile Container & Viewport Adaptations */
@container (max-width: 600px) {
    .usg-group-cats {
        grid-template-columns: 1fr;
    }

    .usg-two-col {
        grid-template-columns: 1fr;
    }
}

@container (max-width: 460px) {
    .usg-segmented {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .usg-inline-row {
        flex-wrap: wrap;
    }

    .usg-inline-row .usg-input {
        flex: 1 1 100%;
    }

    .usg-actions-grid {
        grid-template-columns: 1fr;
    }

    .usg-shortcut-hint {
        display: none;
    }
}

@media (max-width: 640px) {
    body {
        padding: 10px 10px 72px;
    }

    .usg-header {
        padding: 11px 12px;
    }

    .usg-card {
        padding: 11px 12px;
    }

    .usg-sticky-bar {
        position: fixed;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 30;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 9px 12px;
        background: var(--usg-surface);
        border-top: 1px solid var(--usg-border);
        box-shadow: 0 -4px 16px rgba(15, 41, 46, 0.14);
    }

    .usg-sticky-meta {
        font-size: 11px;
        font-weight: 600;
        color: var(--usg-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        min-width: 0;
    }

    .usg-sticky-actions {
        display: inline-flex;
        gap: 6px;
        flex-shrink: 0;
    }
}

.usg-hidden {
    display: none !important;
}

/* History button count pill */
.usg-count-pill {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 16px;
    height: 16px;
    padding: 0 4px;
    border-radius: 999px;
    background: var(--usg-primary-soft);
    color: var(--usg-inc-fg);
    font-size: 10px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
}

/* History modal (both Peek and Full Screen) */
.usg-history-modal {
    position: fixed;
    inset: 0;
    z-index: 60;
    display: flex;
    align-items: flex-start;
    justify-content: center;
    padding: 28px 16px;
    overflow-y: auto;
    background: rgba(15, 41, 46, 0.42);
    backdrop-filter: blur(2px);
}

.usg-history-modal.usg-hidden {
    display: none !important;
}

.usg-history-panel {
    width: 100%;
    max-width: 640px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 16px;
    border-radius: var(--usg-radius);
    border: 1px solid var(--usg-primary-border);
    background: var(--usg-surface-elevated);
    box-shadow: var(--usg-shadow-md);
}

.usg-history-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
}

.usg-history-hint {
    margin: 0;
    font-size: 11px;
    color: var(--usg-muted);
}

.usg-history-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-height: 60vh;
    overflow-y: auto;
}

.usg-history-empty {
    padding: 14px;
    text-align: center;
    font-size: 12px;
    color: var(--usg-muted);
    border: 1px dashed var(--usg-border);
    border-radius: var(--usg-radius-sm);
}

.usg-history-row {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 9px 10px;
    border: 1px solid var(--usg-border);
    border-radius: var(--usg-radius-sm);
    background: var(--usg-surface);
}

.usg-history-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--usg-muted);
}

.usg-history-mode {
    color: var(--usg-primary);
}

.usg-history-when {
    font-weight: 500;
    text-transform: none;
    letter-spacing: 0;
}

.usg-history-url {
    font-family: var(--usg-font-mono);
    font-size: 11px;
    color: var(--usg-inc-fg);
    text-decoration: underline;
    word-break: break-all;
}

.usg-history-query {
    font-family: var(--usg-font-mono);
    font-size: 11px;
    color: var(--usg-text);
    word-break: break-word;
}

.usg-history-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    justify-content: flex-end;
}

.usg-history-delete-btn:hover {
    color: var(--usg-exc-fg);
    border-color: var(--usg-exc-border);
    background: var(--usg-exc-bg);
}

/* Two-step destructive guard: armed state asks for a second click to confirm. */
.usg-btn.is-armed,
.usg-history-delete-btn.is-armed {
    color: var(--usg-exc-fg);
    border-color: var(--usg-exc-border);
    background: var(--usg-exc-bg);
    font-weight: 600;
    animation: usg-confirm-pulse 1s ease-in-out infinite;
}

.usg-btn.is-armed:hover,
.usg-history-delete-btn.is-armed:hover {
    color: var(--usg-exc-fg);
    border-color: var(--usg-exc-fg);
    background: var(--usg-exc-bg);
}

@keyframes usg-confirm-pulse {
    0%,
    100% {
        box-shadow: 0 0 0 0 var(--usg-exc-border);
    }
    50% {
        box-shadow: 0 0 0 3px var(--usg-exc-border);
    }
}

.usg-history-row.is-pinned {
    border-color: var(--usg-primary-border);
    background: var(--usg-primary-soft);
}

.usg-history-row.is-pinned .usg-history-mode::before {
    content: "📌 ";
}

.usg-btn.is-pinned {
    background: var(--usg-primary-soft);
    color: var(--usg-inc-fg);
    border-color: var(--usg-primary-border);
}

@media (max-width: 640px) {
    .usg-history-modal {
        padding: 0;
    }

    .usg-history-panel {
        max-width: 100%;
        min-height: 100%;
        border-radius: 0;
        padding: 14px 12px 22px;
    }
}

@media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
        transition: none !important;
        animation: none !important;
    }
}
`;
}
