/**
 * Pure HTML builder for the interactive URL-Search GUI (Peek Viewer & Full Screen).
 */

import {
    EMBED_CONFIG,
    GROUP_OPTIONS,
    HISTORY_CONFIG,
    MODE_CAPABILITIES,
    SEARCH_IN_OPTIONS
} from "../constants.js";
import { buildEmbedStyles } from "./embedStyles.js";
import { buildEmbedScriptBody } from "./embedScript.js";

/**
 * Quick-preset button definitions shared with the controller config. Kept free of
 * runtime behavior so `renderSearchGuiHtml` can serialize them into the page.
 */
export const EMBED_PRESETS = {
    "untagged-tasks": { taskOrnote: "", groupIn: ["untagged"], label: "Untagged Notes preset applied." },
    "edited-today": { taskOrnote: "", groupIn: ["today"], label: "Edited Today preset applied." },
    "shared-with-me": { taskOrnote: "", groupIn: ["shareReceived"], label: "Shared with Me preset applied." },
    "active-plugins": { taskOrnote: "", groupIn: ["plugin"], label: "Active Plugins preset applied." },
    "vault-notes": { taskOrnote: "", groupIn: ["vault"], label: "Vault Notes preset applied." }
};

const SVG_ICONS = {
    searchSpark:
        '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M11 8v6"/><path d="M8 11h6"/></svg>',
    layers:
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    tag:
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/></svg>',
    note:
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>',
    keyword:
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" x2="15" y1="20" y2="20"/><line x1="12" x2="12" y1="4" y2="20"/></svg>',
    compass:
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    link:
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    external:
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>',
    copy:
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>',
    save:
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>',
    expand:
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" x2="14" y1="3" y2="10"/><line x1="3" x2="10" y1="21" y2="14"/></svg>',
    reset:
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
    chevron:
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>',
    palette:
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>',
    collapseAll:
        '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" x2="21" y1="10" y2="3"/><line x1="3" x2="10" y1="21" y2="14"/></svg>',
    expandAll:
        '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" x2="14" y1="3" y2="10"/><line x1="3" x2="10" y1="21" y2="14"/></svg>',
    history:
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>',
    close:
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>'
};

export const EMBED_THEMES = [
    { id: "light-teal", label: "Mint Studio", mode: "light" },
    { id: "light-ocean", label: "Nordic Slate", mode: "light" },
    { id: "light-paper", label: "Warm Paper", mode: "light" },
    { id: "light-lavender", label: "Violet Mist", mode: "light" },
    { id: "dark-midnight", label: "Midnight Teal", mode: "dark" },
    { id: "dark-obsidian", label: "Obsidian Gold", mode: "dark" },
    { id: "dark-nord", label: "Arctic Aurora", mode: "dark" },
    { id: "dark-forest", label: "Emerald Night", mode: "dark" }
];

/**
 * Escapes HTML special characters to prevent markup injection.
 * @param {string} value - Raw text value.
 * @returns {string} HTML-escaped string.
 */
export function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

/**
 * Serializes bootstrap data safely for embedding inside an inline `<script>` element.
 * Escapes `<`, U+2028, and U+2029 so embedded strings cannot break out of the script tag.
 * @param {unknown} value - JSON-serializable data.
 * @returns {string} Safe JSON literal string.
 */
export function serializeJsonForScript(value) {
    return JSON.stringify(value)
        .replace(/</g, "\\u003c")
        .replace(/\u2028/g, "\\u2028")
        .replace(/\u2029/g, "\\u2029");
}

/**
 * Normalizes note handles into lightweight `{ uuid, name }` objects for the embed UI.
 * @param {Array} notes - Raw note handles from `fetchNoteHandles`.
 * @returns {Array<{ uuid: string, name: string }>} Normalized note items.
 */
function normalizeNoteItems(notes) {
    if (!Array.isArray(notes)) return [];
    return notes
        .filter(note => note && typeof note.uuid === "string" && note.uuid)
        .map(note => ({
            uuid: note.uuid,
            name: typeof note.name === "string" && note.name.trim() ? note.name.trim() : "Untitled Note"
        }));
}

