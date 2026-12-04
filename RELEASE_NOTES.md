# Release Notes: URL-Search GUI Plugin

## v0.0.33 (2026-12-04)

**Interactive Peek Viewer & Full Screen Search Builder Release**

This release brings full visual search building across **Notes**, **Jots**, **Tasks**, and **Calendar**, adding Peek Viewer & Full Screen GUIs, bounded pinned link history, an 8-theme cycler, container-query responsiveness, two-step confirmation safety, and comprehensive security & test hardening.

### 🚀 New Features
- **Interactive Peek Viewer & Full Screen GUIs (`appOption`)**: Launch `Search GUI (Peek Viewer)` in the Amplenote sidebar (with automatic Full Screen fallback on mobile and an in-header **Full Screen** button) or `Search GUI (Full Screen)` for a dedicated Search Builder + sticky Live Command Center workspace.
- **Clickable Link Navigation & Live Query Preview**: Generates live, URI-encoded Amplenote search links (`https://www.amplenote.com/notes...`) and in-app queries (`group:`, `in:`, `@"Note"`, boolean expressions) with one-click navigation directly inside Amplenote.
- **Quick Filter Presets**: Apply common filters in one click with **Untagged Notes**, **Edited Today**, **Shared w/ Me**, **Active Plugins**, and **Vault Notes**.
- **Link History Modal & Pinning**: Retains your last **20** generated links (newest first) with **Open**, **Copy**, **Pin/Unpin** (up to **3** pinned links exempt from rolling eviction), single-row **Delete**, pin-safe **Clear** (keeps pinned entries intact), and a dedicated **Save to History** button in the Live Command Center.
- **8-Theme Cycling Switcher**: Toggle across 4 Light palettes (*Mint Studio*, *Nordic Slate*, *Warm Paper*, *Violet Mist*) and 4 Dark palettes (*Midnight Teal*, *Obsidian Gold*, *Arctic Aurora*, *Emerald Night*), persisted cleanly in `localStorage`.
- **Categorized Group Toggles & Searchable Tag/Note Pickers**: Multi-select `+`/`-` group toggles alongside Additional Groups CSV fields, searchable `app.getTags()` suggestions with validated color dots and note counts, recently opened note pickers, **Exact Match (`"..."`)**, **Exclude Child Subtags (`^tag/`)**, and quick-insert operator chips (`"phrase"`, `AND`, `OR`, `NOT`, `( )`).

### ⚡ Improvements
- **Mode-Aware Section Disabling & Auto-Focus**: Switching **Search In** tabs (`Notes`, `Jots`, `Tasks`, `Calendar`) automatically enables & expands supported filter sections while disabling & collapsing unsupported ones, plus manual **Collapse All / Expand All** controls.
- **Embed-Width Container Queries**: `.usg-layout` adapts via `@container (min-width: 720px)` keyed off the embed's own width (keeping narrow Peek sidebars single-column even on ultrawide monitors) with a `@supports not` viewport-media fallback.
- **Two-Step Confirmation Guards**: Destructive controls (**Reset**, history **Clear**, and per-row **Delete**) arm on the first click (`Confirm reset?`, `Confirm clear?`, `Confirm delete?`) and auto-revert after 4 seconds if unconfirmed, with at most one control armed at a time.
- **Note-Navigation Persistence & Zero Flash Reloads**: Filter selections, collapsed sections, and link history survive Amplenote note switches via host sandbox state + guarded `localStorage`, and loading placeholders only flash on fresh renders (`!lastGuiState`).
- **Keyboard Shortcuts & Copy Feedback**: Press `Ctrl/Cmd + Enter` to open a ready link, `Enter` in the tag filter box to add tags, and `Escape` to dismiss status toasts or close the History modal.
- **Testable Modular Embed Architecture**: Extracted DOM-free state/history helpers (`lib/ui/embedState.js`) and the dependency-injected controller (`lib/ui/embedScriptFactory.js`) serialized via `lib/ui/embedScript.js` so tests execute the real controller in `jsdom`.

### 🐛 Bug Fixes
- **Include/Exclude Group Integrity (F1)**: Unified toggle reducer reconciles CSV extras so a group can never appear on both include and exclude lists at the same time.
- **Strict Shape-Based Prompt Parsing (F2)**: Replaced length-only tuple branching with type-based `detectPromptShape()` throwing a clear `TypeError` on unrecognized inputs.
- **Raw UI Snapshot Persistence (F3)**: Preserved raw `_state` alongside merged preview payloads so free-text extras are not absorbed into toggle arrays across reloads.
- **Failed Preview Action Guard (F4)**: Cleared stale preview URLs and disabled open/copy/save buttons whenever a preview call fails.
- **Hardened Navigation URL Validation (F5)**: Upgraded `isAllowedSearchUrl()` to `new URL()` host/protocol/`/notes` path validation to reject look-alike origins.
- **Report HTML Injection Hardening (F6)**: Escaped `<` and `>` to `&lt;` / `&gt;` inside `sanitizeInline` for saved Markdown reports.
- **Fresh-Render Flash & Mode Sync Fixes (F7–F10)**: Keyed loading screen off `!lastGuiState`, targeted `["untagged"]` only in the `Untagged Notes` preset, derived `MODE_CAPABILITIES` from `MODE_SUPPORTED_PARAMS`, and made post-open full-screen plugin-note navigation non-throwing.

### 📚 Documentation & Testing
- **Walkthrough & Directory Links**: Published [YouTube Walkthrough](https://youtu.be/8Kzep71umQw) and official [Amplenote Plugin Directory](https://www.amplenote.com/plugins/vewHxrqobCUGj2LUAYtdXGL1) listing.
- **Release & Documentation Suite**: Added GPL v3 `LICENSE`, `RELEASE_NOTES.md`, `SOCIAL_MEDIA.md`, and `youtube/PREP.md`; synchronized `README.md` (with plugin note metadata table), `CODE_DOCUMENTATION.md`, `DESIGN_PHILOSOPHY.md`, `SECURITY.md`, and `ds.md`.
- **Verification**: **137/137 tests passing across 9 Jest suites** (including 31 `jsdom` + helper tests in `test/embedScript.test.js`), Prettier `--check` clean, ESLint clean, and production IIFE bundle rebuilt cleanly (`151.31 KB`).
