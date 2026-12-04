# Code Documentation — URL-Search GUI Plugin

## Overview
URL-Search GUI (`anp-04-url-search-gui`) is a modular ES-module Amplenote plugin compiled by [esbuild.js](../esbuild.js) into a self-contained IIFE ([build/url-search-gui.compiled.js](build/url-search-gui.compiled.js)). All pure parsing, keyword/subtag normalization, URL/query construction, and report formatting live under `lib/`, while all `app.*` side effects are isolated inside [lib/amplenoteApi.js](lib/amplenoteApi.js).

---

## Execution Flow

```text
USG.insertText["Hack"](app)
  ├─► fetchNoteHandles(app)          ──► single app.filterNotes(undefined, "opened") call
  ├─► promptSearchCriteria(app, ...) ──► app.prompt(...) (null → alert CANCELLED)
  ├─► parseSearchInputs(result)      ──► normalized arrays, modifiers & raw values
  ├─► hasAnyFilter(parsed)           ──► false → alert MISSING_FILTER
  ├─► hasSupportedFiltersForMode()   ──► false → alert NO_MODE_MATCH
  ├─► buildSearchUrl / Query / Report
  └─► executeSearchAction(app, ...)  ──► createNote+insertNoteContent | navigate | replaceSelection

USG.appOption["Search GUI (Peek Viewer)" | "Search GUI (Full Screen)"](app)
  ├─► openPeekViewer(app) / openFullScreenViewer(app)
  ├─► renderEmbed(app, ...args)      ──► loads notes, tags, theme vars → renderSearchGuiHtml()
  └─► onEmbedCall(app, action, payload)
        ├─► "preview"                ──► buildCriteriaFromGuiPayload() + builders → live URL/query (+ _state)
        ├─► "saveUiState" / "resetState" ──► persist/clear host GUI state & history
        ├─► "recordHistory" / "saveHistory" ──► sync bounded/pinned link history
        ├─► "navigate"               ──► navigateToSearchUrl() (new URL() validated app.navigate)
        ├─► "saveToNewNote" / "insertReport" ──► executeSearchAction() + recordHistory()
        └─► "openFullScreen"         ──► openFullScreenViewer()
```

---

## Core Modules

