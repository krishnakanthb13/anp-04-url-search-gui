# Security Audit — anp-04-url-search-gui
**Date**: 2026-12-04 (Re-audit after full bug/edge-case remediation — see [ds.md](ds.md))
**Auditor**: Agent

## Summary
| Severity  | Count |
|-----------|-------|
| 🔴 Critical | 0 |
| 🟡 Warning  | 0 |
| 🟢 Passed   | 19 |

## Findings

### 🔴 Critical
- None found.

### 🟡 Warning
- None remaining.

### 🟢 Passed
- **Strict navigation origin validation (hardened)**: `isAllowedSearchUrl()` in [lib/amplenoteApi.js](lib/amplenoteApi.js) parses the URL with `new URL()` and requires `https:`, host `www.amplenote.com`, and a `/notes` (or `/notes/...`) path. This replaces a previous `startsWith()` prefix check that would have accepted look-alikes such as `https://www.amplenote.com/notes.attacker.tld` or `…/notesX`. Verified by dedicated tests.
- **Report angle-bracket escaping (hardened)**: `sanitizeInline()` in [lib/builders/reportBuilder.js](lib/builders/reportBuilder.js) now escapes `<`→`&lt;` and `>`→`&gt;` in addition to collapsing newlines and neutralizing backticks/pipes, so a note name or tag can never inject raw HTML into the saved/shared Markdown report.
- **Embed HTML, CSS & JSON serialization XSS protection**: `escapeHtml()`, the `<`/U+2028/U+2029 escapes in `buildEmbedScriptBody`/`serializeJsonForScript()`, and `sanitizeStyleProperties()` (`</style` stripped) prevent script/style breakouts; client-side DOM rendering uses `document.createElement` and `textContent` with zero dynamic `innerHTML` assignments.
- **Safe tag color binding**: tag dots validate colors via `sanitizeHexColor()` (`#rgb`/`#rrggbb` only) before assignment, preventing CSS-value injection through a host-supplied `color`.
- **Testable embed controller**: the interactive logic is serialized from audited modules (`embedScriptFactory.js`, `embedState.js`) and exercised by a jsdom suite that runs the *actual* rendered `<script>`, so state-handling regressions (include/exclude overlap, stale preview, history) are caught automatically.
- **Safe Markdown formatting of search query**: `buildReportSummary` formats `baseSearch` inside backtick-sanitized inline code (`` `...` ``) instead of `<...>`.
- **Markdown link hardening**: `formatMarkdownUrl` percent-escapes `(`/`)` so a URL cannot truncate `[url](url)`.
- **Best-effort post-open navigation**: `openFullScreenViewer` logs — never throws — if the follow-up plugin-note `app.navigate` is rejected, avoiding false failure reports after the embed is already open.
- **Documented note-write API**: New report notes are populated with `app.insertNoteContent(..., { atEnd: true })`, falling back to `app.insertContent` only when unavailable.
- **Resilient, non-speculative side effects**: `filterNotes` and `getTags` failures degrade gracefully to empty option lists, and `replaceSelection === false` throws explicitly.
- **No hardcoded secrets or credentials**: Scanned all source, UI, test, and bundle files; none present.
- **No dynamic code execution in the bundle**: No `eval()` / `new Function()` in plugin source or bundle. (`new Function` appears only in the test harness to execute the generated script for coverage.)
- **No DOM/HTML injection sinks in the bundle**: No dynamic `innerHTML`, `outerHTML`, `document.write`, or `insertAdjacentHTML`.
- **Pinned HTTPS navigation & encoded URL parameters**: `app.navigate(baseUrl)` only receives URLs built from hardcoded `https://www.amplenote.com/notes` prefixes, scoped by `MODE_SUPPORTED_PARAMS`, with all user values URI-encoded via `encodeURIComponent()`.
- **No network calls & safe UI-only storage**: Zero `fetch()` / `XMLHttpRequest`. Guarded `localStorage` usage (`"usg_embed_theme"`, `"usg_embed_state"`, `"usg_embed_history"`) stores only non-sensitive theme/filter/history UI state (URLs and queries derived from user-chosen filters); no note content or credentials.
- **Bounded, validated history state**: `saveHistory` payloads from the embed are re-normalized on the host (`normalizeHistory`) to reject malformed entries and enforce the 20-entry buffer and 3-pin cap, so a tampered iframe payload cannot grow unbounded or inject unexpected fields; pinned entries are plain booleans.
- **Guarded destructive actions**: Reset, history Clear, and per-row Delete cannot run on a stray single click — `guardDestructiveButton()` arms on the first click and only executes on an explicit second click within 4 seconds, reverting silently otherwise (no data loss from accidental clicks).
- **Zero runtime npm dependencies in bundle**: All imports are local relative modules; re-bundled cleanly via `node esbuild.js 04`.
- **Automated pipeline clean**: Prettier `--check`, ESLint (exit `0`), and Jest (9 suites / 137 tests) all pass.

