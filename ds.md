# anp-04-url-search-gui — Peek Viewer & Full Screen GUI Implementation Record

**Date:** 2026-12-04  
**Status:** ✅ Completed & Verified  
**Scope:** `url-search-gui.js`, `lib/**`, `lib/ui/**`, `test/**`, `build/url-search-gui.compiled.js`, docs

---

## 1. Verification Summary

| Check | Result |
| :--- | :--- |
| Jest (`anp-04-url-search-gui/test`) | ✅ **95/95 pass, 8 suites** (`14.899 s`) |
| Prettier `--check` | ✅ Clean (`All matched files use Prettier code style!`) |
| ESLint | ✅ Clean (exit `0`) |
| Bundle (`node esbuild.js 04`) | ✅ Rebuilt & verified (`build/url-search-gui.compiled.js`) |
| Security scan | ✅ `0` dynamic `innerHTML`, `0` `eval()`/`document.write`, origin-checked `app.navigate()` |

---

## 2. Implemented Deliverables

### Entry Points (`url-search-gui.js`)
- **`appOption`**:
  - `"Search GUI (Peek Viewer)"`: Calls `openPeekViewer(app)` (`app.openSidebarEmbed({ id: "url-search-gui", aspectRatio: 1 }, { view: "peek" })` with numeric aspect-ratio fallback and automatic mobile fallback to `openFullScreenViewer(app)` when `openSidebarEmbed` returns `false`).
  - `"Search GUI (Full Screen)"`: Calls `openFullScreenViewer(app)` (`app.openEmbed({ view: "fullscreen" })` + `app.navigate("https://www.amplenote.com/notes/plugins/" + pluginUUID)`).
- **`renderEmbed(app, ...args)`**: Sets immediate loading HTML (`setEmbedLoadingHTML`) on the initial render only (`!hasRenderedEmbed`) so note switches do not flash `"Loading..."`, fetches notes (`fetchNoteHandles`), tags (`fetchTagList`), and theme variables (`getEmbedStyleProperties`) in parallel, adapts to `app.context?.renderEmbedTarget` (`"peekViewer"` vs `"section"`), and restores `initialState` / `initialPreview` across Amplenote note-navigation reloads into `renderSearchGuiHtml(...)`.
- **`onEmbedCall(app, action, payload)`**: Handles `"preview"` (single source of truth via `buildCriteriaFromGuiPayload` + existing builders, while updating host `lastGuiState`), `"saveUiState"` (persisting collapse/filter snapshot), `"resetState"` (clearing `lastGuiState` on Reset), `"navigate"` (`navigateToSearchUrl`), `"saveToNewNote"`, `"insertReport"`, and `"openFullScreen"`.
- **`insertText["Hack"]`**: Preserved intact with all existing prompt features and `hasSupportedFiltersForMode(parsed)`.

### Constants, API Wrappers & Input Parser
- **`lib/constants.js`**: Added `category` metadata (`Folders`, `Tags & People`, `Shared`, `Date`, `Tasks`, `Low-Level`) to `GROUP_OPTIONS` and exported `EMBED_CONFIG`.
- **`lib/amplenoteApi.js`**: Added `fetchTagList(app)`, `navigateToSearchUrl(app, url)`, `openFullScreenViewer(app)`, `openPeekViewer(app)`, `setEmbedLoadingHTML(app, html)`, and `getEmbedStyleProperties(app)`.
- **`lib/inputParser.js`**: Added `buildCriteriaFromGuiPayload(payload)` normalizing GUI arrays, note objects, flags, and `unknownGroups` into the standard `parsed` shape.

