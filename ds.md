# anp-04-url-search-gui — Code Audit: Bugs, Edge Cases & Integrity

**Audit date:** 2026-12-04
**Remediation date:** 2026-12-04
**Scope:** `url-search-gui.js`, `lib/**`, `test/**`, `build/url-search-gui.compiled.js`
**Method:** Full source read, cross-check against `amplenote_references/` (official plugin API docs) and sibling plugins, execution of the test/lint/build pipeline, then fixes + regression tests.

> **Status: all findings remediated.** 22 of 22 items addressed (2 High, 7 Medium, 7 Low, 6 Nit — see table). 75/75 tests pass, Prettier and ESLint are clean, and the compiled bundle was rebuilt from the updated source.

---

## Remediation summary

| Check | Result |
| :--- | :--- |
| Jest (`anp-04-url-search-gui/test`) | **75/75 pass, 7 suites** (was 62) |
| Prettier `--check` | Clean (`All matched files use Prettier code style!`) |
| ESLint | Clean (exit 0) |
| Build artifact vs source | **Rebuilt and verified** — bundle contains `insertNoteContent`, `normalizeTagList`, `hasSupportedFiltersForMode`, `Extra Note References`, and the new report tag |
| Report note tag | Changed to `["-reports/-url-search-reports"]` |

### Files changed
- `url-search-gui.js` — mode check via `hasSupportedFiltersForMode`, resilient catch.
- `lib/constants.js` — new report tag, `GROUP_VALUES`, professional cancel message.
- `lib/amplenoteApi.js` — documented note insert + fallback, graceful `filterNotes`, `replaceSelection === false` handling, single boundary logging with `cause`, distinct handle copies.
- `lib/inputParser.js` — `normalizeTagList`, always-trimmed keywords, named tuple constants, `unknownGroups`.
- `lib/builders/urlBuilder.js` — `collectUrlParams`, `hasSupportedFiltersForMode`, single-reference URL, reference limitation reporting, reference-name checks.
- `lib/builders/queryBuilder.js` — quoted/escaped note names.
- `lib/builders/reportBuilder.js` — Markdown-safe URL, field sanitization, mode-aware wording, unknown-group line.
- `lib/builders/index.js` — barrel export update.
- `test/*.test.js`, `test/helpers/createMockApp.js` — updated/new tests and shared helper.
- `README.md`, `CODE_DOCUMENTATION.md`, `DESIGN_PHILOSOPHY.md`, `SECURITY.md` — updated docs.

---

## Finding status

| ID | Severity | Title | Status |
| :--- | :--- | :--- | :--- |
| H1 | 🟠 High | `app.insertContent` undocumented — new_note may fail | ✅ Fixed |
| H2 | 🟠 High | `type:"tags"` array silently dropped | ✅ Fixed |
| M1 | 🟡 Medium | Note names in query unquoted/space-joined | ✅ Fixed |
| M2 | 🟡 Medium | `replaceSelection` `false` ignored | ✅ Fixed |
| M3 | 🟡 Medium | Markdown link breaks on `)` in URL | ✅ Fixed |
| M4 | 🟡 Medium | `filterNotes` failure aborts whole plugin | ✅ Fixed |
| M5 | 🟡 Medium | Unescaped raw fields in report | ✅ Fixed |
| M6 | 🟡 Medium | Unverified `references` comma/`^` URL semantics | ✅ Fixed (mitigated) |
| M7 | 🟡 Medium | Whitespace keyword not trimmed | ✅ Fixed |
| L1 | 🟢 Low | Brittle length-based tuple parsing | ✅ Fixed |
| L2 | 🟢 Low | Skipped-filter ignores `referenceName*` | ✅ Fixed |
| L3 | 🟢 Low | `NO_MODE_MATCH` via `endsWith("?")` | ✅ Fixed |
| L4 | 🟢 Low | Undocumented/unvalidated group values | ✅ Fixed (warning) |
| L5 | 🟢 Low | Shared note-handle array reference | ✅ Fixed |
| L6 | 🟢 Low | Double logging / lost error context | ✅ Fixed |
| L7 | 🟢 Low | Hardcoded "Works only for Notes Search" | ✅ Fixed |
| N1–N6 | ⚪ Nit | Copy/naming/test-hygiene nits | ✅ Fixed (see below) |

---