---

# Previous Audit — anp-04-url-search-gui
**Date**: 2026-12-04 (Re-verified after mode auto-collapse/disable & note-navigation state persistence)
**Auditor**: Agent

## Summary
| Severity  | Count |
|-----------|-------|
| 🔴 Critical | 0 |
| 🟡 Warning  | 0 |
| 🟢 Passed   | 14 |

## Findings

### 🔴 Critical
- None found.

### 🟡 Warning
- None remaining.

### 🟢 Passed
- **Embed HTML, CSS & JSON serialization XSS protection**: `escapeHtml()`, `serializeJsonForScript()` (`<` → `\u003c`, escaping U+2028/U+2029), and `sanitizeStyleProperties()` (`</style` stripped) in [lib/ui/embedHtml.js](lib/ui/embedHtml.js) and [lib/ui/embedStyles.js](lib/ui/embedStyles.js) prevent script/style tag breakouts; client-side DOM rendering uses `document.createElement` and `textContent` with zero dynamic `innerHTML` assignments (`Select-String` verified only `= ""` container resets).
- **Host-enforced embed navigation origin check**: `navigateToSearchUrl()` in [lib/amplenoteApi.js](lib/amplenoteApi.js) rejects any URL not prefixed with `https://www.amplenote.com/notes` before invoking `app.navigate()`.
- **Safe Markdown formatting of search query**: `buildReportSummary` formats `baseSearch` inside backtick-sanitized inline code (`` `...` ``) instead of `<...>`.
- **Markdown link and field hardening**: `formatMarkdownUrl` percent-escapes `(`/`)` so a URL cannot truncate `[url](url)`, and `sanitizeInline` collapses newlines and neutralizes backticks/pipes in raw group/tag/note/keyword fields.
- **Documented note-write API**: New report notes are populated with `app.insertNoteContent(..., { atEnd: true })`, falling back to `app.insertContent` only when unavailable.
- **Resilient, non-speculative side effects**: `filterNotes` and `getTags` failures degrade gracefully to empty option lists, and `replaceSelection === false` throws explicitly.
- **No hardcoded secrets or credentials**: Scanned all source, UI, test, and bundle files; no secrets or credentials present.
- **No dynamic code execution**: No `eval()` or `new Function()` usage found anywhere in plugin source or bundle.
- **No DOM/HTML injection sinks**: No `innerHTML = <dynamic>`, `outerHTML`, `document.write`, `insertAdjacentHTML`, or injected `<script>` tags found in plugin source or bundle.
- **Pinned HTTPS navigation & encoded URL parameters**: `app.navigate(baseUrl)` only receives URLs built from hardcoded `https://www.amplenote.com/notes` prefixes in [lib/constants.js](lib/constants.js), scoped by `MODE_SUPPORTED_PARAMS`, with all user values URI-encoded via `encodeURIComponent()`.
- **No network calls & safe UI-only storage**: Zero `fetch()` or `XMLHttpRequest` calls anywhere in the plugin. Guarded `try/catch` access to `window.localStorage` (`"usg_embed_theme"` and `"usg_embed_state"`) stores strictly non-sensitive embed theme/filter builder UI state (with `serializeJsonForScript` escaping on host hydration), containing zero note content or credentials.
- **Zero runtime npm dependencies in bundle**: All imports in `anp-04-url-search-gui` are local relative modules; re-bundled cleanly via `node esbuild.js 04`.
- **Workspace dependency audit clean**: `npm audit` at the repository root reported `found 0 vulnerabilities`.
- **Automated pipeline clean**: Prettier `--check`, ESLint, and Jest (8 suites / 95 tests) all passed with exit code `0`.

---

## Previous Audit (2026-12-04 — Post-ds.md audit fixes)
**Date**: 2026-12-04 (Re-verified after audit fixes: documented note insert, tag-array normalization, Markdown URL/field escaping, graceful degradation, and single-reference URL semantics)
**Auditor**: Agent

