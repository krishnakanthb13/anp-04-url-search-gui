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
  ├─► buildSearchUrl(parsed)         ──► mode-scoped https://www.amplenote.com/notes...
  │     └─► ends with "?" (no supported filters for mode) → alert NO_MODE_MATCH
  ├─► buildSearchQuery(parsed)       ──► group:... in:... ...
  ├─► buildReportSummary(...)        ──► Markdown summary with skipped-filter & modifier details
  └─► executeSearchAction(app, ...)  ──► createNote+insertContent | navigate | replaceSelection
```

---

## Core Modules

### 1. Entry Point ([url-search-gui.js](url-search-gui.js))
Exports `USG.insertText["Hack"](app)`:
1. Fetches note handles once via `fetchNoteHandles(app)`.
2. Opens the 12-input filter prompt via `promptSearchCriteria(app, noteHandles, noteHandlesE)`. If cancelled (`!result`), alerts `MESSAGES.CANCELLED` and exits.
3. Parses the prompt tuple via `parseSearchInputs(result)` and checks `hasAnyFilter(parsed)` (otherwise alerts `MESSAGES.MISSING_FILTER`).
4. Checks `hasSupportedFiltersForMode(parsed)`; if no selected filter is representable in the chosen mode, alerts `MESSAGES.NO_MODE_MATCH` and exits. Otherwise builds `baseUrl` via `buildSearchUrl(parsed)`.
5. Builds `baseSearch` and `resultText` via `lib/builders/index.js`.
6. Dispatches the selected action via `executeSearchAction(app, parsed.actionResult, baseUrl, resultText)` and notifies `MESSAGES.COMPLETED`.
7. Catches any error, logs via `console.error`, and alerts `error?.message || String(error)`.

### 2. Constants ([lib/constants.js](lib/constants.js))
- `PROMPT_TITLE`, `PROMPT_ACTIONS` (`"new_note"`, `"open"`), `GROUP_OPTIONS` (`None` + 18 categorized Amplenote group filters), `SEARCH_IN_OPTIONS` (`""`, `"jots"`, `"tasks"`, `"calendar"`).
- `buildPromptInputs(noteHandles, noteHandlesE = noteHandles)`: Builds the 12 Amplenote prompt input descriptors (include/exclude group dropdowns, optional additional-group comma-separated fields, tag pickers, note pickers, keyword input, `Search in` selector, and `Exact Keyword Match` / `Exclude Child Subtags` checkboxes).
- `BASE_URLS`: Pinned HTTPS endpoints for `notes`, `jots`, `tasks`, and `calendar` (all prefixed with `https://www.amplenote.com/notes` for `app.navigate()` compatibility).
- `MODE_SUPPORTED_PARAMS` & `MODE_LABELS`: Defines mode-specific URL parameter sets (`""`: `group/tag/query`, `jots`: `tag/query`, `tasks`: `tag/references/query`, `calendar`: `references`) and display names.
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

### 4. Input Parser ([lib/inputParser.js](lib/inputParser.js))
- `splitAndTrim(value)`: Returns `[]` for non-strings; otherwise splits on `,`, trims each item, and drops empty tokens (`.filter(Boolean)`).
- `normalizeTagList(value)`: Normalizes a `type: "tags"` prompt value that may be a comma-separated string **or** an array into a deduplicated tag array.
- `mergeUniqueValues(primaryValue, extraValues = [])`: Combines a dropdown selection with extra parsed values into a deduplicated array.
- `formatSearchKeyword(searchTxt, exactMatch = false)`: Trims first (returning `""` for whitespace-only), wraps plain keywords in `"..."` when `exactMatch` is enabled, while preserving already-quoted strings or expressions containing capitalized boolean operators (`AND`, `OR`, `NOT`).
- `resolveExcludedTags(tagsArrayIn, tagsArrayEx, excludeSubtags = false)`: Normalizes tag inputs, then appends `tag/` for each included tag (when `excludeSubtags` is true and the tag does not already end with `/`), deduplicating against the excluded list.
- `parseSearchInputs(result)`: Validates `Array.isArray(result)`, handles the current 12-input tuple (named `CURRENT_INPUT_COUNT`, with optional appended action) as well as legacy 9/10/11-element tuples, and extracts `raw`, `actionResult`, `taskOrnote`, `searchTxt`, `exactMatch`, `excludeSubtags`, normalized filter arrays, and `unknownGroups` (group values not in `GROUP_VALUES`).
- `hasAnyFilter(parsed)`: Guards non-objects and checks whether any parsed filter list is non-empty or `searchTxt.trim().length > 0`.

### 5. Builders ([lib/builders/](lib/builders/))
Re-exported through [lib/builders/index.js](lib/builders/index.js):
- **[urlBuilder.js](lib/builders/urlBuilder.js)**:
  - `buildSearchUrl(parsed)`: Resolves the target base URL via `Object.hasOwn(BASE_URLS, taskOrnote)`, applies `resolveExcludedTags` and `formatSearchKeyword`, scopes parameters using `MODE_SUPPORTED_PARAMS`, and encodes values with `encodeURIComponent()`, `ENCODED_COMMA` (`%2C`), and `ENCODED_EXCLUDE_PREFIX` (`%5E`).
  - `hasSupportedFiltersForMode(parsed)`: Reports whether the chosen mode can represent at least one selected filter in the URL (used instead of brittle string checks).
  - References use only the single documented `references=<uuid>` form; extra/excluded references are surfaced as `Extra Note References` by `getUnsupportedFiltersForMode`.
  - `getUnsupportedFiltersForMode(parsed)`: Returns labels (`"Groups"`, `"Tags"`, `"Note References"`, `"Extra Note References"`, `"Keyword"`) for populated filters that cannot be represented in the target mode/URL.
- **[queryBuilder.js](lib/builders/queryBuilder.js)** (`buildSearchQuery(parsed)`): Formats `group:`, `in:` (including `^tag/` subtag exclusions), quoted note names (each name wrapped in `"..."` with embedded quotes escaped), and formatted keyword text separated by single spaces.
- **[reportBuilder.js](lib/builders/reportBuilder.js)**:
  - `formatDateTime(now = new Date())`: Validates `Date` instances and formats `{ currentDate: "YYYY-MM-DD", currentTime: "HH:MM:SS" }`.
  - `buildReportSummary(parsed, baseSearch, baseUrl, now = new Date())`: Formats the Markdown summary with backtick-sanitized `baseSearch`, a parenthesized URL (escaped so `)` cannot truncate the Markdown link), and single-line sanitized group/tag/note/keyword fields (newlines collapsed, backticks neutralized, pipes escaped). Includes mode-aware `Search In`, `Skipped Filters`, and `Unrecognized Groups`.

---

## Build System
- **Bundler**: [esbuild.js](../esbuild.js) (`node esbuild.js 04`).
- **Output**: [build/url-search-gui.compiled.js](build/url-search-gui.compiled.js) — tree-shaken ESM wrapped in `(() => { ... return USG; })();` for Amplenote evaluation.
