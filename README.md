# URL-Search GUI Plugin

Build, preview, save, or directly open filtered Amplenote search URLs and in-app search queries through a guided prompt UI—without memorizing query parameters or URL-encoding syntax.

---

## Quick Start (Manual Installation)

1. **Create a Plugin Note**: In Amplenote, create a new note (for example, `URL-Search GUI`).
2. **Add Metadata Table**: At the top of the note, add a two-column metadata table with `name` (e.g., `URL-Search GUI`) and `description` (zero `setting` rows are required).
3. **Insert Code Block**: Below the table, add a JavaScript code block (` ```javascript `).
4. **Paste Compiled Bundle**: Copy the contents of [build/url-search-gui.compiled.js](build/url-search-gui.compiled.js) into the code block.
5. **Activate**: Enable the plugin note under **Account Settings** → **Plugins**.

---

## Features & Usage

### `insertText`: `Hack`
Invoke `{URL-Search GUI: Hack}` inside any Amplenote note to open the search filter prompt:

| Field | Type | Applies To | Notes |
| :--- | :--- | :--- | :--- |
| **Groups to Include / Exclude** | `string` (comma-separated) | Notes | Supports Amplenote group tokens such as `archived`, `deleted`, `vault`, `plugin`, `untagged`, `created`, `public`, `shared`, `shareReceived`, `notCreated`, `shareSent`, `thisWeek`, `today`, `taskLists`, `saving`, `stale`, `indexing`. |
| **Tags to Include / Exclude** | `tags` (`limit: 10`) | Notes, Tasks | Multi-tag inclusion and exclusion (`^tag`). |
| **Note to Include / Exclude** | `note` | Calendar, Tasks | Populated from `app.filterNotes()`; filters by referenced note UUID in URLs and note name in search queries. |
| **Enter keyword** | `string` | All | Partial or full search text (`query=` parameter). |
| **Search in** | `select` | All | Targets **Notes** (`""` → `/notes?`), **Tasks** (`"tasks"` → `/notes/tasks?`), or **Calendar** (`"calendar"` → `/notes/calendar?`). |

### Actions
- **Save to New Note** (`new_note`): Creates a note titled `URL-Search Report` tagged `["url-search-reports"]` and inserts the Markdown summary (including the backtick-wrapped search query, clickable search URL, input selections, and timestamp).
- **Open URL Directly** (`open`): Navigates directly to the constructed `https://www.amplenote.com/...` URL via `app.navigate()`.
- **Submit (Default)**: Inserts the Markdown report summary at the current cursor/selection via `app.context.replaceSelection()`.

---

## Configuration

Zero configuration is required—this plugin reads no `app.settings` keys or environment variables.

---

## Development, Build & Testing

- **Bundle**: `node esbuild.js 04` (outputs [build/url-search-gui.compiled.js](build/url-search-gui.compiled.js))
- **Unit & Integration Tests** (53/53 passing across 7 suites):
  - Windows PowerShell: `$env:NODE_OPTIONS="--experimental-vm-modules"; npx jest "anp-04-url-search-gui/test" --verbose`
  - POSIX / bash: `NODE_OPTIONS="--experimental-vm-modules" npx jest "anp-04-url-search-gui/test" --verbose`
- **Format & Lint**: `npx prettier --check "anp-04-url-search-gui/url-search-gui.js" "anp-04-url-search-gui/lib/**/*.js" "anp-04-url-search-gui/test/*.js"` and `npx eslint "anp-04-url-search-gui/"`

---

## Documentation & Project Structure

```text
anp-04-url-search-gui/
├── url-search-gui.js             # Slim ESM entry point (exports USG)
├── README.md                     # Usage guide and quick start
├── CODE_DOCUMENTATION.md         # Module-by-module technical reference
├── DESIGN_PHILOSOPHY.md          # Architectural principles and rationale
├── SECURITY.md                   # Security audit report
├── build/
│   └── url-search-gui.compiled.js# Amplenote-ready IIFE bundle
├── lib/
│   ├── constants.js              # Prompt config, base URLs, report defaults, messages
│   ├── amplenoteApi.js           # Hardened app.* API wrappers
│   ├── inputParser.js            # Pure prompt-tuple parsing and filter validation
│   └── builders/
│       ├── index.js              # Barrel re-exporting all builders
│       ├── urlBuilder.js         # Amplenote URL builder with URI encoding
│       ├── queryBuilder.js       # In-app search query string builder
│       └── reportBuilder.js      # Timestamp formatter and Markdown report builder
└── test/                         # Jest suites, execution log, and test reports
```

- [CODE_DOCUMENTATION.md](CODE_DOCUMENTATION.md) — Detailed API and module reference
- [DESIGN_PHILOSOPHY.md](DESIGN_PHILOSOPHY.md) — Design rationale and tradeoffs
- [SECURITY.md](SECURITY.md) — Security audit findings and verification status
- [test/url-search-gui.test.md](test/url-search-gui.test.md) — Latest Jest test report