### Pure UI Modules (`lib/ui/`)
- **`lib/ui/embedStyles.js`**: `sanitizeStyleProperties()` and `buildEmbedStyles()` inheriting Amplenote theme CSS variables, defining **8 `[data-theme="..."]` palettes (4 light + 4 dark)** with `@media (prefers-color-scheme: dark)` fallback, `.usg-toolbar` / `.usg-preset-btn` styling, `@container` (`460px`, `600px`) and `@media` (`640px`, `900px`, `980px`) breakpoints for narrow/medium/wide viewports, `:focus-visible` rings, and `prefers-reduced-motion` support.
- **`lib/ui/embedHtml.js`**: `EMBED_THEMES`, `escapeHtml()`, `serializeJsonForScript()`, and `renderSearchGuiHtml()` providing:
  - Header with SVG brand badge, **Theme Cycler button** (`#usg-theme-btn` cycling 4 light + 4 dark themes, persisted via guarded `localStorage`), live active-filter counter pill, **Full Screen** expand button (Peek Viewer), and **Reset**.
  - **Quick Presets** strip (`#usg-presets-row`: `Untagged Tasks`, `Edited Today`, `Shared With Me`, `Active Plugins`, `Vault Notes`) + **Collapse All / Expand All** toolbar (`#usg-collapse-all-btn`, `#usg-expand-all-btn`).
  - Keyboard shortcuts (`Ctrl/Cmd + Enter` to open ready link, `Enter` in `#usg-tag-search` to add tags, `Escape` to clear status toast) and visual `"Copied!"` flash feedback (`flashButtonText`).
  - **Mode-aware disabling & auto-collapse/expand**: Switching `Search In` (`Notes`, `Jots`, `Tasks`, `Calendar`) disables interactive inputs/buttons inside unsupported filter cards (`.usg-card.is-disabled` + disabled controls), auto-collapses unsupported sections, and auto-expands supported ones.
  - **Note-navigation persistence**: `initSavedState()` / `persistStateLocally()` (`"usg_embed_state"` in guarded `localStorage`) paired with host `initialState`/`initialPreview` preserves filters, active mode, and section collapse state when Amplenote re-invokes `renderEmbed` on note changes (or when switching Peek -> Full Screen), clearing only on **Reset**.
  - Segmented `Search in` mode tabs (`Notes`, `Jots`, `Tasks`, `Calendar`) with mode-aware dimming/badges and live **Active Filters** quick-remove chip bar.
  - Collapsible accordion filter cards (`Groups`, `Tags`, `Note References`, `Keyword & Operators`) with live selection counts.
  - Multi-select categorized group toggles (`+`/`-`) + additional group inputs + live `unknownGroups` warnings.
  - Searchable tag picker (`app.getTags()` color + noteCount) + custom/nested tag add + `Exclude Child Subtags (^tag/)` toggle.
  - Searchable note picker (`app.filterNotes(undefined, "opened")`) + single-reference URL hint.
  - Keyword input + `Exact Match ("...")` toggle + quick-insert operator chips (`"phrase"`, `AND`, `OR`, `NOT`, `( )`).
  - **Live Command Center** with clickable generated link (`callPlugin("navigate", { url })`), live in-app query preview, **Open Link**, **Copy URL**, **Copy Query**, **Save to New Note**, **Insert in Note**, plus a **sticky bottom quick-bar** on narrow/mobile screens (`<= 640px`).

---

## 3. Test Coverage & Documentation
- **New/Updated Suites**:
  - `test/embedUi.test.js` (7 tests) — 8 light/dark `[data-theme]` palettes, Collapse/Expand All, mode auto-collapse/disable, `initialState` hydration, presets, keyboard shortcuts, CSS/HTML escaping, script breakout defense, Peek Viewer & Full Screen rendering.
  - `test/url-search-gui.test.js` (14 tests) — Added `appOption`, `renderEmbed` note-navigation state persistence / no-flash check, and `onEmbedCall` (`saveUiState`, `resetState`) tests.
  - `test/amplenoteApi.test.js` (21 tests) — Added `fetchTagList`, `navigateToSearchUrl`, `openPeekViewer`, `openFullScreenViewer`, `setEmbedLoadingHTML`, and `getEmbedStyleProperties` tests.
  - `test/inputParser.test.js` (19 tests) — Added `buildCriteriaFromGuiPayload` tests.
  - `test/constants.test.js` (5 tests) — Added `GROUP_OPTIONS` category and `EMBED_CONFIG` assertions.
  - `test/helpers/createMockApp.js` — Added mock defaults for `getTags`, `openSidebarEmbed`, `openEmbed`, and embed context methods.
- **Docs & Reports**: Updated `README.md`, `CODE_DOCUMENTATION.md`, `DESIGN_PHILOSOPHY.md`, `SECURITY.md`, and `test/url-search-gui.test.{log,txt,md}`.