/**
 * Builds a collapse toggle button for filter cards.
 * @param {string} cardId - Target section DOM id.
 * @param {string} label - Accessible section name.
 * @returns {string} Button HTML string.
 */
function buildCollapseButton(cardId, label) {
    return `<button type="button" class="usg-collapse-btn" data-collapse-target="${escapeHtml(cardId)}" aria-expanded="true" aria-label="Toggle ${escapeHtml(label)}">${SVG_ICONS.chevron}</button>`;
}

/**
 * Renders the complete interactive HTML document for Peek Viewer or Full Screen embeds.
 * @param {object} [options={}] - Render inputs from host `renderEmbed`.
 * @param {string} [options.styleProperties=""] - Theme CSS variables from `getStyleProperties()`.
 * @param {string} [options.renderTarget="peekViewer"] - `"peekViewer"` or `"section"` / `"fullscreen"`.
 * @param {Array} [options.notes=[]] - Note handle options.
 * @param {Array} [options.tags=[]] - Tag options (`{ text, color, noteCount }`).
 * @param {Array} [options.groupOptions=GROUP_OPTIONS] - Group option descriptors.
 * @param {Array} [options.searchInOptions=SEARCH_IN_OPTIONS] - Search mode descriptors.
 * @param {boolean} [options.canInsertInNote=false] - Whether editor selection replacement is available.
 * @param {object|null} [options.initialState=null] - Restored filter & accordion state from host sandbox.
 * @param {object|null} [options.initialPreview=null] - Precomputed preview matching `initialState`.
 * @param {Array<object>} [options.initialHistory=[]] - Previously generated search links.
 * @returns {string} Complete HTML document string.
 */
