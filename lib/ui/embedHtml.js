/**
 * Pure HTML builder for the interactive URL-Search GUI (Peek Viewer & Full Screen).
 */

import { GROUP_OPTIONS, SEARCH_IN_OPTIONS } from "../constants.js";
import { buildEmbedStyles } from "./embedStyles.js";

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
    insert:
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14"/><path d="M5 12h14"/></svg>',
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
        '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" x2="14" y1="3" y2="10"/><line x1="3" x2="10" y1="21" y2="14"/></svg>'
};

export const EMBED_THEMES = [
    { id: "light-teal", label: "Mint Studio (Light 1/4)", mode: "light" },
    { id: "light-ocean", label: "Nordic Slate (Light 2/4)", mode: "light" },
    { id: "light-paper", label: "Warm Paper (Light 3/4)", mode: "light" },
    { id: "light-lavender", label: "Violet Mist (Light 4/4)", mode: "light" },
    { id: "dark-midnight", label: "Midnight Teal (Dark 1/4)", mode: "dark" },
    { id: "dark-obsidian", label: "Obsidian Gold (Dark 2/4)", mode: "dark" },
    { id: "dark-nord", label: "Arctic Aurora (Dark 3/4)", mode: "dark" },
    { id: "dark-forest", label: "Emerald Night (Dark 4/4)", mode: "dark" }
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
        initialPreview = null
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
        initialPreview: initialPreview && typeof initialPreview === "object" ? initialPreview : null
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
                    <button type="button" class="usg-preset-btn" data-preset="untagged-tasks">Untagged Tasks</button>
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
                    <button type="button" class="usg-btn" id="usg-insert-btn" disabled>${SVG_ICONS.insert}<span>Insert in Note</span></button>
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

<script>
(function() {
    var BOOT = ${serializeJsonForScript(bootstrap)};
    var THEME_STORAGE_KEY = "usg_embed_theme";
    var STATE_STORAGE_KEY = "usg_embed_state";
    var MODE_META = {
        "": { name: "Notes", label: "Supports: Groups, Tags, Keyword", groups: true, tags: true, notes: false, keyword: true },
        "jots": { name: "Jots", label: "Supports: Tags, Keyword", groups: false, tags: true, notes: false, keyword: true },
        "tasks": { name: "Tasks", label: "Supports: Tags, Note Ref, Keyword", groups: false, tags: true, notes: true, keyword: true },
        "calendar": { name: "Calendar", label: "Supports: Note Reference only", groups: false, tags: false, notes: true, keyword: false }
    };
    var PRESETS = {
        "untagged-tasks": { taskOrnote: "", groupIn: ["untagged", "taskLists"], label: "Untagged Tasks preset applied." },
        "edited-today": { taskOrnote: "", groupIn: ["today"], label: "Edited Today preset applied." },
        "shared-with-me": { taskOrnote: "", groupIn: ["shareReceived"], label: "Shared with Me preset applied." },
        "active-plugins": { taskOrnote: "", groupIn: ["plugin"], label: "Active Plugins preset applied." },
        "vault-notes": { taskOrnote: "", groupIn: ["vault"], label: "Vault Notes preset applied." }
    };

    var state = {
        taskOrnote: "",
        groupIn: [],
        groupEx: [],
        groupExtraIn: "",
        groupExtraEx: "",
        tagIn: [],
        tagEx: [],
        noteIn: [],
        noteEx: [],
        searchTxt: "",
        exactMatch: false,
        excludeSubtags: false
    };

    var collapsedSections = null;

    var preview = BOOT.initialPreview ? BOOT.initialPreview : {
        baseUrl: "",
        baseSearch: "",
        hasFilters: false,
        hasModeMatch: false,
        skippedFilters: [],
        unknownGroups: []
    };

    var themeIndex = 0;
    var previewSeq = 0;
    var previewTimer = null;

    var elModeTabs = document.getElementById("usg-mode-tabs");
    var elModeBadge = document.getElementById("usg-mode-badge");
    var elActiveCount = document.getElementById("usg-active-count");
    var elActiveSummary = document.getElementById("usg-active-summary");
    var elActiveChips = document.getElementById("usg-active-chips");
    var elGroupsCard = document.getElementById("usg-groups-card");
    var elGroupsBadge = document.getElementById("usg-groups-badge");
    var elGroupCats = document.getElementById("usg-group-cats");
    var elGroupExtraIn = document.getElementById("usg-group-extra-in");
    var elGroupExtraExc = document.getElementById("usg-group-extra-exc");
    var elUnknownGroupsWarn = document.getElementById("usg-unknown-groups-warn");
    var elTagsCard = document.getElementById("usg-tags-card");
    var elTagsBadge = document.getElementById("usg-tags-badge");
    var elExcludeSubtags = document.getElementById("usg-exclude-subtags");
    var elTagSearch = document.getElementById("usg-tag-search");
    var elTagPicker = document.getElementById("usg-tag-picker");
    var elTagInChips = document.getElementById("usg-tag-in-chips");
    var elTagExcChips = document.getElementById("usg-tag-exc-chips");
    var elNotesCard = document.getElementById("usg-notes-card");
    var elNotesBadge = document.getElementById("usg-notes-badge");
    var elNoteSearch = document.getElementById("usg-note-search");
    var elNotePicker = document.getElementById("usg-note-picker");
    var elNoteInChips = document.getElementById("usg-note-in-chips");
    var elNoteExcChips = document.getElementById("usg-note-exc-chips");
    var elKeywordCard = document.getElementById("usg-keyword-card");
    var elKeywordBadge = document.getElementById("usg-keyword-badge");
    var elKeyword = document.getElementById("usg-keyword");
    var elExactMatch = document.getElementById("usg-exact-match");
    var elUrlBox = document.getElementById("usg-url-box");
    var elQueryBox = document.getElementById("usg-query-box");
    var elPreviewState = document.getElementById("usg-preview-state");
    var elPreviewStateText = document.getElementById("usg-preview-state-text");
    var elWarningBox = document.getElementById("usg-warning-box");
    var elStatusBox = document.getElementById("usg-status-box");
    var elOpenBtn = document.getElementById("usg-open-btn");
    var elCopyUrlBtn = document.getElementById("usg-copy-url-btn");
    var elCopyQueryBtn = document.getElementById("usg-copy-query-btn");
    var elSaveNoteBtn = document.getElementById("usg-save-note-btn");
    var elInsertBtn = document.getElementById("usg-insert-btn");
    var elResetBtn = document.getElementById("usg-reset-btn");
    var elExpandBtn = document.getElementById("usg-expand-btn");
    var elThemeBtn = document.getElementById("usg-theme-btn");
    var elThemeLabel = document.getElementById("usg-theme-label");
    var elCollapseAllBtn = document.getElementById("usg-collapse-all-btn");
    var elExpandAllBtn = document.getElementById("usg-expand-all-btn");
    var elStickyMeta = document.getElementById("usg-sticky-meta");
    var elStickyCopyBtn = document.getElementById("usg-sticky-copy-btn");
    var elStickyOpenBtn = document.getElementById("usg-sticky-open-btn");

    function updateHeight() {
        if (typeof window.setAmplenoteEmbedHeight === "function") {
            window.setAmplenoteEmbedHeight(document.documentElement.scrollHeight);
        }
    }

    function applyThemeByIndex(index, persist) {
        var themes = BOOT.themes || [];
        if (themes.length === 0) return;
        themeIndex = ((index % themes.length) + themes.length) % themes.length;
        var theme = themes[themeIndex];
        document.documentElement.setAttribute("data-theme", theme.id);
        elThemeLabel.textContent = theme.label;
        elThemeBtn.setAttribute("aria-label", "Theme: " + theme.label + ". Click to cycle.");
        if (persist) {
            try {
                if (window.localStorage) {
                    window.localStorage.setItem(THEME_STORAGE_KEY, theme.id);
                }
            } catch (_err) {
                /* ignore storage restrictions in sandboxed embeds */
            }
        }
    }

    function initTheme() {
        var themes = BOOT.themes || [];
        var savedId = "";
        try {
            if (window.localStorage) {
                savedId = window.localStorage.getItem(THEME_STORAGE_KEY) || "";
            }
        } catch (_err) {
            savedId = "";
        }
        var foundIdx = themes.findIndex(function(t) { return t.id === savedId; });
        if (foundIdx >= 0) {
            applyThemeByIndex(foundIdx, false);
            return;
        }
        var prefersDark =
            typeof window.matchMedia === "function" &&
            window.matchMedia("(prefers-color-scheme: dark)").matches;
        var defaultIdx = themes.findIndex(function(t) {
            return t.id === (prefersDark ? "dark-midnight" : "light-teal");
        });
        applyThemeByIndex(defaultIdx >= 0 ? defaultIdx : 0, false);
    }

    function buildStateSnapshot() {
        return {
            taskOrnote: state.taskOrnote,
            groupIn: state.groupIn.slice(),
            groupEx: state.groupEx.slice(),
            groupExtraIn: state.groupExtraIn,
            groupExtraEx: state.groupExtraEx,
            tagIn: state.tagIn.slice(),
            tagEx: state.tagEx.slice(),
            noteIn: state.noteIn.slice(),
            noteEx: state.noteEx.slice(),
            searchTxt: state.searchTxt,
            exactMatch: state.exactMatch,
            excludeSubtags: state.excludeSubtags,
            collapsedSections: collapsedSections ? Object.assign({}, collapsedSections) : null
        };
    }

    function persistStateLocally() {
        try {
            if (window.localStorage) {
                window.localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(buildStateSnapshot()));
            }
        } catch (_err) {
            /* ignore storage restrictions */
        }
    }

    function applySavedSnapshot(snap) {
        if (!snap || typeof snap !== "object") return false;
        state.taskOrnote = typeof snap.taskOrnote === "string" ? snap.taskOrnote : "";
        state.groupIn = Array.isArray(snap.groupIn) ? snap.groupIn.slice() : [];
        state.groupEx = Array.isArray(snap.groupEx) ? snap.groupEx.slice() : [];
        state.groupExtraIn = typeof snap.groupExtraIn === "string" ? snap.groupExtraIn : "";
        state.groupExtraEx = typeof snap.groupExtraEx === "string" ? snap.groupExtraEx : "";
        state.tagIn = Array.isArray(snap.tagIn) ? snap.tagIn.slice() : [];
        state.tagEx = Array.isArray(snap.tagEx) ? snap.tagEx.slice() : [];
        state.noteIn = Array.isArray(snap.noteIn) ? snap.noteIn.slice() : [];
        state.noteEx = Array.isArray(snap.noteEx) ? snap.noteEx.slice() : [];
        state.searchTxt = typeof snap.searchTxt === "string" ? snap.searchTxt : "";
        state.exactMatch = Boolean(snap.exactMatch);
        state.excludeSubtags = Boolean(snap.excludeSubtags);
        if (snap.collapsedSections && typeof snap.collapsedSections === "object") {
            collapsedSections = Object.assign({}, snap.collapsedSections);
        }
        elGroupExtraIn.value = state.groupExtraIn;
        elGroupExtraExc.value = state.groupExtraEx;
        elKeyword.value = state.searchTxt;
        elExactMatch.checked = state.exactMatch;
        elExcludeSubtags.checked = state.excludeSubtags;
        return true;
    }

    function initSavedState() {
        if (applySavedSnapshot(BOOT.initialState)) {
            return;
        }
        try {
            if (window.localStorage) {
                var raw = window.localStorage.getItem(STATE_STORAGE_KEY);
                if (raw) {
                    applySavedSnapshot(JSON.parse(raw));
                }
            }
        } catch (_err) {
            /* ignore invalid or restricted storage */
        }
    }

    function setCardCollapsed(cardEl, collapsed) {
        if (!cardEl) return;
        cardEl.classList.toggle("is-collapsed", collapsed);
        var btn = cardEl.querySelector(".usg-collapse-btn");
        if (btn) btn.setAttribute("aria-expanded", collapsed ? "false" : "true");
    }

    function setCardControlsDisabled(cardEl, disabled) {
        if (!cardEl) return;
        cardEl.classList.toggle("is-disabled", disabled);
        cardEl.setAttribute("aria-disabled", disabled ? "true" : "false");
        Array.prototype.forEach.call(
            cardEl.querySelectorAll(".usg-card-body input, .usg-card-body button"),
            function(el) {
                el.disabled = disabled;
            }
        );
    }

    function syncDisabledControls() {
        var meta = MODE_META[state.taskOrnote] || MODE_META[""];
        setCardControlsDisabled(elGroupsCard, !meta.groups);
        setCardControlsDisabled(elTagsCard, !meta.tags);
        setCardControlsDisabled(elNotesCard, !meta.notes);
        setCardControlsDisabled(elKeywordCard, !meta.keyword);
        elExactMatch.disabled = !meta.keyword;
    }

    function setAllSectionsCollapsed(collapsed) {
        if (!collapsedSections) collapsedSections = {};
        Array.prototype.forEach.call(document.querySelectorAll(".usg-collapsible"), function(card) {
            setCardCollapsed(card, collapsed);
            if (card.id) collapsedSections[card.id] = collapsed;
        });
        persistStateLocally();
        callPlugin("saveUiState", buildStateSnapshot()).catch(function() {});
        updateHeight();
    }

    function showStatus(message, tone) {
        if (!message) {
            elStatusBox.className = "usg-status usg-hidden";
            elStatusBox.textContent = "";
            updateHeight();
            return;
        }
        elStatusBox.className = "usg-status" + (tone ? " is-" + tone : "");
        elStatusBox.textContent = message;
        updateHeight();
    }

    function callPlugin(action, payload) {
        if (typeof window.callAmplenotePlugin !== "function") {
            return Promise.reject(new Error("Host plugin bridge unavailable."));
        }
        return window.callAmplenotePlugin(action, payload);
    }

    function splitCsv(text) {
        if (typeof text !== "string") return [];
        return text.split(",").map(function(s) { return s.trim(); }).filter(Boolean);
    }

    function mergeUnique(baseList, extraText) {
        var out = baseList.slice();
        splitCsv(extraText).forEach(function(item) {
            if (out.indexOf(item) === -1) out.push(item);
        });
        return out;
    }

    function buildPayload() {
        var snapshot = buildStateSnapshot();
        snapshot.groupIn = mergeUnique(state.groupIn, state.groupExtraIn);
        snapshot.groupEx = mergeUnique(state.groupEx, state.groupExtraEx);
        return snapshot;
    }

    function toggleListValue(targetList, otherList, value) {
        var idx = targetList.indexOf(value);
        if (idx >= 0) {
            targetList.splice(idx, 1);
        } else {
            targetList.push(value);
            var otherIdx = otherList.indexOf(value);
            if (otherIdx >= 0) otherList.splice(otherIdx, 1);
        }
    }

    function toggleNoteValue(targetList, otherList, note) {
        var idx = targetList.findIndex(function(item) { return item.uuid === note.uuid; });
        if (idx >= 0) {
            targetList.splice(idx, 1);
        } else {
            targetList.push({ uuid: note.uuid, name: note.name });
            var otherIdx = otherList.findIndex(function(item) { return item.uuid === note.uuid; });
            if (otherIdx >= 0) otherList.splice(otherIdx, 1);
        }
    }

    function renderActiveSummary() {
        var payload = buildPayload();
        var entries = [];

        payload.groupIn.forEach(function(val) {
            entries.push({ label: "group: " + val, isExclude: false, remove: function() {
                state.groupIn = state.groupIn.filter(function(x) { return x !== val; });
                state.groupExtraIn = splitCsv(state.groupExtraIn).filter(function(x) { return x !== val; }).join(", ");
                elGroupExtraIn.value = state.groupExtraIn;
                renderGroups();
                schedulePreview();
            }});
        });
        payload.groupEx.forEach(function(val) {
            entries.push({ label: "^group: " + val, isExclude: true, remove: function() {
                state.groupEx = state.groupEx.filter(function(x) { return x !== val; });
                state.groupExtraEx = splitCsv(state.groupExtraEx).filter(function(x) { return x !== val; }).join(", ");
                elGroupExtraExc.value = state.groupExtraEx;
                renderGroups();
                schedulePreview();
            }});
        });
        payload.tagIn.forEach(function(val) {
            entries.push({ label: "#" + val, isExclude: false, remove: function() {
                state.tagIn = state.tagIn.filter(function(x) { return x !== val; });
                renderTagSection();
                schedulePreview();
            }});
        });
        payload.tagEx.forEach(function(val) {
            entries.push({ label: "^#" + val, isExclude: true, remove: function() {
                state.tagEx = state.tagEx.filter(function(x) { return x !== val; });
                renderTagSection();
                schedulePreview();
            }});
        });
        payload.noteIn.forEach(function(note) {
            entries.push({ label: "@" + note.name, isExclude: false, remove: function() {
                state.noteIn = state.noteIn.filter(function(x) { return x.uuid !== note.uuid; });
                renderNoteSection();
                schedulePreview();
            }});
        });
        payload.noteEx.forEach(function(note) {
            entries.push({ label: "^@" + note.name, isExclude: true, remove: function() {
                state.noteEx = state.noteEx.filter(function(x) { return x.uuid !== note.uuid; });
                renderNoteSection();
                schedulePreview();
            }});
        });
        if (state.searchTxt && state.searchTxt.trim()) {
            entries.push({ label: "text: " + state.searchTxt.trim(), isExclude: false, remove: function() {
                state.searchTxt = "";
                elKeyword.value = "";
                schedulePreview();
            }});
        }

        var count = entries.length;
        elActiveCount.textContent = count + (count === 1 ? " filter" : " filters");
        elActiveCount.className = "usg-badge" + (count > 0 ? " is-primary" : "");
        elStickyMeta.textContent = count === 0 ? "0 active filters" : count + (count === 1 ? " active filter" : " active filters");

        var meta = MODE_META[state.taskOrnote] || MODE_META[""];
        var groupCount = payload.groupIn.length + payload.groupEx.length;
        var tagCount = payload.tagIn.length + payload.tagEx.length;
        elGroupsBadge.textContent = meta.groups
            ? groupCount + " selected"
            : "Disabled in " + meta.name;
        elTagsBadge.textContent = meta.tags
            ? tagCount + " selected"
            : "Disabled in " + meta.name;
        elNotesBadge.textContent = meta.notes
            ? "1st included note used in URL"
            : "Disabled in " + meta.name + " URL";
        if (meta.keyword) {
            elKeywordBadge.classList.add("usg-hidden");
            elKeywordBadge.textContent = "";
        } else {
            elKeywordBadge.classList.remove("usg-hidden");
            elKeywordBadge.textContent = "Disabled in " + meta.name;
        }

        elActiveChips.innerHTML = "";
        if (count === 0) {
            elActiveSummary.classList.add("usg-hidden");
            return;
        }
        elActiveSummary.classList.remove("usg-hidden");
        entries.forEach(function(entry) {
            var chip = document.createElement("span");
            chip.className = "usg-chip " + (entry.isExclude ? "is-exc" : "is-inc");
            var label = document.createElement("span");
            label.textContent = entry.label;
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "usg-chip-remove";
            btn.textContent = "x";
            btn.setAttribute("aria-label", "Remove " + entry.label);
            btn.addEventListener("click", entry.remove);
            chip.appendChild(label);
            chip.appendChild(btn);
            elActiveChips.appendChild(chip);
        });
    }

    function renderModeState(autoCollapse) {
        var meta = MODE_META[state.taskOrnote] || MODE_META[""];
        elModeBadge.textContent = meta.label;
        Array.prototype.forEach.call(elModeTabs.querySelectorAll(".usg-mode-btn"), function(btn) {
            var active = btn.getAttribute("data-mode") === state.taskOrnote;
            btn.classList.toggle("is-active", active);
            btn.setAttribute("aria-selected", active ? "true" : "false");
        });

        var sectionConfigs = [
            { card: elGroupsCard, supported: meta.groups },
            { card: elTagsCard, supported: meta.tags },
            { card: elNotesCard, supported: meta.notes },
            { card: elKeywordCard, supported: meta.keyword }
        ];

        if (autoCollapse || !collapsedSections) {
            collapsedSections = collapsedSections || {};
            sectionConfigs.forEach(function(item) {
                collapsedSections[item.card.id] = !item.supported;
            });
        }

        sectionConfigs.forEach(function(item) {
            var isCollapsed = Boolean(collapsedSections && collapsedSections[item.card.id]);
            setCardCollapsed(item.card, isCollapsed);
        });

        syncDisabledControls();
        renderActiveSummary();
    }

    function renderGroups() {
        elGroupCats.innerHTML = "";
        var categories = [];
        var byCat = {};
        BOOT.groupOptions.forEach(function(opt) {
            var cat = opt.category || "Other";
            if (!byCat[cat]) {
                byCat[cat] = [];
                categories.push(cat);
            }
            byCat[cat].push(opt);
        });

        categories.forEach(function(cat) {
            var wrap = document.createElement("div");
            wrap.className = "usg-group-cat";
            var heading = document.createElement("div");
            heading.className = "usg-group-cat-title";
            heading.textContent = cat;
            wrap.appendChild(heading);

            var grid = document.createElement("div");
            grid.className = "usg-group-grid";

            byCat[cat].forEach(function(opt) {
                var isInc = state.groupIn.indexOf(opt.value) >= 0;
                var isExc = state.groupEx.indexOf(opt.value) >= 0;

                var pill = document.createElement("div");
                pill.className = "usg-group-pill" + (isInc ? " is-inc" : isExc ? " is-exc" : "");

                var nameEl = document.createElement("span");
                nameEl.className = "usg-group-name";
                var colonIdx = opt.label.indexOf(": ");
                nameEl.textContent = colonIdx >= 0 ? opt.label.slice(colonIdx + 2) : opt.label;
                pill.appendChild(nameEl);

                var incBtn = document.createElement("button");
                incBtn.type = "button";
                incBtn.className = "usg-mini-toggle" + (isInc ? " is-inc-active" : "");
                incBtn.textContent = "+";
                incBtn.title = "Include " + opt.value;
                incBtn.setAttribute("aria-pressed", isInc ? "true" : "false");
                incBtn.addEventListener("click", function() {
                    toggleListValue(state.groupIn, state.groupEx, opt.value);
                    renderGroups();
                    schedulePreview();
                });

                var excBtn = document.createElement("button");
                excBtn.type = "button";
                excBtn.className = "usg-mini-toggle" + (isExc ? " is-exc-active" : "");
                excBtn.textContent = "-";
                excBtn.title = "Exclude " + opt.value;
                excBtn.setAttribute("aria-pressed", isExc ? "true" : "false");
                excBtn.addEventListener("click", function() {
                    toggleListValue(state.groupEx, state.groupIn, opt.value);
                    renderGroups();
                    schedulePreview();
                });

                pill.appendChild(incBtn);
                pill.appendChild(excBtn);
                grid.appendChild(pill);
            });

            wrap.appendChild(grid);
            elGroupCats.appendChild(wrap);
        });
        syncDisabledControls();
        renderActiveSummary();
    }

    function renderChips(container, items, isExclude, getLabel, onRemove) {
        container.innerHTML = "";
        if (items.length === 0) {
            var empty = document.createElement("span");
            empty.className = "usg-url-placeholder";
            empty.textContent = "None";
            container.appendChild(empty);
            return;
        }
        items.forEach(function(item) {
            var chip = document.createElement("span");
            chip.className = "usg-chip " + (isExclude ? "is-exc" : "is-inc");
            var label = document.createElement("span");
            label.textContent = getLabel(item);
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "usg-chip-remove";
            btn.textContent = "x";
            btn.setAttribute("aria-label", "Remove " + getLabel(item));
            btn.addEventListener("click", function() {
                onRemove(item);
            });
            chip.appendChild(label);
            chip.appendChild(btn);
            container.appendChild(chip);
        });
    }

    function renderTagSection() {
        var filterText = elTagSearch.value.trim().toLowerCase();
        elTagPicker.innerHTML = "";

        var matches = BOOT.tags.filter(function(tag) {
            return !filterText || tag.text.toLowerCase().indexOf(filterText) >= 0;
        }).slice(0, 40);

        if (matches.length === 0) {
            var emptyRow = document.createElement("div");
            emptyRow.className = "usg-picker-row";
            emptyRow.textContent = BOOT.tags.length === 0
                ? "Type a tag above and press Enter (or + Inc / - Exc)."
                : "No matching tags. Press Enter or click + Inc / - Exc to add custom/nested tag.";
            elTagPicker.appendChild(emptyRow);
        } else {
            matches.forEach(function(tag) {
                var row = document.createElement("div");
                row.className = "usg-picker-row";

                var label = document.createElement("span");
                label.className = "usg-picker-label";
                if (tag.color) {
                    var dot = document.createElement("span");
                    dot.className = "usg-color-dot";
                    dot.style.backgroundColor = "#" + tag.color;
                    label.appendChild(dot);
                }
                var textSpan = document.createElement("span");
                textSpan.textContent = tag.text + (tag.noteCount ? " (" + tag.noteCount + ")" : "");
                label.appendChild(textSpan);

                var acts = document.createElement("span");
                acts.className = "usg-picker-actions";

                var incBtn = document.createElement("button");
                incBtn.type = "button";
                incBtn.className = "usg-btn usg-btn-sm";
                incBtn.textContent = state.tagIn.indexOf(tag.text) >= 0 ? "Included" : "+ Inc";
                incBtn.addEventListener("click", function() {
                    toggleListValue(state.tagIn, state.tagEx, tag.text);
                    renderTagSection();
                    schedulePreview();
                });

                var excBtn = document.createElement("button");
                excBtn.type = "button";
                excBtn.className = "usg-btn usg-btn-sm";
                excBtn.textContent = state.tagEx.indexOf(tag.text) >= 0 ? "Excluded" : "- Exc";
                excBtn.addEventListener("click", function() {
                    toggleListValue(state.tagEx, state.tagIn, tag.text);
                    renderTagSection();
                    schedulePreview();
                });

                acts.appendChild(incBtn);
                acts.appendChild(excBtn);
                row.appendChild(label);
                row.appendChild(acts);
                elTagPicker.appendChild(row);
            });
        }

        renderChips(elTagInChips, state.tagIn, false, function(t) { return t; }, function(t) {
            state.tagIn = state.tagIn.filter(function(item) { return item !== t; });
            renderTagSection();
            schedulePreview();
        });
        renderChips(elTagExcChips, state.tagEx, true, function(t) { return "^" + t; }, function(t) {
            state.tagEx = state.tagEx.filter(function(item) { return item !== t; });
            renderTagSection();
            schedulePreview();
        });
        syncDisabledControls();
        renderActiveSummary();
    }

    function renderNoteSection() {
        var filterText = elNoteSearch.value.trim().toLowerCase();
        elNotePicker.innerHTML = "";

        var matches = BOOT.notes.filter(function(note) {
            return !filterText || note.name.toLowerCase().indexOf(filterText) >= 0;
        }).slice(0, 40);

        if (matches.length === 0) {
            var emptyRow = document.createElement("div");
            emptyRow.className = "usg-picker-row";
            emptyRow.textContent = BOOT.notes.length === 0
                ? "No notes loaded."
                : "No notes match that search.";
            elNotePicker.appendChild(emptyRow);
        } else {
            matches.forEach(function(note) {
                var row = document.createElement("div");
                row.className = "usg-picker-row";

                var label = document.createElement("span");
                label.className = "usg-picker-label";
                label.textContent = note.name;
                label.title = note.name;

                var acts = document.createElement("span");
                acts.className = "usg-picker-actions";

                var incActive = state.noteIn.some(function(item) { return item.uuid === note.uuid; });
                var excActive = state.noteEx.some(function(item) { return item.uuid === note.uuid; });

                var incBtn = document.createElement("button");
                incBtn.type = "button";
                incBtn.className = "usg-btn usg-btn-sm";
                incBtn.textContent = incActive ? "Included" : "+ Inc";
                incBtn.addEventListener("click", function() {
                    toggleNoteValue(state.noteIn, state.noteEx, note);
                    renderNoteSection();
                    schedulePreview();
                });

                var excBtn = document.createElement("button");
                excBtn.type = "button";
                excBtn.className = "usg-btn usg-btn-sm";
                excBtn.textContent = excActive ? "Excluded" : "- Exc";
                excBtn.addEventListener("click", function() {
                    toggleNoteValue(state.noteEx, state.noteIn, note);
                    renderNoteSection();
                    schedulePreview();
                });

                acts.appendChild(incBtn);
                acts.appendChild(excBtn);
                row.appendChild(label);
                row.appendChild(acts);
                elNotePicker.appendChild(row);
            });
        }

        renderChips(elNoteInChips, state.noteIn, false, function(n) { return n.name; }, function(n) {
            state.noteIn = state.noteIn.filter(function(item) { return item.uuid !== n.uuid; });
            renderNoteSection();
            schedulePreview();
        });
        renderChips(elNoteExcChips, state.noteEx, true, function(n) { return "^" + n.name; }, function(n) {
            state.noteEx = state.noteEx.filter(function(item) { return item.uuid !== n.uuid; });
            renderNoteSection();
            schedulePreview();
        });
        syncDisabledControls();
        renderActiveSummary();
    }

    function renderPreview() {
        elUrlBox.innerHTML = "";
        var canOpenUrl = Boolean(preview.hasFilters && preview.hasModeMatch && preview.baseUrl);
        elUrlBox.classList.toggle("is-ready", canOpenUrl);

        if (canOpenUrl) {
            var link = document.createElement("a");
            link.id = "usg-generated-link";
            link.className = "usg-url-link";
            link.href = preview.baseUrl;
            link.textContent = preview.baseUrl;
            link.addEventListener("click", function(event) {
                event.preventDefault();
                handleNavigate();
            });
            elUrlBox.appendChild(link);
        } else {
            var placeholder = document.createElement("span");
            placeholder.className = "usg-url-placeholder";
            placeholder.textContent = !preview.hasFilters
                ? "Select at least one filter to generate a link."
                : "No selected filter applies to the current Search In mode.";
            elUrlBox.appendChild(placeholder);
        }

        elQueryBox.innerHTML = "";
        if (preview.baseSearch) {
            elQueryBox.textContent = preview.baseSearch;
        } else {
            var qEmpty = document.createElement("span");
            qEmpty.className = "usg-url-placeholder";
            qEmpty.textContent = "No query terms yet.";
            elQueryBox.appendChild(qEmpty);
        }

        var warnings = [];
        if (preview.hasFilters && !preview.hasModeMatch) {
            warnings.push("Selected filters are not supported in this Search In mode.");
        }
        if (preview.skippedFilters && preview.skippedFilters.length > 0) {
            warnings.push("Skipped in URL: " + preview.skippedFilters.join(", "));
        }
        if (preview.unknownGroups && preview.unknownGroups.length > 0) {
            elUnknownGroupsWarn.classList.remove("usg-hidden");
            elUnknownGroupsWarn.textContent = "Unrecognized groups: " + preview.unknownGroups.join(", ");
        } else {
            elUnknownGroupsWarn.classList.add("usg-hidden");
            elUnknownGroupsWarn.textContent = "";
        }

        if (warnings.length > 0) {
            elWarningBox.classList.remove("usg-hidden");
            elWarningBox.textContent = warnings.join(" | ");
        } else {
            elWarningBox.classList.add("usg-hidden");
            elWarningBox.textContent = "";
        }

        var canSaveReport = Boolean(preview.hasFilters && preview.hasModeMatch);
        elPreviewStateText.textContent = canOpenUrl ? "Link Ready" : preview.hasFilters ? "Mode Mismatch" : "Waiting";
        elPreviewState.className = "usg-badge" + (canOpenUrl ? " is-primary" : preview.hasFilters ? " is-warn" : "");

        elOpenBtn.disabled = !canOpenUrl;
        elCopyUrlBtn.disabled = !canOpenUrl;
        elCopyQueryBtn.disabled = !preview.baseSearch;
        elSaveNoteBtn.disabled = !canSaveReport;
        elInsertBtn.disabled = !(canSaveReport && BOOT.canInsertInNote);
        elStickyOpenBtn.disabled = !canOpenUrl;
        elStickyCopyBtn.disabled = !canOpenUrl;
        if (!BOOT.canInsertInNote) {
            elInsertBtn.title = "Open from a note selection to insert in-place, or use Save to New Note.";
        }
        updateHeight();
    }

    function refreshPreview() {
        var seq = ++previewSeq;
        callPlugin("preview", buildPayload()).then(function(res) {
            if (seq !== previewSeq || !res) return;
            preview = res;
            renderPreview();
        }).catch(function(err) {
            if (seq !== previewSeq) return;
            showStatus(err && err.message ? err.message : String(err), "error");
        });
    }

    function schedulePreview() {
        renderActiveSummary();
        persistStateLocally();
        showStatus("", "");
        clearTimeout(previewTimer);
        previewTimer = setTimeout(refreshPreview, 50);
    }

    function handleNavigate() {
        if (!preview.baseUrl) return;
        showStatus("Opening link in Amplenote...", "");
        callPlugin("navigate", { url: preview.baseUrl }).then(function() {
            showStatus("Navigated to search view.", "success");
        }).catch(function(err) {
            showStatus(err && err.message ? err.message : String(err), "error");
        });
    }

    function flashButtonText(buttonEl, tempText) {
        var span = buttonEl ? buttonEl.querySelector("span") : null;
        if (!span) return;
        var orig = span.textContent;
        span.textContent = tempText;
        setTimeout(function() {
            span.textContent = orig;
        }, 1400);
    }

    function copyText(text, label, buttonEl) {
        if (!text) return;
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
            navigator.clipboard.writeText(text).then(function() {
                showStatus(label + " copied to clipboard.", "success");
                flashButtonText(buttonEl, "Copied!");
            }).catch(function() {
                showStatus("Clipboard permission denied.", "error");
            });
            return;
        }
        showStatus("Clipboard API unavailable in this environment.", "error");
    }

    function addTagsFromInput(isExclude) {
        var tokens = splitCsv(elTagSearch.value);
        if (tokens.length === 0) return;
        tokens.forEach(function(tag) {
            if (isExclude) {
                toggleListValue(state.tagEx, state.tagIn, tag);
            } else {
                toggleListValue(state.tagIn, state.tagEx, tag);
            }
        });
        elTagSearch.value = "";
        renderTagSection();
        schedulePreview();
    }

    elThemeBtn.addEventListener("click", function() {
        applyThemeByIndex(themeIndex + 1, true);
        var theme = (BOOT.themes || [])[themeIndex];
        if (theme) {
            showStatus("Theme switched to " + theme.label + ".", "");
        }
    });

    elCollapseAllBtn.addEventListener("click", function() {
        setAllSectionsCollapsed(true);
    });

    elExpandAllBtn.addEventListener("click", function() {
        setAllSectionsCollapsed(false);
    });

    Array.prototype.forEach.call(document.querySelectorAll(".usg-preset-btn"), function(btn) {
        btn.addEventListener("click", function() {
            var preset = PRESETS[btn.getAttribute("data-preset")];
            if (!preset) return;
            state.taskOrnote = preset.taskOrnote;
            state.groupIn = preset.groupIn.slice();
            state.groupEx = [];
            state.groupExtraIn = "";
            state.groupExtraEx = "";
            elGroupExtraIn.value = "";
            elGroupExtraExc.value = "";
            renderModeState(true);
            renderGroups();
            persistStateLocally();
            refreshPreview();
            showStatus(preset.label, "success");
        });
    });

    Array.prototype.forEach.call(document.querySelectorAll(".usg-collapse-btn"), function(btn) {
        btn.addEventListener("click", function() {
            var targetId = btn.getAttribute("data-collapse-target");
            var card = targetId ? document.getElementById(targetId) : null;
            if (!card) return;
            var collapsed = card.classList.toggle("is-collapsed");
            btn.setAttribute("aria-expanded", collapsed ? "false" : "true");
            collapsedSections = collapsedSections || {};
            if (card.id) collapsedSections[card.id] = collapsed;
            persistStateLocally();
            callPlugin("saveUiState", buildStateSnapshot()).catch(function() {});
            updateHeight();
        });
    });

    Array.prototype.forEach.call(elModeTabs.querySelectorAll(".usg-mode-btn"), function(btn) {
        btn.addEventListener("click", function() {
            state.taskOrnote = btn.getAttribute("data-mode") || "";
            renderModeState(true);
            schedulePreview();
        });
    });

    elGroupExtraIn.addEventListener("input", function() {
        state.groupExtraIn = elGroupExtraIn.value;
        schedulePreview();
    });
    elGroupExtraExc.addEventListener("input", function() {
        state.groupExtraEx = elGroupExtraExc.value;
        schedulePreview();
    });

    document.getElementById("usg-tag-add-inc").addEventListener("click", function() {
        addTagsFromInput(false);
    });
    document.getElementById("usg-tag-add-exc").addEventListener("click", function() {
        addTagsFromInput(true);
    });

    elTagSearch.addEventListener("input", renderTagSection);
    elTagSearch.addEventListener("keydown", function(event) {
        if (event.key === "Enter") {
            event.preventDefault();
            addTagsFromInput(false);
        }
    });
    elNoteSearch.addEventListener("input", renderNoteSection);

    elExcludeSubtags.addEventListener("change", function() {
        state.excludeSubtags = elExcludeSubtags.checked;
        schedulePreview();
    });
    elKeyword.addEventListener("input", function() {
        state.searchTxt = elKeyword.value;
        schedulePreview();
    });
    elExactMatch.addEventListener("change", function() {
        state.exactMatch = elExactMatch.checked;
        schedulePreview();
    });

    Array.prototype.forEach.call(document.getElementById("usg-op-chips").querySelectorAll(".usg-op-btn"), function(btn) {
        btn.addEventListener("click", function() {
            var token = btn.getAttribute("data-insert") || "";
            elKeyword.value = (elKeyword.value || "") + token;
            state.searchTxt = elKeyword.value;
            elKeyword.focus();
            schedulePreview();
        });
    });

    elOpenBtn.addEventListener("click", handleNavigate);
    elStickyOpenBtn.addEventListener("click", handleNavigate);
    elCopyUrlBtn.addEventListener("click", function() { copyText(preview.baseUrl, "URL", elCopyUrlBtn); });
    elStickyCopyBtn.addEventListener("click", function() { copyText(preview.baseUrl, "URL", elStickyCopyBtn); });
    elCopyQueryBtn.addEventListener("click", function() { copyText(preview.baseSearch, "Search query", elCopyQueryBtn); });

    elSaveNoteBtn.addEventListener("click", function() {
        showStatus("Saving report to new note...", "");
        callPlugin("saveToNewNote", buildPayload()).then(function(res) {
            showStatus((res && res.message) || "Saved to URL-Search Report.", "success");
        }).catch(function(err) {
            showStatus(err && err.message ? err.message : String(err), "error");
        });
    });

    elInsertBtn.addEventListener("click", function() {
        showStatus("Inserting report into note...", "");
        callPlugin("insertReport", buildPayload()).then(function(res) {
            showStatus((res && res.message) || "Inserted report into note.", "success");
        }).catch(function(err) {
            showStatus(err && err.message ? err.message : String(err), "error");
        });
    });

    elResetBtn.addEventListener("click", function() {
        state = {
            taskOrnote: "",
            groupIn: [],
            groupEx: [],
            groupExtraIn: "",
            groupExtraEx: "",
            tagIn: [],
            tagEx: [],
            noteIn: [],
            noteEx: [],
            searchTxt: "",
            exactMatch: false,
            excludeSubtags: false
        };
        elGroupExtraIn.value = "";
        elGroupExtraExc.value = "";
        elTagSearch.value = "";
        elNoteSearch.value = "";
        elKeyword.value = "";
        elExactMatch.checked = false;
        elExcludeSubtags.checked = false;
        collapsedSections = null;
        try {
            if (window.localStorage) {
                window.localStorage.removeItem(STATE_STORAGE_KEY);
            }
        } catch (_err) {
            /* ignore storage restrictions */
        }
        callPlugin("resetState", {}).catch(function() {});
        renderModeState(true);
        renderGroups();
        renderTagSection();
        renderNoteSection();
        refreshPreview();
        showStatus("Filters reset.", "");
    });

    if (elExpandBtn) {
        elExpandBtn.addEventListener("click", function() {
            persistStateLocally();
            callPlugin("saveUiState", buildStateSnapshot()).then(function() {
                return callPlugin("openFullScreen", {});
            }).catch(function(err) {
                showStatus(err && err.message ? err.message : String(err), "error");
            });
        });
    }

    document.addEventListener("keydown", function(event) {
        if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
            if (preview.hasFilters && preview.hasModeMatch && preview.baseUrl) {
                event.preventDefault();
                handleNavigate();
            }
        } else if (event.key === "Escape") {
            showStatus("", "");
        }
    });

    initTheme();
    initSavedState();
    renderModeState(false);
    renderGroups();
    renderTagSection();
    renderNoteSection();
    renderPreview();
    if (!BOOT.initialPreview && (
        state.groupIn.length || state.groupEx.length || state.groupExtraIn || state.groupExtraEx ||
        state.tagIn.length || state.tagEx.length || state.noteIn.length || state.noteEx.length ||
        (state.searchTxt && state.searchTxt.trim())
    )) {
        refreshPreview();
    }
    if (typeof ResizeObserver === "function") {
        new ResizeObserver(updateHeight).observe(document.body);
    }
})();
</script>
</body>
</html>`;
}