### 1. Entry Point ([url-search-gui.js](url-search-gui.js))
Exports `USG.insertText["Hack"](app)`, `USG.appOption` (`"Search GUI (Peek Viewer)"`, `"Search GUI (Full Screen)"`), `renderEmbed(app, ...args)`, and `onEmbedCall(app, action, payload)`:
1. **Prompt flow (`insertText["Hack"]`)**: Fetches note handles, opens the 12-input prompt, parses inputs, validates filters & mode support, builds URL/query/report, executes the chosen action, and alerts completion or wrapped error.
2. **GUI launchers (`appOption`)**: Calls `openPeekViewer(app)` or `openFullScreenViewer(app)` and alerts on launch failures.
3. **Embed renderer (`renderEmbed`)**: Sets an immediate loading state via `setEmbedLoadingHTML` only on a fresh render (no persisted state, so note switches don't flash), loads note handles, tags (`fetchTagList`), and theme variables (`getEmbedStyleProperties`) in parallel, detects `renderEmbedTarget` (`"peekViewer"` vs `"section"`), passes the persisted `lastGuiState` + `lastHistory`, and returns `renderSearchGuiHtml(...)`.
4. **Embed RPC bridge (`onEmbedCall`)**: Handles `"preview"` (live URL/query/warning state, persisting the raw `_state` snapshot), `"saveUiState"`, `"resetState"` (clears state **and** history), `"navigate"` (`navigateToSearchUrl` + history), `"recordHistory"`, `"saveToNewNote"` / `"insertReport"` (`executeSearchAction` + history), and `"openFullScreen"`.

### 2. Constants ([lib/constants.js](lib/constants.js))
- `PROMPT_TITLE`, `PROMPT_ACTIONS` (`"new_note"`, `"open"`), `GROUP_OPTIONS` (`None` + 18 categorized Amplenote group filters with `category` metadata), `SEARCH_IN_OPTIONS` (`""`, `"jots"`, `"tasks"`, `"calendar"`), and `EMBED_CONFIG` (`id`, `aspectRatio`, `pluginUrlPrefix`, `allowedUrlPrefix`, `allowedUrlHost`, `allowedUrlPathPrefix`, `confirmTimeoutMs` — the 4000 ms window in which an armed destructive button must be confirmed before it reverts).
- `buildPromptInputs(noteHandles, noteHandlesE = noteHandles)`: Builds the 12 Amplenote prompt input descriptors (include/exclude group dropdowns, optional additional-group comma-separated fields, tag pickers, note pickers, keyword input, `Search in` selector, and `Exact Keyword Match` / `Exclude Child Subtags` checkboxes).
- `BASE_URLS`: Pinned HTTPS endpoints for `notes`, `jots`, `tasks`, and `calendar` (all prefixed with `https://www.amplenote.com/notes` for `app.navigate()` compatibility).
- `MODE_SUPPORTED_PARAMS` & `MODE_LABELS`: Defines mode-specific URL parameter sets (`""`: `group/tag/query`, `jots`: `tag/query`, `tasks`: `tag/references/query`, `calendar`: `references`) and display names.
- `MODE_CAPABILITIES`: Single source of truth for per-mode UI capability flags (`groups`, `tags`, `notes`, `keyword`) **derived from `MODE_SUPPORTED_PARAMS`**, so the URL builder and the embed GUI can never drift.
- `HISTORY_CONFIG`: `{ max: 20, maxPinned: 3, storageKey: "usg_embed_history" }` bounds the search-link history ring buffer; `maxPinned` caps how many entries can be pinned so they survive eviction.
- `REPORT_NOTE_CONFIG`: `{ title: "URL-Search Report", tags: ["-reports/-url-search-reports"] }`.
- `GROUP_VALUES`: Set of selectable group identifiers used to flag unrecognized values typed into the Additional Groups fields.
- `MESSAGES`: User-facing alert strings (`CANCELLED`, `MISSING_FILTER`, `NO_MODE_MATCH`, `COMPLETED`).

### 3. Amplenote API Wrapper ([lib/amplenoteApi.js](lib/amplenoteApi.js))
All exported functions guard `app` via `assertApp(app)` and wrap `app.*` calls in contextual `try/catch` blocks:
- `fetchNoteHandles(app)`: Calls `app.filterNotes(undefined, "opened")` once, normalizes non-arrays to `[]`, and returns two independent copies `[handles, handles]`. If the fetch fails it logs and degrades to `[[], []]` so note-picker availability cannot block tag/group/keyword searches.
- `promptSearchCriteria(app, noteHandles, noteHandlesE = noteHandles)`: Calls `app.prompt(...)` with `PROMPT_TITLE`, `PROMPT_ACTIONS`, and `buildPromptInputs(...)`.
- `showAlert(app, message)`: Awaits `app.alert(String(message ?? ""))` and logs failures to `console.error` without throwing.
- `executeSearchAction(app, actionResult, baseUrl, resultText)`:
  - `"new_note"`: Calls `app.createNote(...)`, asserts a truthy `noteUUID`, then inserts via the documented `app.insertNoteContent(handle, resultText, { atEnd: true })`, falling back to the legacy `app.insertContent` alias on older hosts.
  - `"open"`: Asserts a non-empty string `baseUrl`, awaits `app.navigate(baseUrl)`, and throws if `navigate` returns `false`.
  - Default: Asserts `typeof app.context?.replaceSelection === "function"`, calls it, and throws when it reports `false` (selection lost / invalid markdown) so the user is not told the insert succeeded.
  - Errors are wrapped with a contextual message and the original error attached as `cause`.
- `fetchTagList(app)`: Safely queries `app.getTags()`, sorts by `noteCount` descending then `text`, and degrades to `[]` if unavailable or failing.
- `navigateToSearchUrl(app, url)`: Rejects any URL that fails `isAllowedSearchUrl(url)` — a `new URL()` check requiring `https:`, host `www.amplenote.com`, and a `/notes` (or `/notes/...`) path, so look-alike origins/paths are refused — before calling `app.navigate(url)`.
- `isAllowedSearchUrl(url)`: Exported predicate implementing the origin/path validation above (used by tests and the navigate wrapper).
- `openPeekViewer(app)` & `openFullScreenViewer(app)`: Launch `app.openSidebarEmbed` (with numeric aspectRatio fallback and mobile fallback to `app.openEmbed`) and `app.openEmbed` + plugin note navigation. After `app.openEmbed` succeeds, the follow-up plugin-note navigation is **best-effort** (rejections are logged, never thrown, since the embed is already open).
- `setEmbedLoadingHTML(app, html)` & `getEmbedStyleProperties(app)`: Wrap embed loading placeholders and CSS custom-property retrieval.

### 4. Input Parser ([lib/inputParser.js](lib/inputParser.js))
- `splitAndTrim(value)`: Returns `[]` for non-strings; otherwise splits on `,`, trims each item, and drops empty tokens (`.filter(Boolean)`).
- `normalizeTagList(value)`: Normalizes a `type: "tags"` prompt value that may be a comma-separated string **or** an array into a deduplicated tag array.
- `mergeUniqueValues(primaryValue, extraValues = [])`: Combines a dropdown selection with extra parsed values into a deduplicated array.
- `formatSearchKeyword(searchTxt, exactMatch = false)`: Trims first (returning `""` for whitespace-only), wraps plain keywords in `"..."` when `exactMatch` is enabled, while preserving already-quoted strings or expressions containing capitalized boolean operators (`AND`, `OR`, `NOT`).
- `resolveExcludedTags(tagsArrayIn, tagsArrayEx, excludeSubtags = false)`: Normalizes tag inputs, then appends `tag/` for each included tag (when `excludeSubtags` is true and the tag does not already end with `/`), deduplicating against the excluded list.
- `parseSearchInputs(result)`: Validates `Array.isArray(result)`, then **detects the tuple shape by element type** (`detectPromptShape`) rather than by length — the current 12-input tuple (with optional appended action) or a legacy 8+ tuple whose tail booleans (`exactMatch`, `excludeSubtags`) and string action are resolved by type. Throws a clear `TypeError` on an unrecognized shape instead of silently mis-mapping fields. Extracts `raw`, `actionResult`, `taskOrnote`, `searchTxt`, `exactMatch`, `excludeSubtags`, normalized filter arrays, and `unknownGroups` (group values not in `GROUP_VALUES`).
- `hasAnyFilter(parsed)`: Guards non-objects and checks whether any parsed filter list is non-empty or `searchTxt.trim().length > 0`.
- `buildCriteriaFromGuiPayload(payload)`: Converts structured JSON from the embed UI (`groupIn/Ex`, `tagIn/Ex`, `noteIn/Ex`, `searchTxt`, `taskOrnote`, `exactMatch`, `excludeSubtags`) into the standard parsed criteria object.

### 5. UI Embed Modules ([lib/ui/](lib/ui/))
- **[embedState.js](lib/ui/embedState.js)**: Pure, DOM-free helpers (exported individually and as `EMBED_STATE_FUNCTIONS` for serialization): `createEmptyState`, `splitCsv`, `mergeUnique`, `cloneState`, `getMergedGroups`, `toggleGroupInclude/Exclude`, `toggleTagInclude/Exclude`, `toggleNote`, `buildCriteriaPayload`, `normalizeSnapshot`, `sanitizeHexColor`, `getModeCapabilities`, `trimHistory`, `addHistoryEntry`, `togglePinHistoryEntry`, `removeHistoryEntry`, `clearUnpinnedHistory`, `normalizeHistory`. The toggles guarantee a value can never exist on both the include and exclude sides (including CSV "Additional Groups" extras), and `buildCriteriaPayload` merges extras while dropping any accidental duplicates. `trimHistory`/`addHistoryEntry` never evict pinned entries, `togglePinHistoryEntry` enforces `maxPinned` (unpinning the oldest pin when exceeded), `removeHistoryEntry` deletes a single `(url, baseSearch)` entry, and `clearUnpinnedHistory` removes only unpinned items while preserving pinned entries.
- **[embedScriptFactory.js](lib/ui/embedScriptFactory.js)**: `createEmbedController({ win, doc, boot, config, helpers })` — the dependency-injected browser controller (themes, persistence, accordions, active-summary chips, group/tag/note pickers, live preview, navigation, save-to-note, **Save to History** action button, and the **link-history modal** with per-entry **Pin/Unpin/Open/Copy/Delete** and pin-safe **Clear**). **Destructive actions (Reset, Clear, per-row Delete) are guarded by `guardDestructiveButton(spec)`**: the first click only *arms* the button (label → `Confirm …?`, `is-armed` class, `data-confirm`), a second click within `config.confirmTimeoutMs` (default 4000 ms) runs the action, and an unconfirmed timer reverts it untouched; only one control may be armed at a time (`activeConfirmRevert`), and dynamically-rebuilt rows re-resolve their element via `getNode()`. Pin, save, delete, and clear changes are mirrored to the host via `saveHistory`. It references every dependency through parameters, so its `toString()` can be serialized into the page and the same factory can be unit-tested in jsdom.
- **[embedScript.js](lib/ui/embedScript.js)**: `buildEmbedScriptBody(boot, config)` serializes the controller factory plus the `EMBED_STATE_FUNCTIONS` helpers and bootstrap/config JSON into one safe inline `<script>` (escapes `<`, U+2028, U+2029).
- **[embedStyles.js](lib/ui/embedStyles.js)**: `sanitizeStyleProperties()` and `buildEmbedStyles()` inherit Amplenote CSS custom properties, define 8 `[data-theme="..."]` palettes (4 light: `light-teal`, `light-ocean`, `light-paper`, `light-lavender`; 4 dark: `dark-midnight`, `dark-obsidian`, `dark-nord`, `dark-forest`) with `@media (prefers-color-scheme: dark)` fallback, style `.usg-card.is-disabled` and the history modal, and provide **container-query** two-column (wide) / single-column (narrow) layouts (`@container (min-width: 720px)`) with a viewport-media fallback for hosts lacking container support, plus `@container` (460px, 600px) and `@media` (640px) refinements.
- **[embedHtml.js](lib/ui/embedHtml.js)**: `EMBED_THEMES` (labels are plain palette names — **no `1/4`-style ordinal counters**), `EMBED_PRESETS`, `escapeHtml()`, `serializeJsonForScript()`, and `renderSearchGuiHtml()` build the interactive Peek Viewer / Full Screen HTML document using DOM element creation (`textContent`, no dynamic `innerHTML`), `window.callAmplenotePlugin` for live previews and click-to-navigate links, mode-aware control disabling and automatic expand/collapse, persisted UI & filter state (`"usg_embed_state"`), a **link-history modal** (`"usg_embed_history"`, last 20, pin up to 3), an 8-theme cycler (`"usg_embed_theme"`), quick-filter presets, Collapse All / Expand All controls, and keyboard shortcuts (`Ctrl/Cmd + Enter`, `Enter` in tag search, `Escape`).

### 6. Builders ([lib/builders/](lib/builders/))
Re-exported through [lib/builders/index.js](lib/builders/index.js):
- **[urlBuilder.js](lib/builders/urlBuilder.js)**:
  - `buildSearchUrl(parsed)`: Resolves the target base URL via `Object.hasOwn(BASE_URLS, taskOrnote)`, applies `resolveExcludedTags` and `formatSearchKeyword`, scopes parameters using `MODE_SUPPORTED_PARAMS`, and encodes values with `encodeURIComponent()`, `ENCODED_COMMA` (`%2C`), and `ENCODED_EXCLUDE_PREFIX` (`%5E`).
  - `hasSupportedFiltersForMode(parsed)`: Reports whether the chosen mode can represent at least one selected filter in the URL (used instead of brittle string checks).
  - References use only the single documented `references=<uuid>` form; extra/excluded references are surfaced as `Extra Note References` by `getUnsupportedFiltersForMode`.
  - `getUnsupportedFiltersForMode(parsed)`: Returns labels (`"Groups"`, `"Tags"`, `"Note References"`, `"Extra Note References"`, `"Keyword"`) for populated filters that cannot be represented in the target mode/URL.
- **[queryBuilder.js](lib/builders/queryBuilder.js)** (`buildSearchQuery(parsed)`): Formats `group:`, `in:` (including `^tag/` subtag exclusions), quoted note names (each name wrapped in `"..."` with embedded quotes escaped), and formatted keyword text separated by single spaces.
- **[reportBuilder.js](lib/builders/reportBuilder.js)**:
  - `formatDateTime(now = new Date())`: Validates `Date` instances and formats `{ currentDate: "YYYY-MM-DD", currentTime: "HH:MM:SS" }`.
  - `buildReportSummary(parsed, baseSearch, baseUrl, now = new Date())`: Formats the Markdown summary with backtick-sanitized `baseSearch`, a parenthesized URL (escaped so `)` cannot truncate the Markdown link), and single-line sanitized group/tag/note/keyword fields (newlines collapsed, backticks neutralized, **angle brackets escaped to `&lt;`/`&gt;` so a field cannot inject raw HTML**, pipes escaped). Includes mode-aware `Search In`, `Skipped Filters`, and `Unrecognized Groups`.

---

## Build System
- **Bundler**: [esbuild.js](../esbuild.js) (`node esbuild.js 04`).
- **Output**: [build/url-search-gui.compiled.js](build/url-search-gui.compiled.js) — tree-shaken ESM wrapped in `(() => { ... return USG; })();` for Amplenote evaluation.
