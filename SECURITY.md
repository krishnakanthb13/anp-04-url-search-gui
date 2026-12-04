# Security Audit — anp-04-url-search-gui
**Date**: 2026-12-04 (Re-verified after Jots mode, exact-match/subtag modifiers, and mode-aware URL scoping)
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
- **Safe Markdown formatting of search query**: `buildReportSummary` in [lib/builders/reportBuilder.js](lib/builders/reportBuilder.js#L63-L76) formats `baseSearch` inside backtick-sanitized inline code (`` `...` ``) instead of `<...>`. Pattern scan confirmed `0` `<${` matches across source and bundle.
- **No hardcoded secrets or credentials**: Scanned all source and bundle files (`url-search-gui.js`, `lib/`, `build/url-search-gui.compiled.js`); no secrets or credentials present.
- **No dynamic code execution**: No `eval()` or `new Function()` usage found anywhere in plugin source or bundle.
- **No DOM/HTML injection sinks**: No `innerHTML`, `outerHTML`, `document.write`, `insertAdjacentHTML`, or `<script>` tags found in plugin source or bundle.
- **Pinned HTTPS navigation & encoded URL parameters**: `app.navigate(baseUrl)` in [lib/amplenoteApi.js](lib/amplenoteApi.js#L98-L101) only receives URLs built from hardcoded `https://www.amplenote.com/notes` prefixes in [lib/constants.js](lib/constants.js#L73-L78), scoped by `MODE_SUPPORTED_PARAMS`, with all user values URI-encoded via `encodeURIComponent()` in [lib/builders/urlBuilder.js](lib/builders/urlBuilder.js).
- **No network or browser storage side effects**: No `fetch()`, `XMLHttpRequest`, or `localStorage` calls anywhere in the plugin.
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
- **No network or browser storage side effects**: No `fetch()`, `XMLHttpRequest`, or `localStorage` calls anywhere in the plugin.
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
- **No network or browser storage side effects**: No `fetch()`, `XMLHttpRequest`, or `localStorage` calls anywhere in the plugin.
- **Zero runtime npm dependencies in bundle**: All imports in `anp-04-url-search-gui` are local relative modules; workspace dependencies in [package.json](../package.json) (`dayjs`, `dotenv`, `esbuild`, `isomorphic-fetch`) are not imported by this plugin.
- **Workspace dependency audit clean**: `npm audit` at the repository root reported `found 0 vulnerabilities`.