## Summary
| Severity  | Count |
|-----------|-------|
| 🔴 Critical | 0 |
| 🟡 Warning  | 0 |
| 🟢 Passed   | 12 |

## Findings

### 🔴 Critical
- None found.

### 🟡 Warning
- None remaining.

### 🟢 Passed
- **Safe Markdown formatting of search query**: `buildReportSummary` formats `baseSearch` inside backtick-sanitized inline code (`` `...` ``) instead of `<...>`.
- **Markdown link and field hardening (post-fix)**: `formatMarkdownUrl` percent-escapes `(`/`)` so a URL cannot truncate the `[url](url)` link, and `sanitizeInline` collapses newlines and neutralizes backticks/pipes in raw group/tag/note/keyword fields, preventing report structure injection. Verified via regression tests.
- **Documented note-write API**: New report notes are populated with `app.insertNoteContent(..., { atEnd: true })`, falling back to the legacy `app.insertContent` alias only when the documented method is unavailable; no dynamic code execution is involved.
- **Resilient, non-speculative side effects**: A `filterNotes` failure degrades to empty note-picker options instead of aborting, and `replaceSelection` returning `false` is treated as a failure rather than a silent success.
- **No hardcoded secrets or credentials**: Scanned all source and bundle files (`url-search-gui.js`, `lib/`, `build/url-search-gui.compiled.js`); no secrets or credentials present.
- **No dynamic code execution**: No `eval()` or `new Function()` usage found anywhere in plugin source or bundle.
- **No DOM/HTML injection sinks**: No `innerHTML`, `outerHTML`, `document.write`, `insertAdjacentHTML`, or `<script>` tags found in plugin source or bundle.
- **Pinned HTTPS navigation & encoded URL parameters**: `app.navigate(baseUrl)` in [lib/amplenoteApi.js](lib/amplenoteApi.js#L98-L101) only receives URLs built from hardcoded `https://www.amplenote.com/notes` prefixes in [lib/constants.js](lib/constants.js#L73-L78), scoped by `MODE_SUPPORTED_PARAMS`, with all user values URI-encoded via `encodeURIComponent()` in [lib/builders/urlBuilder.js](lib/builders/urlBuilder.js).
- **No network calls & safe UI-only storage**: Zero `fetch()` or `XMLHttpRequest` calls anywhere in the plugin. Guarded `try/catch` access to `window.localStorage` (`"usg_embed_theme"` and `"usg_embed_state"`) stores strictly non-sensitive embed theme/filter builder UI state (with `serializeJsonForScript` escaping on host hydration), containing zero note content or credentials.
- **Zero runtime npm dependencies in bundle**: All imports in `anp-04-url-search-gui` are local relative modules; re-bundled cleanly via `node esbuild.js 04`.
- **Workspace dependency audit clean**: `npm audit` at the repository root reported `found 0 vulnerabilities`.

---

## Previous Audit (2026-12-04 — Re-verified after warning fix)
**Date**: 2026-12-04 (Re-verified after warning fix)
**Auditor**: Agent

## Summary
| Severity  | Count |
|-----------|-------|
| 🔴 Critical | 0 |
| 🟡 Warning  | 0 |
| 🟢 Passed   | 8 |

## Findings

### 🔴 Critical
- None found.

### 🟡 Warning
- None remaining.

### 🟢 Passed
- **Safe Markdown formatting of search query**: Updated `buildReportSummary` in [lib/builders/reportBuilder.js](lib/builders/reportBuilder.js#L48-L53) to format `baseSearch` inside backtick-sanitized inline code (`` `...` ``) instead of `<...>`, preventing angle-bracket HTML-like tag ambiguity and preserving query characters. Verified `<${` matches are `0` across all source and bundle files, and re-bundled [build/url-search-gui.compiled.js](build/url-search-gui.compiled.js) cleanly via `node esbuild.js 04`.
- **No hardcoded secrets or credentials**: Scanned all files in `anp-04-url-search-gui/` (`url-search-gui.js`, `lib/`, and `build/url-search-gui.compiled.js`). Only benign matches were `Enter keyword` in [lib/constants.js](lib/constants.js#L33) and the query parameter name `key` in [lib/builders/urlBuilder.js](lib/builders/urlBuilder.js#L26).
- **No dynamic code execution**: No `eval()` or `new Function()` usage found anywhere in plugin source or bundle.
- **No DOM/HTML injection sinks**: No `innerHTML`, `outerHTML`, `document.write`, `insertAdjacentHTML`, or `<script>` tags found in plugin source or bundle.
- **Pinned HTTPS navigation & encoded URL parameters**: `app.navigate(baseUrl)` in [lib/amplenoteApi.js](lib/amplenoteApi.js#L98) only receives URLs built from hardcoded `https://www.amplenote.com/` prefixes in [lib/constants.js](lib/constants.js#L38-L42), with all user-supplied filter values encoded via `encodeURIComponent()` in [lib/builders/urlBuilder.js](lib/builders/urlBuilder.js#L26-L66).
- **No network calls & safe UI-only storage**: Zero `fetch()` or `XMLHttpRequest` calls anywhere in the plugin. Guarded `try/catch` access to `window.localStorage` (`"usg_embed_theme"` and `"usg_embed_state"`) stores strictly non-sensitive embed theme/filter builder UI state (with `serializeJsonForScript` escaping on host hydration), containing zero note content or credentials.
- **Zero runtime npm dependencies in bundle**: All imports in `anp-04-url-search-gui` are local relative modules; workspace dependencies in [package.json](../package.json) (`dayjs`, `dotenv`, `esbuild`, `isomorphic-fetch`) are not imported by this plugin.
- **Workspace dependency audit clean**: `npm audit` at the repository root reported `found 0 vulnerabilities`.

---

## Previous Audit (2026-12-04 — Pre-fix)
**Date**: 2026-12-04
**Auditor**: Agent

## Summary
| Severity  | Count |
|-----------|-------|
| 🔴 Critical | 0 |
| 🟡 Warning  | 1 |
| 🟢 Passed   | 7 |

## Findings

### 🔴 Critical
- None found.

### 🟡 Warning
- **Unescaped angle brackets around user-influenced search query in Markdown report** — [lib/builders/reportBuilder.js](lib/builders/reportBuilder.js#L51): `Search Option: <${baseSearch ?? ""}>` wraps `baseSearch` (which can include user-supplied `searchTxt`, group names, tag names, or note names) in `<...>`. While Amplenote renders note content as sanitized Markdown rather than raw `innerHTML`, wrapping arbitrary text in angle brackets (instead of inline code backticks `` `${baseSearch}` ``) can look like an HTML tag or break Markdown rendering if the query contains `<` or `>`. Flagged for user decision; not auto-modified.

### 🟢 Passed
- **No hardcoded secrets or credentials**: Scanned all files in `anp-04-url-search-gui/` (`url-search-gui.js`, `lib/`, and `build/url-search-gui.compiled.js`). Only benign matches were `Enter keyword` in [lib/constants.js](lib/constants.js#L33) and the query parameter name `key` in [lib/builders/urlBuilder.js](lib/builders/urlBuilder.js#L26).
- **No dynamic code execution**: No `eval()` or `new Function()` usage found anywhere in plugin source or bundle.
- **No DOM/HTML injection sinks**: No `innerHTML`, `outerHTML`, `document.write`, `insertAdjacentHTML`, or `<script>` tags found in plugin source or bundle.
- **Pinned HTTPS navigation & encoded URL parameters**: `app.navigate(baseUrl)` in [lib/amplenoteApi.js](lib/amplenoteApi.js#L98) only receives URLs built from hardcoded `https://www.amplenote.com/` prefixes in [lib/constants.js](lib/constants.js#L38-L42), with all user-supplied filter values encoded via `encodeURIComponent()` in [lib/builders/urlBuilder.js](lib/builders/urlBuilder.js#L26-L66).
- **No network calls & safe UI-only storage**: Zero `fetch()` or `XMLHttpRequest` calls anywhere in the plugin. Guarded `try/catch` access to `window.localStorage` (`"usg_embed_theme"` and `"usg_embed_state"`) stores strictly non-sensitive embed theme/filter builder UI state (with `serializeJsonForScript` escaping on host hydration), containing zero note content or credentials.
- **Zero runtime npm dependencies in bundle**: All imports in `anp-04-url-search-gui` are local relative modules; workspace dependencies in [package.json](../package.json) (`dayjs`, `dotenv`, `esbuild`, `isomorphic-fetch`) are not imported by this plugin.
- **Workspace dependency audit clean**: `npm audit` at the repository root reported `found 0 vulnerabilities`.
