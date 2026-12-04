# URL-Search GUI Plugin

Build, preview, save, or directly open filtered Amplenote search URLs and in-app search queries across **Notes**, **Jots**, **Tasks**, and **Calendar** through either a guided prompt (`insertText`) or an interactive **Peek Viewer / Full Screen GUI** (`appOption`)—without memorizing query parameters or URL-encoding syntax.

- **Install from Amplenote Plugin Directory:** [URL-Search GUI Plugin](https://www.amplenote.com/plugins/vewHxrqobCUGj2LUAYtdXGL1)
- **Video Walkthrough:** [Watch on YouTube](https://youtu.be/8Kzep71umQw)

---

## Installation

- **Quick Install:** Install directly from the official Amplenote Plugin Directory: [URL-Search GUI Plugin](https://www.amplenote.com/plugins/vewHxrqobCUGj2LUAYtdXGL1).

### Manual Installation

1. **Create a Plugin Note**: In Amplenote, create a new note (for example, `URL-Search GUI`).
2. **Add Metadata Table**: At the top of the note, add a two-column metadata table (`name`, `description`, optional `icon`; zero `setting` rows are required):

| Field | Value |
| :--- | :--- |
| `name` | URL-Search GUI |
| `description` | Interactive Peek Viewer, Full Screen GUI, and prompt builder for Amplenote search links and queries |
| `icon` | manage_search |

3. **Insert Code Block**: Below the table, add a JavaScript code block (` ```javascript `).
4. **Paste Compiled Bundle**: Copy the contents of [build/url-search-gui.compiled.js](build/url-search-gui.compiled.js) into the code block.
5. **Activate**: Enable the plugin note under **Account Settings** → **Plugins**.

---

## Features & Usage

### `appOption`: Interactive GUI (Peek Viewer & Full Screen)
Launch directly from Quick Open (`Ctrl-O` / `Cmd-O`) using either app-wide option:
- **`Search GUI (Peek Viewer)`**: Opens the interactive Search Builder inside Amplenote's Peek Viewer sidebar (`app.openSidebarEmbed`, automatically falling back to Full Screen on mobile), with a **Full Screen** expand button in the header.
- **`Search GUI (Full Screen)`**: Opens a dedicated Search Builder & sticky Live Preview workspace (`app.openEmbed`); the workspace uses a two-column layout on wide screens and collapses to one column on narrow screens.

Both views include **responsive two-column (wide) / single-column (narrow) layout** driven by the embed's own width (container queries), **mode-aware section disabling & automatic expand/collapse**, **persistent filter & accordion state** across Amplenote note switches (host sandbox memory + guarded `localStorage`, cleared only on **Reset**, without flashing a loading screen after first render), a **link history (last 20, pin up to 3)** in a dedicated modal, an **8-theme cycler (4 light + 4 dark palettes)** persisted in `localStorage`, **Quick Presets** (`Untagged Notes`, `Edited Today`, `Shared w/ Me`, `Active Plugins`, `Vault Notes`), **Collapse All / Expand All** section controls, keyboard shortcuts (`Ctrl/Cmd + Enter` to open link, `Enter` in tag search to add tags, `Escape` to clear status toasts or close the history modal), categorized multi-select group toggles, searchable tag suggestions (with colors & note counts from `app.getTags()`), searchable note pickers, `Exact Match` / `Exclude Child Subtags` switches, operator quick-insert pills (`"phrase"`, `AND`, `OR`, `NOT`, `( )`), a **clickable generated URL link** that navigates Amplenote directly (`app.navigate()`), and **Copy URL**, **Copy Query**, **Save to New Note**, **Save to History**, and **Reset** actions.

### History & pinning
The **History** button opens a modal of your last 20 generated search links (newest first). Each row offers **Open**, **Copy**, **Pin/Unpin**, and **Delete** (removes that single entry); **Clear** removes unpinned entries while keeping pinned entries intact. Pin up to **3** links so they survive both the rolling buffer and **Clear** (the badge shows `N saved · M pinned`, and pinned rows are marked with 📌). History and pin state persist in guarded `localStorage` and are mirrored to the host, and are cleared by **Reset**.

### Two-step confirmation on destructive actions
**Reset**, history **Clear**, and per-row **Delete** never run on a single click. The first click only *arms* the button — its label changes to `Confirm reset?` / `Confirm clear?` / `Confirm delete?` and it highlights in red — and a second click executes the action. If you don't confirm within **4 seconds** the button reverts to normal and nothing happens. Only one destructive button can be armed at a time.

### `insertText`: `Hack`
Invoke `{URL-Search GUI: Hack}` inside any Amplenote note to open the search filter prompt:

| Field | Type | Applies To | Notes |
| :--- | :--- | :--- | :--- |
| **Select Group to Include / Exclude** | `select` | Notes | Single-select dropdown covering all 18 Amplenote groups (`Folders: Archived`, `Folders: Deleted`, `Folders: Vault`, `Folders: Active Plugin Notes`, `Tags: Untagged`, `People: Person Notes`, `Shared: ...`, `Date: Today`, `Date: This Week`, `Tasks: Notes Containing Tasks (taskLists)`, `Low-Level: Saving / Stale / Indexing`). |
| **Additional Groups to Include / Exclude** | `string` (optional, comma-separated) | Notes | Amplenote `select` inputs allow one selection; use these optional fields to combine 2+ groups (e.g. `taskLists, thisWeek`). Values are merged and deduplicated with the dropdown selection. |
| **Tags to Include / Exclude** | `tags` (`limit: 10`) | Notes, Tasks, Jots | Supports nested tags (`parent/child`) and exclusion (`^tag`). |
| **Note to Include / Exclude** | `note` | Calendar, Tasks | Populated from `app.filterNotes(undefined, "opened")` (recently opened first); filters by note UUID in URLs and note name in search queries. |
| **Enter keyword** | `string` | Notes, Tasks, Jots | Supports partial matches, exact quotes (`"word"`), and capitalized boolean operators (`AND`, `OR`, `NOT`) with parentheses. |
| **Search in** | `select` | All | Targets **Notes** (`""` → `/notes?`), **Jots** (`"jots"` → `/notes/jots?`), **Tasks** (`"tasks"` → `/notes/tasks?`), or **Calendar** (`"calendar"` → `/notes/calendar?`). |
| **Exact Keyword Match** | `checkbox` | Notes, Tasks, Jots | Wraps plain keywords in double quotes (`"..."`) while leaving already-quoted or `AND`/`OR`/`NOT` expressions intact. |
| **Exclude Child Subtags** | `checkbox` | Notes, Tasks, Jots | Automatically appends `^tag/` for each included tag (`in: work,^work/`) to isolate parent tags without child subtags. |

### Mode Compatibility
URL generation automatically scopes parameters to what each Amplenote view supports:
- **Notes**: `group=`, `tag=`, `query=`
- **Jots**: `tag=`, `query=`
- **Tasks**: `tag=`, `references=`, `query=`
- **Calendar**: `references=` only

If none of your chosen filters apply to the selected mode, the plugin alerts you instead of opening an unfiltered view; if partial filters are omitted for a mode, the report lists them under `Skipped Filters`.

> **Note reference limitation:** the Amplenote API reference documents comma/`^` negation for **tag** filters only. To stay within the documented behavior, URLs use a single included note reference (`references=<uuid>`); additional included or excluded references are reported under `Skipped Filters` as `Extra Note References`.

### Actions
- **Save to New Note** (`new_note`): Creates a note titled `URL-Search Report` tagged `["-reports/-url-search-reports"]` and appends the Markdown summary (backtick-wrapped search query, clickable search URL, included/excluded groups, tags, notes, modifiers, and timestamp) using `app.insertNoteContent`.
- **Open URL Directly** (`open`): Navigates directly to the constructed `https://www.amplenote.com/...` URL via `app.navigate()` and surfaces an error if navigation returns `false`.
- **Submit (Default)**: Inserts the Markdown report summary at the current cursor/selection via `app.context.replaceSelection()`.

---

## Configuration

Zero configuration is required—this plugin reads no `app.settings` keys or environment variables.

---

## Development, Build & Testing

- **Bundle**: `node esbuild.js 04` (outputs [build/url-search-gui.compiled.js](build/url-search-gui.compiled.js)). Re-run this after pulling or editing source changes before publishing (`build/` is gitignored in the parent mono-repo root, though tracked inside the plugin submodule).
- **Unit & Integration Tests** (137/137 passing across 9 suites, including a jsdom suite that executes the real embed controller):
  - Windows PowerShell: `$env:NODE_OPTIONS="--experimental-vm-modules"; npx jest "anp-04-url-search-gui/test" --verbose`
  - POSIX / bash: `NODE_OPTIONS="--experimental-vm-modules" npx jest "anp-04-url-search-gui/test" --verbose`
- **Format & Lint**: `npx prettier --check "anp-04-url-search-gui/url-search-gui.js" "anp-04-url-search-gui/lib/**/*.js" "anp-04-url-search-gui/test/**/*.js"` and `npx eslint "anp-04-url-search-gui/"`

---

## Documentation & Project Structure

```text
anp-04-url-search-gui/
├── url-search-gui.js             # Slim ESM entry point (exports USG)
├── README.md                     # Usage guide and quick start
├── CODE_DOCUMENTATION.md         # Module-by-module technical reference
├── DESIGN_PHILOSOPHY.md          # Architectural principles and rationale
├── SECURITY.md                   # Security audit report
├── ds.md                         # Bug/edge-case audit and fix status
├── build/
│   └── url-search-gui.compiled.js# Amplenote-ready IIFE bundle
├── lib/
│   ├── constants.js              # Prompt config, base URLs, mode maps, embed config, group values
│   ├── amplenoteApi.js           # Hardened app.* API wrappers (graceful degradation, embed launchers, note insert)
│   ├── inputParser.js            # Pure prompt & GUI payload parsing, tag/keyword/subtag normalization
│   ├── ui/
│   │   ├── embedStyles.js        # Theme-aware responsive CSS for Peek Viewer & Full Screen embeds
│   │   ├── embedState.js         # Pure, DOM-free filter-state + history helpers
│   │   ├── embedScriptFactory.js # Dependency-injected embed controller (click/bridge logic)
│   │   ├── embedScript.js        # Serializes the controller + helpers into the inline <script>
│   │   └── embedHtml.js          # Safe HTML/DOM generator for interactive Search GUI embeds
│   └── builders/
│       ├── index.js              # Barrel re-exporting all builders
│       ├── urlBuilder.js         # Mode-aware Amplenote URL builder with URI encoding
│       ├── queryBuilder.js       # In-app search query string builder
│       └── reportBuilder.js      # Timestamp formatter and Markdown-safe report builder
└── test/                         # Jest suites, execution log, test reports, and test/helpers/
```

- [CODE_DOCUMENTATION.md](CODE_DOCUMENTATION.md) — Detailed API and module reference
- [DESIGN_PHILOSOPHY.md](DESIGN_PHILOSOPHY.md) — Design rationale and tradeoffs
- [SECURITY.md](SECURITY.md) — Security audit findings and verification status
- [ds.md](ds.md) — Code audit: bugs, edge cases, fixes, and verification status
- [test/url-search-gui.test.md](test/url-search-gui.test.md) — Latest Jest test report
