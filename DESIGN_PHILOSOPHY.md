# Design Philosophy — URL-Search GUI Plugin

## Goal
Make Amplenote's advanced URL and in-app search filters (`group`, `tag`, `references`, `query`, and section routing across Notes, Tasks, and Calendar) accessible from a single guided prompt—turning error-prone query syntax into predictable, reusable URLs and note reports.

---

## Core Ideologies

### 1. Pure Builders, Isolated `app.*` Side Effects
All input parsing ([lib/inputParser.js](lib/inputParser.js)) and output construction ([lib/builders/](lib/builders/)) are pure functions that operate solely on plain JavaScript values and `Date` inputs. Only [lib/amplenoteApi.js](lib/amplenoteApi.js) and the slim entry point [url-search-gui.js](url-search-gui.js) interact with Amplenote's `app` interface, keeping business logic fast to test in isolation without mocking UI state.

### 2. Defensive Boundaries & Meaningful Failures
Prompt inputs and API responses can be partial, cancelled, or malformed:
- **Single-Fetch Note Handles**: `fetchNoteHandles` calls `app.filterNotes()` once instead of twice, halving API latency while feeding both include and exclude pickers.
- **Strict Validation**: Public functions validate `app`, prompt arrays, parsed objects, and `Date` instances up front so invalid calls fail with clear contextual errors rather than opaque `TypeError`s deep in string formatting.
- **Clean Token Normalization**: `splitAndTrim` drops blank/whitespace-only CSV entries so accidental commas like `"work, , urgent,"` never pollute generated URLs or queries.

### 3. Safe Output Generation (URLs, Queries & Markdown)
Generated artifacts go straight into Amplenote navigation and user notes:
- **Pinned Origin & URI Encoding**: `buildSearchUrl` resolves only against the hardcoded `https://www.amplenote.com/` endpoints in `BASE_URLS` (guarded by `Object.hasOwn`) and passes all user filter values through `encodeURIComponent()`.
- **Whitespace-Clean Search Syntax**: `buildSearchQuery` avoids leading or double spaces around note references while preserving Amplenote's `^` exclusion syntax.
- **Markdown-Safe Reports**: `buildReportSummary` wraps the in-app search query in inline code backticks (neutralizing embedded backticks) rather than `<...>` angle brackets, preventing HTML-tag ambiguity or Markdown formatting corruption inside notes.

### 4. Zero-Config Portability
The plugin requires no `app.settings` keys, external npm dependencies, or network requests, and compiles cleanly to a single Amplenote-compatible IIFE bundle.