export function renderSearchGuiHtml(options = {}) {
    const {
        styleProperties = "",
        renderTarget = "peekViewer",
        notes = [],
        tags = [],
        groupOptions = GROUP_OPTIONS,
        searchInOptions = SEARCH_IN_OPTIONS,
        canInsertInNote = false,
        initialState = null,
        initialPreview = null,
        initialHistory = []
    } = options;

    const isPeek = renderTarget === "peekViewer";
    const viewMode = isPeek ? "peek" : "fullscreen";

    const bootstrap = {
        viewMode,
        canInsertInNote: Boolean(canInsertInNote),
        themes: EMBED_THEMES,
        notes: normalizeNoteItems(notes),
        tags: Array.isArray(tags) ? tags : [],
        groupOptions: Array.isArray(groupOptions) ? groupOptions.filter(opt => opt.value) : [],
        searchInOptions: Array.isArray(searchInOptions) ? searchInOptions : [],
        initialState: initialState && typeof initialState === "object" ? initialState : null,
        initialPreview: initialPreview && typeof initialPreview === "object" ? initialPreview : null,
        initialHistory: Array.isArray(initialHistory) ? initialHistory : []
    };

    const scriptConfig = {
        modeCapabilities: MODE_CAPABILITIES,
        historyMax: HISTORY_CONFIG.max,
        historyMaxPinned: HISTORY_CONFIG.maxPinned,
        confirmTimeoutMs: EMBED_CONFIG.confirmTimeoutMs,
        presets: EMBED_PRESETS
    };

    const modeButtonsHtml = bootstrap.searchInOptions
        .map(opt => {
            const shortLabel = opt.label.split(" (")[0];
            const isActive = opt.value === "";
            const activeClass = isActive ? " is-active" : "";
            return `<button type="button" role="tab" aria-selected="${isActive ? "true" : "false"}" class="usg-mode-btn${activeClass}" data-mode="${escapeHtml(opt.value)}">${escapeHtml(shortLabel)}</button>`;
        })
        .join("");

    const expandButtonHtml = isPeek
        ? `<button type="button" class="usg-btn usg-btn-teal" id="usg-expand-btn" title="Open in Full Screen">${SVG_ICONS.expand}<span>Full Screen</span></button>`
        : "";

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>URL-Search GUI</title>
<style>${buildEmbedStyles(styleProperties)}</style>
</head>
<body data-view="${escapeHtml(viewMode)}">
<div class="usg-shell">
    <header class="usg-header">
        <div class="usg-brand">
            <span class="usg-brand-icon">${SVG_ICONS.searchSpark}</span>
            <div class="usg-title-wrap">
                <div class="usg-title-row">
                    <h1>URL-Search GUI</h1>
                    <span class="usg-badge is-primary" id="usg-active-count">0 filters</span>
                </div>
                <p id="usg-subtitle">Visual builder for Amplenote search links &amp; in-app queries.</p>
            </div>
        </div>
        <div class="usg-header-actions">
            <button type="button" class="usg-btn" id="usg-history-btn" title="View previously generated search links">${SVG_ICONS.history}<span>History</span><span class="usg-count-pill" id="usg-history-count">0</span></button>
            <button type="button" class="usg-btn" id="usg-theme-btn" title="Cycle between 4 Light and 4 Dark themes">${SVG_ICONS.palette}<span id="usg-theme-label">Theme</span></button>
            ${expandButtonHtml}
            <button type="button" class="usg-btn" id="usg-reset-btn" title="Clear all filters">${SVG_ICONS.reset}<span>Reset</span></button>
        </div>
    </header>

    <div class="usg-layout">
        <main class="usg-builder-col">
            <section class="usg-card">
                <div class="usg-card-head">
                    <div class="usg-card-title-group">
                        <span class="usg-card-icon">${SVG_ICONS.compass}</span>
                        <h2 class="usg-card-title">Search In</h2>
                    </div>
                    <span class="usg-badge" id="usg-mode-badge">Supports: Groups, Tags, Keyword</span>
                </div>
                <div class="usg-segmented" role="tablist" aria-label="Search target mode" id="usg-mode-tabs">${modeButtonsHtml}</div>
                <div class="usg-presets-row" id="usg-presets-row" aria-label="Quick presets">
                    <button type="button" class="usg-preset-btn" data-preset="untagged-tasks">Untagged Notes</button>
                    <button type="button" class="usg-preset-btn" data-preset="edited-today">Edited Today</button>
                    <button type="button" class="usg-preset-btn" data-preset="shared-with-me">Shared w/ Me</button>
                    <button type="button" class="usg-preset-btn" data-preset="active-plugins">Active Plugins</button>
                    <button type="button" class="usg-preset-btn" data-preset="vault-notes">Vault Notes</button>
                </div>
                <div class="usg-active-summary usg-hidden" id="usg-active-summary">
                    <div class="usg-active-head">
                        <span>Active Filters</span>
                    </div>
                    <div class="usg-chip-list" id="usg-active-chips"></div>
                </div>
            </section>

            <div class="usg-toolbar" role="region" aria-label="Filter section controls">
                <span class="usg-toolbar-label">Filter Sections</span>
                <div class="usg-toolbar-actions">
                    <button type="button" class="usg-btn usg-btn-sm" id="usg-collapse-all-btn">${SVG_ICONS.collapseAll}<span>Collapse All</span></button>
                    <button type="button" class="usg-btn usg-btn-sm" id="usg-expand-all-btn">${SVG_ICONS.expandAll}<span>Expand All</span></button>
                </div>
            </div>

            <section class="usg-card usg-collapsible" id="usg-groups-card">
                <div class="usg-card-head">
                    <div class="usg-card-title-group">
                        <span class="usg-card-icon">${SVG_ICONS.layers}</span>
                        <h2 class="usg-card-title">Groups (Notes Only)</h2>
                    </div>
                    <div class="usg-card-controls">
                        <span class="usg-badge" id="usg-groups-badge">0 selected</span>
                        ${buildCollapseButton("usg-groups-card", "Groups")}
                    </div>
                </div>
                <div class="usg-card-body">
                    <div class="usg-group-cats" id="usg-group-cats"></div>
                    <div class="usg-two-col">
                        <div>
                            <label class="usg-field-label" for="usg-group-extra-in">Additional Groups to Include</label>
                            <input id="usg-group-extra-in" class="usg-input" type="text" placeholder="e.g. taskLists, thisWeek" />
                        </div>
                        <div>
                            <label class="usg-field-label" for="usg-group-extra-exc">Additional Groups to Exclude</label>
                            <input id="usg-group-extra-exc" class="usg-input" type="text" placeholder="e.g. deleted, stale" />
                        </div>
                    </div>
                    <div class="usg-alert usg-hidden" id="usg-unknown-groups-warn"></div>
                </div>
            </section>

            <section class="usg-card usg-collapsible" id="usg-tags-card">
                <div class="usg-card-head">
                    <div class="usg-card-title-group">
                        <span class="usg-card-icon">${SVG_ICONS.tag}</span>
                        <h2 class="usg-card-title">Tags (Notes, Tasks, Jots)</h2>
                    </div>
                    <div class="usg-card-controls">
                        <span class="usg-badge" id="usg-tags-badge">0 selected</span>
                        ${buildCollapseButton("usg-tags-card", "Tags")}
                    </div>
                </div>
                <div class="usg-card-body">
                    <label class="usg-toggle">
                        <input type="checkbox" id="usg-exclude-subtags" />
                        <span>Exclude Child Subtags (^tag/)</span>
                    </label>
                    <div class="usg-inline-row">
                        <input id="usg-tag-search" class="usg-input" type="text" placeholder="Filter tags or press Enter to include (e.g. work/q4)..." />
                        <button type="button" class="usg-btn usg-btn-sm" id="usg-tag-add-inc">+ Inc</button>
                        <button type="button" class="usg-btn usg-btn-sm" id="usg-tag-add-exc">- Exc</button>
                    </div>
                    <div class="usg-picker-list" id="usg-tag-picker"></div>
                    <div class="usg-two-col">
                        <div>
                            <span class="usg-field-label">Included Tags</span>
                            <div class="usg-chip-list" id="usg-tag-in-chips"></div>
                        </div>
                        <div>
                            <span class="usg-field-label">Excluded Tags</span>
                            <div class="usg-chip-list" id="usg-tag-exc-chips"></div>
                        </div>
                    </div>
                </div>
            </section>

            <section class="usg-card usg-collapsible" id="usg-notes-card">
                <div class="usg-card-head">
                    <div class="usg-card-title-group">
                        <span class="usg-card-icon">${SVG_ICONS.note}</span>
                        <h2 class="usg-card-title">Note References (Tasks, Calendar)</h2>
                    </div>
                    <div class="usg-card-controls">
                        <span class="usg-badge" id="usg-notes-badge">1st included note used in URL</span>
                        ${buildCollapseButton("usg-notes-card", "Note References")}
                    </div>
                </div>
                <div class="usg-card-body">
                    <input id="usg-note-search" class="usg-input" type="text" placeholder="Search notes by title..." />
                    <div class="usg-picker-list" id="usg-note-picker"></div>
                    <div class="usg-two-col">
                        <div>
                            <span class="usg-field-label">Included Notes</span>
                            <div class="usg-chip-list" id="usg-note-in-chips"></div>
                        </div>
                        <div>
                            <span class="usg-field-label">Excluded Notes</span>
                            <div class="usg-chip-list" id="usg-note-exc-chips"></div>
                        </div>
                    </div>
                </div>
            </section>

            <section class="usg-card usg-collapsible" id="usg-keyword-card">
                <div class="usg-card-head">
                    <div class="usg-card-title-group">
                        <span class="usg-card-icon">${SVG_ICONS.keyword}</span>
                        <h2 class="usg-card-title">Keyword &amp; Operators</h2>
                    </div>
                    <div class="usg-card-controls">
                        <span class="usg-badge usg-hidden" id="usg-keyword-badge"></span>
                        <label class="usg-toggle">
                            <input type="checkbox" id="usg-exact-match" />
                            <span>Exact Match ("...")</span>
                        </label>
                        ${buildCollapseButton("usg-keyword-card", "Keyword")}
                    </div>
                </div>
                <div class="usg-card-body">
                    <input id="usg-keyword" class="usg-input" type="text" placeholder='Keyword, "exact phrase", or AND / OR / NOT' />
                    <div class="usg-op-chips" id="usg-op-chips">
                        <button type="button" class="usg-op-btn" data-insert='""'>"phrase"</button>
                        <button type="button" class="usg-op-btn" data-insert=" AND ">AND</button>
                        <button type="button" class="usg-op-btn" data-insert=" OR ">OR</button>
                        <button type="button" class="usg-op-btn" data-insert=" NOT ">NOT</button>
                        <button type="button" class="usg-op-btn" data-insert="()">( )</button>
                    </div>
                </div>
            </section>
        </main>

        <aside class="usg-preview-col">
            <section class="usg-card usg-card-accent">
                <div class="usg-card-head">
                    <div class="usg-card-title-group">
                        <span class="usg-card-icon">${SVG_ICONS.link}</span>
                        <h2 class="usg-card-title">Live Command Center</h2>
                    </div>
                    <span class="usg-badge" id="usg-preview-state"><span class="usg-status-dot"></span><span id="usg-preview-state-text">Waiting</span></span>
                </div>

                <div>
                    <span class="usg-field-label">Clickable Search URL (opens directly in Amplenote)</span>
                    <div class="usg-url-box" id="usg-url-box">
                        <span class="usg-url-placeholder">Select at least one filter to generate a link.</span>
                    </div>
                </div>

                <div>
                    <span class="usg-field-label">In-App Search Query</span>
                    <div class="usg-url-box" id="usg-query-box">
                        <span class="usg-url-placeholder">No query terms yet.</span>
                    </div>
                </div>

                <div class="usg-alert usg-hidden" id="usg-warning-box"></div>

                <div class="usg-actions-grid">
                    <button type="button" class="usg-btn usg-btn-primary" id="usg-open-btn" disabled>${SVG_ICONS.external}<span>Open Link in Amplenote</span></button>
                    <button type="button" class="usg-btn" id="usg-copy-url-btn" disabled>${SVG_ICONS.copy}<span>Copy URL</span></button>
                    <button type="button" class="usg-btn" id="usg-copy-query-btn" disabled>${SVG_ICONS.copy}<span>Copy Query</span></button>
                    <button type="button" class="usg-btn" id="usg-save-note-btn" disabled>${SVG_ICONS.save}<span>Save to New Note</span></button>
                    <button type="button" class="usg-btn" id="usg-save-history-btn" disabled title="Save this generated search link to History">${SVG_ICONS.history}<span>Save to History</span></button>
                </div>

                <div class="usg-shortcut-hint">Tip: Press Ctrl/Cmd + Enter when Link Ready to open</div>
                <div class="usg-status usg-hidden" role="status" aria-live="polite" id="usg-status-box"></div>
            </section>
        </aside>
    </div>
</div>

<div class="usg-sticky-bar" id="usg-sticky-bar">
    <span class="usg-sticky-meta" id="usg-sticky-meta">0 active filters</span>
    <div class="usg-sticky-actions">
        <button type="button" class="usg-btn usg-btn-sm" id="usg-sticky-copy-btn" disabled>${SVG_ICONS.copy}<span>Copy</span></button>
        <button type="button" class="usg-btn usg-btn-primary usg-btn-sm" id="usg-sticky-open-btn" disabled>${SVG_ICONS.external}<span>Open</span></button>
    </div>
</div>

<div class="usg-history-modal usg-hidden" id="usg-history-modal" role="dialog" aria-modal="true" aria-label="Search link history" aria-hidden="true">
    <div class="usg-history-panel">
        <div class="usg-history-head">
            <div class="usg-card-title-group">
                <span class="usg-card-icon">${SVG_ICONS.history}</span>
                <h2 class="usg-card-title">Link History</h2>
                <span class="usg-badge" id="usg-history-count-badge">0 saved</span>
            </div>
            <div class="usg-card-controls">
                <button type="button" class="usg-btn usg-btn-sm" id="usg-history-clear-btn" title="Clear unpinned links (pinned entries are kept)">Clear</button>
                <button type="button" class="usg-btn usg-btn-sm" id="usg-history-close-btn" aria-label="Close history">${SVG_ICONS.close}<span>Close</span></button>
            </div>
        </div>
        <p class="usg-history-hint">Your last 20 generated search links, newest first. Clear keeps pinned entries.</p>
        <div class="usg-history-list" id="usg-history-list"></div>
    </div>
</div>

<script>
${buildEmbedScriptBody(bootstrap, scriptConfig)}
</script>
</body>
</html>`;
}