## Detailed findings & fixes

### H1 — `app.insertContent` was undocumented; new_note could fail ✅
**Was:** `lib/amplenoteApi.js` called `app.insertContent(...)`, which does not appear in the API reference (only `app.insertNoteContent` is documented).

**Fix:** Added `insertReportContent()` which prefers the documented API and only falls back to the legacy alias:
```js
if (typeof app.insertNoteContent === "function") {
    await app.insertNoteContent(handle, resultText, { atEnd: true });
    return;
}
if (typeof app.insertContent === "function") { ... }
```
**Tests:** happy-path asserts `insertNoteContent(handle, text, { atEnd: true })`; new test asserts `insertContent` fallback when `insertNoteContent` is absent.

---

### H2 — `type: "tags"` array values were silently dropped ✅
**Was:** tags were parsed with `splitAndTrim`, which returned `[]` for non-strings. If Amplenote returned an array, URL/query lost every tag while the report still printed them.

**Fix:** Added `normalizeTagList(value)` accepting `string | string[]`, deduplicating; used for `tagsArrayIn/Ex` in both tuple branches and inside `resolveExcludedTags`.
**Tests:** `normalizeTagList` string/array/mixed cases; `parseSearchInputs` with `["work","q4"]`; report renders arrays as `work, q4`.

---

### M1 — Note-reference names in the query were unquoted and space-joined ✅
**Was:** `buildQueryClause("", referenceNameIn, referenceNameEx, " ")` produced `Daily Note` (two terms) and `Project A Archive Note`.

**Fix:** Added `quoteNoteName()`/`buildReferenceClause()`, quoting each name and escaping embedded quotes: `"Daily Note"`, `^"Archive Note"`.
**Tests:** single/multi-word names, multiple names, embedded quotes.

---

### M2 — `replaceSelection` `false` was ignored ✅
**Fix:** Capture the return value and throw when it is `false`, so the entry catch reports a real failure instead of alerting `COMPLETED`.
**Tests:** new test asserting rejection with "the editor selection may have been lost".

---

### M3 — Markdown link broke on `)` in the URL ✅
**Was:** `[${safeUrl}](${safeUrl})` with `encodeURIComponent` leaving `()` unescaped.

**Fix:** `formatMarkdownUrl()` percent-escapes `(` → `%28`, `)` → `%29` before building the link; empty URL renders as `None` instead of `[]()`.
**Tests:** `budget (Q4)` URL yields `%28Q4%29` and the link is not truncated.

---

### M4 — A `filterNotes` failure aborted the entire plugin ✅
**Fix:** `fetchNoteHandles` now logs and returns `[[], []]` on failure, so the prompt still opens and tag/group/keyword searches work. The entry catch only triggers for genuine prompt/action failures.
**Tests:** edge test confirms empty note-picker options and successful completion when `filterNotes` rejects; error-path test now uses a prompt rejection.

---

### M5 — Unescaped raw fields in the report ✅
**Fix:** Added `sanitizeInline()` (collapse CR/LF, backticks → `'`, pipes escaped) and `toDisplayValue()` (handles arrays) applied to groups, tags, note names, and search text. `baseSearch` remains backtick-sanitized.
**Tests:** newline/backtick/pipe injection test; array tag display test.

---

### M6 — Unverified `references` comma/`^` URL semantics ✅ (mitigated)
**Decision:** The Plugin API reference (`amplenote_references/`) documents comma/`^` for **tag** filters only (while the user Help Center doc `search_filter_tags_groups.md` documents `%2C`/`%5E` for Tasks Mode, it is not confirmed for Calendar Mode). Rather than emit speculative syntax across all modes, URLs stay conservative and emit a single documented `references=<uuid>` (first included note). Extra included or excluded references are reported as `Extra Note References` under `Skipped Filters`.
**Implementation:** `buildReferencesParam()` + `getUnsupportedFiltersForMode` reference check.
**Tests:** calendar URL asserts single reference; skipped-filter tests assert `Extra Note References` (for both UUIDs and name-only inputs); `hasSupportedFiltersForMode` cases.

---

### M7 — Whitespace-only keyword not trimmed ✅
**Fix:** `formatSearchKeyword` trims first and returns `""` for blank input regardless of `exactMatch`, matching `hasAnyFilter`.
**Tests:** whitespace-only and padded keyword cases.

