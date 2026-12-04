# Design Philosophy — URL-Search GUI Plugin

## Goal
Make Amplenote's advanced URL and in-app search filters (`group`, `tag`, `references`, `query`, exact quotes, subtag isolation, and section routing across Notes, Jots, Tasks, and Calendar) accessible from a single guided prompt—turning error-prone query syntax into predictable, mode-valid URLs and note reports.

---

## Core Ideologies

### 1. Pure Builders, Isolated `app.*` Side Effects
All input parsing, keyword/subtag normalization ([lib/inputParser.js](lib/inputParser.js)), and output construction ([lib/builders/](lib/builders/)) are pure functions that operate solely on plain JavaScript values and `Date` inputs. Only [lib/amplenoteApi.js](lib/amplenoteApi.js) and the slim entry point [url-search-gui.js](url-search-gui.js) interact with Amplenote's `app` interface, keeping business logic fast to test in isolation without mocking UI state.

### 2. Mode-Accurate URL Scoping & Amplenote Compliance
Amplenote's search modes support different URL parameters and constraints:
- **Notes** supports `group=`, `tag=`, and `query=`; **Jots** supports `tag=` and `query=`; **Tasks** supports `tag=`, `references=`, and `query=`; **Calendar** supports `references=` only.
- **`app.navigate()` Prefix Constraint**: Every generated base URL starts with `https://www.amplenote.com/notes` (including `/notes/jots`, `/notes/tasks`, and `/notes/calendar`) so `app.navigate()` always accepts the URL and surfaces `false` returns as explicit errors.
- **No Silent Empty Navigation**: When all user-entered filters are unsupported in the selected mode, the plugin alerts `MESSAGES.NO_MODE_MATCH` instead of navigating to an unfiltered screen. Partial mismatches are noted in the report summary under `Skipped Filters`.

### 3. Power-User Search Ergonomics Without Memorization
Amplenote's search documentation highlights patterns that are tedious to type repeatedly:
- **Categorized Group Dropdowns + Multi-Group Fallback**: Because Amplenote's `app.prompt` `type: "select"` is single-select only, Include/Exclude Group dropdowns cover all 18 documented groups (`Folders: Archived`, `Tasks: Notes Containing Tasks (taskLists)`, `People: Person Notes`, etc.) for zero-typing single selection, while optional `Additional Groups` comma-separated fields merge and deduplicate extra groups when combining 2+ groups.
- **Exact Phrase Matching (`"..."`)**: Checking `Exact Keyword Match` wraps plain keywords in double quotes while smartly leaving already-quoted terms and capitalized `AND` / `OR` / `NOT` boolean expressions untouched.
- **Parent-Tag Isolation (`in: tag,^tag/`)**: Checking `Exclude Child Subtags` automatically appends `^tag/` exclusions for every included tag so users can inspect a parent tag without child subtag noise.
- **Recently Opened Note Pickers**: `fetchNoteHandles` passes `"opened"` sort order in a single `app.filterNotes(undefined, "opened")` call, halving latency and surfacing relevant notes first.

### 4. Defensive Boundaries & Safe Output Generation
- **Strict Validation**: Public functions validate `app`, prompt arrays, parsed objects, and `Date` instances up front so invalid calls fail clearly.
- **Format-Agnostic Token Normalization**: `normalizeTagList` accepts either a comma-separated string or an array for `type: "tags"` values, so tag filters are never silently dropped; `splitAndTrim` additionally drops blank/whitespace-only CSV entries so accidental commas never pollute URLs or queries. Unrecognized group values are surfaced in the report instead of failing silently.
- **Graceful Degradation**: Note handles only feed the optional note pickers, so a `filterNotes` failure logs and continues with empty option lists rather than blocking a tag/group/keyword search.
- **Documented API Paths**: New report notes are written with the documented `app.insertNoteContent` (falling back to the legacy `insertContent` alias), and `replaceSelection`'s `false` return is treated as a real failure so the user is never told an insert succeeded when it did not.
- **Pinned Origin & Markdown-Safe Reports**: `buildSearchUrl` resolves only against hardcoded `BASE_URLS` entries via `Object.hasOwn()` and `encodeURIComponent()`. `buildReportSummary` wraps the in-app search query in inline code backticks (neutralizing embedded backticks), escapes `(`/`)` in the URL so it cannot truncate the Markdown link, and collapses newlines/escapes backticks and pipes in raw fields.
- **Verified URL Semantics Only**: The `references=` parameter uses the single documented form. Multi-value and `^`-negated reference filters are not confirmed by the API reference, so extras are reported under `Skipped Filters` rather than emitted speculatively.

### 5. Dual-Surface Embed GUI (Peek Viewer & Full Screen)
- **Zero Duplicated Logic**: The embed UI delegates live URL/query computation and validation to the host via `window.callAmplenotePlugin("preview", payload)` so there is a single source of truth across both the prompt and embed surfaces.
- **Iframe-Safe Navigation**: Clicking the generated search link inside the embed iframe intercepts default anchor behavior and calls `window.callAmplenotePlugin("navigate", { url })`, which checks the `https://www.amplenote.com/notes` prefix and drives `app.navigate(url)` cleanly at the host level.
- **Native Multi-Select, Mode Auto-Focus & Navigation Persistence**: Unlike `app.prompt`'s single-select `select` control, the embed UI provides multi-select group toggles, searchable tag/note pickers, mode-aware disabling + automatic collapse/expand of unsupported vs supported sections when switching `Search In`, persisted filter/accordion state across Amplenote note navigation (`lastGuiState` + guarded `localStorage`, cleared only on **Reset**, without repeating loading flashes after first render), one-click filter presets, Collapse All / Expand All accordion controls, keyboard shortcuts, an 8-theme cycler (4 light + 4 dark palettes on top of Amplenote's `getStyleProperties()` variables), and automatic `@container`/`@media` layout adaptation across narrow Peek Viewers (`<= 600px`), tablets, and wide Full Screen workspaces (`>= 900px`).
