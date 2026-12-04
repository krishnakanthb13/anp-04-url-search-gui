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
- **Clean Token Normalization**: `splitAndTrim` drops blank/whitespace-only CSV entries so accidental commas never pollute URLs or queries.
- **Pinned Origin & Markdown-Safe Reports**: `buildSearchUrl` resolves only against hardcoded `BASE_URLS` entries via `Object.hasOwn()` and `encodeURIComponent()`, while `buildReportSummary` wraps the in-app search query in inline code backticks (neutralizing embedded backticks) rather than `<...>` angle brackets.
