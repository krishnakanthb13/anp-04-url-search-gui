# Code Documentation — URL-Search GUI Plugin

## Overview
URL-Search GUI (`anp-04-url-search-gui`) is a modular ES-module Amplenote plugin compiled by [esbuild.js](../esbuild.js) into a self-contained IIFE ([build/url-search-gui.compiled.js](build/url-search-gui.compiled.js)). All pure parsing, URL/query construction, and report formatting live under `lib/`, while all `app.*` side effects are isolated inside [lib/amplenoteApi.js](lib/amplenoteApi.js).

---

## Execution Flow

```text
USG.insertText["Hack"](app)
  ├─► fetchNoteHandles(app)          ──► single app.filterNotes() call
  ├─► promptSearchCriteria(app, ...) ──► app.prompt(...) (null → alert CANCELLED)
  ├─► parseSearchInputs(result)      ──► normalized arrays + raw values
  ├─► hasAnyFilter(parsed)           ──► false → alert MISSING_FILTER
  ├─► buildSearchUrl(parsed)         ──► https://www.amplenote.com/...
  ├─► buildSearchQuery(parsed)       ──► group:... in:... ...
  ├─► buildReportSummary(...)        ──► Markdown summary with timestamp
  └─► executeSearchAction(app, ...)  ──► createNote+insertContent | navigate | replaceSelection
```

---

## Core Modules

### 1. Entry Point ([url-search-gui.js](url-search-gui.js))
Exports `USG.insertText["Hack"](app)`:
1. Fetches note handles once via `fetchNoteHandles(app)`.
2. Opens the filter prompt via `promptSearchCriteria(app, noteHandles, noteHandlesE)`. If cancelled (`!result`), alerts `MESSAGES.CANCELLED` and exits.
3. Parses the prompt tuple via `parseSearchInputs(result)` and verifies at least one filter exists with `hasAnyFilter(parsed)` (otherwise alerts `MESSAGES.MISSING_FILTER` and exits).
4. Builds `baseUrl`, `baseSearch`, and `resultText` via `lib/builders/index.js`.
5. Dispatches the selected action via `executeSearchAction(app, parsed.actionResult, baseUrl, resultText)` and notifies `MESSAGES.COMPLETED`.
6. Catches any error, logs via `console.error`, and alerts `error?.message || String(error)`.

### 2. Constants ([lib/constants.js](lib/constants.js))
- `PROMPT_TITLE`, `PROMPT_ACTIONS` (`"new_note"`, `"open"`), `SEARCH_IN_OPTIONS` (`""`, `"tasks"`, `"calendar"`).
- `buildPromptInputs(noteHandles, noteHandlesE = noteHandles)`: Builds the 8 Amplenote prompt input descriptors, defaulting `noteHandlesE` to `noteHandles`.
- `BASE_URLS`: Pinned HTTPS endpoints for `notes`, `tasks`, and `calendar`.
- `REPORT_NOTE_CONFIG`: `{ title: "URL-Search Report", tags: ["url-search-reports"] }`.
- `MESSAGES`: User-facing alert strings (`CANCELLED`, `MISSING_FILTER`, `COMPLETED`).

### 3. Amplenote API Wrapper ([lib/amplenoteApi.js](lib/amplenoteApi.js))
All exported functions guard `app` via `assertApp(app)` and wrap `app.*` calls in contextual `try/catch` blocks:
- `fetchNoteHandles(app)`: Calls `app.filterNotes()` once, normalizes non-arrays to `[]`, and returns `[handles, handles]`.
- `promptSearchCriteria(app, noteHandles, noteHandlesE = noteHandles)`: Calls `app.prompt(...)` with `PROMPT_TITLE`, `PROMPT_ACTIONS`, and `buildPromptInputs(...)`.
- `showAlert(app, message)`: Awaits `app.alert(String(message ?? ""))` and logs failures to `console.error` without throwing.
- `executeSearchAction(app, actionResult, baseUrl, resultText)`:
  - `"new_note"`: Calls `app.createNote(...)`, asserts a truthy `noteUUID`, and calls `app.insertContent({ uuid: noteUUID }, resultText)`.
  - `"open"`: Asserts a non-empty string `baseUrl` and calls `app.navigate(baseUrl)`.
  - Default: Asserts `typeof app.context?.replaceSelection === "function"` and calls `app.context.replaceSelection(resultText)`.

### 4. Input Parser ([lib/inputParser.js](lib/inputParser.js))
- `splitAndTrim(value)`: Returns `[]` for non-strings; otherwise splits on `,`, trims each item, and drops empty tokens (`.filter(Boolean)`).
- `parseSearchInputs(result)`: Validates `Array.isArray(result)`, unpacks the 9-element prompt tuple, and extracts `raw`, `actionResult`, `taskOrnote`, `searchTxt`, and normalized arrays (`groupArrayIn/Ex`, `tagsArrayIn/Ex`, `referenceUuidIn/Ex`, `referenceNameIn/Ex` via `noteIn?.uuid` / `noteIn?.name`).
- `hasAnyFilter(parsed)`: Guards non-objects and checks whether any parsed filter list is non-empty or `searchTxt.trim().length > 0`.

### 5. Builders ([lib/builders/](lib/builders/))
Re-exported through [lib/builders/index.js](lib/builders/index.js):
- **[urlBuilder.js](lib/builders/urlBuilder.js)** (`buildSearchUrl(parsed)`): Resolves the target base URL via `Object.hasOwn(BASE_URLS, taskOrnote)`, encodes `group`, `tag`, and `references` parameters using `ENCODED_COMMA` (`%2C`) and `ENCODED_EXCLUDE_PREFIX` (`%5E`) with `encodeURIComponent()`, and appends `query=` when `searchTxt` is a non-empty string.
- **[queryBuilder.js](lib/builders/queryBuilder.js)** (`buildSearchQuery(parsed)`): Formats `group:`, `in:`, note names, and keyword text separated by single spaces, prefixing excluded items with `^`.
- **[reportBuilder.js](lib/builders/reportBuilder.js)**:
  - `formatDateTime(now = new Date())`: Validates `Date` instances and formats `{ currentDate: "YYYY-MM-DD", currentTime: "HH:MM:SS" }`.
  - `buildReportSummary(parsed, baseSearch, baseUrl, now = new Date())`: Formats the Markdown summary, wrapping `baseSearch` in backtick-sanitized inline code (or `"None"` when empty) and linking `baseUrl`.

---

## Build System
- **Bundler**: [esbuild.js](../esbuild.js) (`node esbuild.js 04`).
- **Output**: [build/url-search-gui.compiled.js](build/url-search-gui.compiled.js) — tree-shaken ESM wrapped in `(() => { ... return USG; })();` for Amplenote evaluation.