---

### L1 — Length-based tuple parsing ✅
**Fix:** Replaced magic numbers with `CURRENT_INPUT_COUNT`/`LEGACY_NINE_INPUT_LENGTH`, documented the 12-input + optional action shape, and simplified the current-tuple branch. Legacy 9/10/11 paths retained and tested.

### L2 — Skipped-filter detection ignored `referenceName*` ✅
**Fix:** `getUnsupportedFiltersForMode` now considers `referenceNameIn/Ex` as well as UUIDs for both unsupported-mode checks and `Extra Note References` detection.

### L3 — `NO_MODE_MATCH` via `endsWith("?")` ✅
**Fix:** Added `hasSupportedFiltersForMode(parsed)` (parameter collection) and used it in the entry point; no string-suffix coupling.

### L4 — Undocumented/unvalidated group values ✅
**Fix:** Exported `GROUP_VALUES` from `constants.js`; `parseSearchInputs` computes `unknownGroups`, and the report prints `Unrecognized Groups (may not match)` instead of failing silently. Selectable dropdown values were left intact (including `deleted`/`shareReceived`) since they are offered by the existing prompt hint.
**Tests:** unknown-group parsing and report rendering.

### L5 — Shared note-handle array ✅
**Fix:** `fetchNoteHandles` returns two independent `.slice()` copies; test asserts they are not the same reference.

### L6 — Double logging / lost error context ✅
**Fix:** Wrappers throw with a contextual message and attach `cause`; logging happens once at the boundary (entry) plus the intentional swallow in `fetchNoteHandles`/`showAlert`.

### L7 — Hardcoded "Works only for Notes Search" ✅
**Fix:** Report now reads `(In-app search query for <Mode> Search)` and `Search In` remains mode-aware.

### Nits ✅
- **N1:** `MESSAGES.CANCELLED` changed to `"Search cancelled."`.
- **N2:** covered by M7 (always trim).
- **N3:** named tuple constants.
- **N4:** extracted `test/helpers/createMockApp.js` shared by both suites.
- **N5:** README test count updated to 75/75 and structure includes `ds.md` + `test/helpers/`.
- **N6:** removed the odd ` . ` in the Search Option line.

---

## New/updated test coverage

1. Tags returned as an array populate URL/query (`inputParser`, `reportBuilder`).
2. `replaceSelection === false` rejects (`amplenoteApi`).
3. Parentheses in URLs stay inside the Markdown link (`reportBuilder`).
4. `filterNotes` rejection degrades to empty note options and still completes (`url-search-gui`, `amplenoteApi`).
5. Multi-word/multiple note names are quoted and quotes escaped (`queryBuilder`).
6. `insertNoteContent` is used, with `insertContent` fallback (`amplenoteApi`, `url-search-gui`).
7. Whitespace-only keyword is dropped (`inputParser`).
8. Unknown groups are flagged (`inputParser`, `reportBuilder`).
9. Single-reference URL + `Extra Note References` (`urlBuilder`).
10. `hasSupportedFiltersForMode` behavior per mode (`urlBuilder`).
11. New report tag `["-reports/-url-search-reports"]` (`constants`).

---

## Verification commands

```powershell
# Tests
$env:NODE_OPTIONS="--experimental-vm-modules"; npx jest "anp-04-url-search-gui/test"
# Format
npx prettier --check "anp-04-url-search-gui/url-search-gui.js" "anp-04-url-search-gui/lib/**/*.js" "anp-04-url-search-gui/test/**/*.js"
# Lint
npx eslint "anp-04-url-search-gui/"
# Rebuild bundle
node esbuild.js 04
```

Results: 75/75 tests pass · Prettier clean · ESLint clean · bundle rebuilt and verified in sync.

---

## Remaining notes / optional future work

- **N5 (automation):** the README test count is still hand-maintained; wire it to the generated test report if the count churns often.
- **M6 (live verification):** if multi-value/negated `references` (`%2C` / `%5E`, documented in `search_filter_tags_groups.md` for Tasks Mode) is confirmed across Tasks and Calendar Modes, the `buildReferencesParam` restriction can be relaxed and the `Extra Note References` label removed.
- **L4 (live verification):** confirm `deleted` and `shareReceived` are accepted group identifiers; they remain exposed as dropdown options.
