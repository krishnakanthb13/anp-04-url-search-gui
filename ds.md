# anp-04-url-search-gui — Code Audit & Remediation Record

**Date:** 2026-12-04
**Status:** ✅ All findings fixed, verified, and covered by tests
**Scope:** `url-search-gui.js`, `lib/**`, `lib/ui/**`, `test/**`, `build/url-search-gui.compiled.js`, docs

---

## 1. Verification Summary (post-fix)

| Check | Result |
| :--- | :--- |
| Jest (`anp-04-url-search-gui/test`) | ✅ **137/137 pass, 9 suites** |
| New UI behavior suite (`test/embedScript.test.js`) | ✅ Executes the **real rendered `<script>` in jsdom** (31 tests) |
| Prettier `--check` | ✅ Clean (`All matched files use Prettier code style!`) |
| ESLint | ✅ Clean (exit `0`) |
| Bundle (`node esbuild.js 04`) | ✅ Rebuilt; parsed and evaluated end-to-end (renders HTML, exposes all handlers) |
| Security | ✅ No dynamic `innerHTML`, `eval`, `document.write`; `navigate` host/path-validated |

---

## 2. Findings — Before → After

| # | Severity | Area | Status | Fix |
| :- | :--- | :--- | :--- | :--- |
| F1 | High (correctness) | Extra-group text vs pill toggles desync → `group=archived,…,^archived` | ✅ Fixed | Single reducer in `lib/ui/embedState.js`; extras are reconciled on every toggle and the pill renders from merged state |
| F2 | High (correctness) | `parseSearchInputs` branch chosen by length mis-mapped fields | ✅ Fixed | Type-based shape detection (`detectPromptShape`) + explicit `TypeError` on unknown shapes |
| F3 | Medium (integrity) | `preview` persisted merged snapshot vs raw `saveUiState` → extras absorbed | ✅ Fixed | Embed ships raw `_state` alongside criteria; host prefers `_state` in `buildGuiStateSnapshot` |
| F4 | Medium (integrity) | Failed preview left stale actionable URL | ✅ Fixed | `refreshPreview().catch` now calls `resetPreview()` + disables actions |
| F5 | Medium (security) | `startsWith` origin check accepted look-alikes | ✅ Fixed | `isAllowedSearchUrl()` parses with `new URL()` (protocol + host + `/notes` path) |
| F6 | Low–Med (security) | Report `sanitizeInline` missed `<`/`>` | ✅ Fixed | Angle brackets escaped to `&lt;`/`&gt;` in saved reports |
| F7 | Low | One-shot `hasRenderedEmbed` never flashed again | ✅ Fixed | Flash keyed on `!lastGuiState` (fresh launch / after Reset), no note-switch flash |
| F8 | Low | "Untagged Tasks" preset was an OR of two groups | ✅ Fixed | Preset now targets `["untagged"]` only, relabeled "Untagged Notes" |
| F9 | Low | Mode support duplicated (`MODE_META` vs `MODE_SUPPORTED_PARAMS`) | ✅ Fixed | `MODE_CAPABILITIES` derived from `MODE_SUPPORTED_PARAMS` and injected into the embed |
| F10 | Low | `openFullScreenViewer` threw after opening | ✅ Fixed | Post-open plugin-note navigation is best-effort (logs, never throws) |

---

## 3. Requested Enhancements

### 3.1 Responsive layout: two columns wide / one column narrow
- **`lib/ui/embedStyles.js`** now drives `.usg-layout` from **container queries** (`@container (min-width: 720px)` → two columns; below → one column) keyed off the *embed's own width*, not the host viewport.
- Rationale: a narrow **Peek Viewer** on a wide monitor previously went two-column (viewport-based `@media`). Now it stays single-column until the embed itself is wide enough.
- A `@supports not (container-type: inline-size)` fallback keeps viewport-based media queries for hosts without container query support.
- Peek/Full-Screen specifics (`body[data-view]`) are retained only in the fallback path.

### 3.2 Link history (last 20 generated links)
- **Controller:** `lib/ui/embedScriptFactory.js` keeps a bounded ring buffer (`HISTORY_CONFIG.max = 20`, `HISTORY_CONFIG.maxPinned = 3`), persists to guarded `localStorage` (`"usg_embed_history"`) and mirrors state to the host (`saveHistory`).
- **Host:** `url-search-gui.js` maintains `lastHistory` (recorded on `navigate`, `saveToNewNote`, `insertReport`, an explicit `recordHistory` action, and authoritative `saveHistory` from the embed), passes `initialHistory` into `renderEmbed`, and clears it on `resetState`.
- **UI:** a **History** button in the header (with a live count pill) opens a modal listing each entry with mode, timestamp, clickable URL, the in-app query, and **Pin/Unpin**, **Open**, **Copy**, **Delete** (single-entry removal) actions, plus pin-safe **Clear** (removes unpinned entries only while keeping pinned links). The **Live Command Center** includes a **Save to History** button (`#usg-save-history-btn`, replacing the in-UI Insert button) to store a ready link directly into history without navigating or saving a note. Newest first; de-duplicated by `url + baseSearch`.
- **Pinning (NEW):** up to **3** entries can be pinned so they are never evicted by the ring buffer or removed by **Clear**. `togglePinHistoryEntry` enforces the cap (pinning a 4th unpins the oldest pin), `addHistoryEntry` preserves an existing pin on re-generation, `clearUnpinnedHistory` retains pinned entries on Clear, and `trimHistory`/host `trimHostHistory` never drop pinned entries. Pinned rows are highlighted with a 📌 marker; the badge shows `N saved · M pinned`.
- **Pure helpers:** `trimHistory` / `addHistoryEntry` / `togglePinHistoryEntry` / `removeHistoryEntry` / `clearUnpinnedHistory` / `normalizeHistory` in `lib/ui/embedState.js` (unit-tested).

### 3.3 Theme labels
- Theme-cycle labels no longer include ordinal counters (`1/4`, `2/4`, …) or `Light N` / `Dark N` suffixes — the button now shows just the palette name (e.g. "Mint Studio", "Midnight Teal"). The `mode` field (`light`/`dark`) is retained on each theme for logic/tests.

### 3.4 Two-step confirm on destructive actions
All destructive controls are guarded by `guardDestructiveButton()` in `lib/ui/embedScriptFactory.js`, so a single stray click can never run them:

| Control | Idle label | Armed label | Action on 2nd click |
| :--- | :--- | :--- | :--- |
| Reset | `Reset` | `Confirm reset?` | Clears filters, local state, host `resetState` |
| History → Clear | `Clear` | `Confirm clear?` | Removes unpinned history entries |
| History row → Delete | `Delete` | `Confirm delete?` | Removes that one history entry |

- **First click arms only:** the button swaps its label, gains the `is-armed` class (red/pulsed styling) and `data-confirm`, and starts a revert timer — the action does **not** run.
- **Second click confirms:** within `EMBED_CONFIG.confirmTimeoutMs` (**4000 ms**) the guard reverts the label and runs the action.
- **Auto-revert:** if no second click arrives in time, the label/classes revert silently — nothing is deleted.
- **One at a time:** arming any destructive control disarms whichever one was previously armed (`activeConfirmRevert`), so two confirmations are never pending at once.
- **Dynamic rows:** history rows are rebuilt on every render, so the guard re-resolves its element via `getNode()` on each click.
- Tests cover arm/no-op, confirmed execution, timed auto-revert (fake timers), and single-armed behavior.

---

## 4. Architecture Change — Testable Embed Controller

The ~1,090-line inline `<script>` (previously only substring-tested) is now:

| Module | Purpose |
| :--- | :--- |
| `lib/ui/embedState.js` | Pure, DOM-free state + history helpers (`EMBED_STATE_FUNCTIONS`) |
| `lib/ui/embedScriptFactory.js` | Dependency-injected `createEmbedController({ win, doc, boot, config, helpers })` |
| `lib/ui/embedScript.js` | `buildEmbedScriptBody()` serializes helpers + factory + bootstrap into the page |

- `renderSearchGuiHtml` calls `buildEmbedScriptBody(bootstrap, scriptConfig)`.
- **Tests** import `createEmbedController` / the helpers directly **and** execute the actual serialized script against a jsdom document (`test/embedScript.test.js`), so state transitions (F1, F3, F4) are now regression-protected.

---

## 5. Test Coverage Added

| Suite | Tests | Coverage |
| :--- | :--- | :--- |
| `test/embedScript.test.js` (new) | 31 | Pure state helpers; jsdom boot; F1 toggle integrity; F4 failed-preview; Save to History + history record/render/delete/pin-safe clear; **pin/unpin + cap + no-evict + pin-preservation**; **theme labels exclude `1/4`**; **two-step confirm guard: arm/no-op, confirm-runs, auto-revert, single-armed**; reset; presets |
| `test/inputParser.test.js` | +3 | F2 unknown-shape throw; legacy 10-element action preservation; legacy boolean-tail parsing |
| `test/amplenoteApi.test.js` | +2 | `isAllowedSearchUrl` look-alike rejection (F5); `openFullScreenViewer` non-throwing (F10) |
| `test/reportBuilder.test.js` | +1 | Angle-bracket escaping (F6) |
| `test/url-search-gui.test.js` | +5 | F3 raw-snapshot preference; history record + `initialHistory`; **`saveHistory` pin persistence + pinned cap**; history cleared on reset |
| `test/constants.test.js` | updated | New `EMBED_CONFIG` host/path fields |

---

## 6. Remaining Notes / Limitations

- **History is session + `localStorage` scoped**, not an Amplenote-synced concept. It is intentionally non-sensitive (URLs/queries only, which are derived from user-chosen filters). Cleared on **Reset**.
- **`references=`** remains single-UUID by design (documented Amplenote limitation); extras surface under `Skipped Filters`.
- **Container queries** require a modern embed host; the `@supports` fallback covers older engines with the previous viewport behavior.
- **8-theme cycler** defaults cleanly (`light-teal`/`dark-midnight`) and shows plain palette names (`Mint Studio`, `Midnight Teal`, etc.).
- `build/url-search-gui.compiled.js` is tracked in the plugin submodule (`build/` is ignored at the parent mono-repo root); run `node esbuild.js 04` after source changes before publishing (README updated).

---

## 7. Verified-OK (regression-checked)

- Mode-scoped URL/query generation and `Skipped Filters` reporting unchanged.
- `Object.hasOwn` guards still prevent prototype-name mode leaks.
- Graceful degradation of `filterNotes` / `getTags` / `getStyleProperties`.
- Sequential preview race guarded by `previewSeq`; Markdown URL/backtick escaping intact.
- `resolveExcludedTags` dedupe + `tag/` skipping intact.
