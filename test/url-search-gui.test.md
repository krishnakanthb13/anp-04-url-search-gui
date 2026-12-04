# Test Report — URL-Search GUI (anp-04-url-search-gui)

**Date**: 2026-12-04  
**Runner**: `NODE_OPTIONS="--experimental-vm-modules" npx jest "anp-04-url-search-gui/test" --verbose --no-color`  
**Duration**: 9.61 s  
**Raw Log**: [url-search-gui.test.log](url-search-gui.test.log)  
**Plaintext Summary**: [url-search-gui.test.txt](url-search-gui.test.txt)

| Metric              | Result |
|:--------------------|:-------|
| Total test suites   | 7 ✅   |
| Total tests         | 75     |
| Passed              | 75 ✅  |
| Failed              | 0 ❌   |
| Skipped             | 0 ⚠️  |
| Confidence Score    | 10/10  |
| Regression Coverage | Yes    |

## Test Suite Breakdown

| Suite | Source Module | Tests | Happy Path | Edge Cases | Error Handling | Regression | Status |
|:---|:---|---:|---:|---:|---:|---:|:---|
| [url-search-gui.test.js](url-search-gui.test.js) | [url-search-gui.js](../url-search-gui.js) | 9 | 4 | 4 | 1 | 0 | ✅ PASS |
| [amplenoteApi.test.js](amplenoteApi.test.js) | [amplenoteApi.js](../lib/amplenoteApi.js) | 15 | 7 | 3 | 5 | 0 | ✅ PASS |
| [constants.test.js](constants.test.js) | [constants.js](../lib/constants.js) | 5 | 3 | 2 | 0 | 0 | ✅ PASS |
| [inputParser.test.js](inputParser.test.js) | [inputParser.js](../lib/inputParser.js) | 17 | 7 | 8 | 1 | 1 | ✅ PASS |
| [urlBuilder.test.js](urlBuilder.test.js) | [urlBuilder.js](../lib/builders/urlBuilder.js) | 11 | 5 | 5 | 1 | 0 | ✅ PASS |
| [queryBuilder.test.js](queryBuilder.test.js) | [queryBuilder.js](../lib/builders/queryBuilder.js) | 9 | 3 | 3 | 1 | 2 | ✅ PASS |
| [reportBuilder.test.js](reportBuilder.test.js) | [reportBuilder.js](../lib/builders/reportBuilder.js) | 9 | 3 | 1 | 1 | 4 | ✅ PASS |

## Regression Verification Notes
- **Empty CSV token filtering (`splitAndTrim` / `hasAnyFilter`)**: Trailing/blank commas (`"work, , urgent,"`, `" , , "`) are stripped and do not count as active filters.
- **Note reference quoting & spacing (`buildSearchQuery`)**: Multi-word and multiple note names are quoted with embedded quotes escaped and no leading/double spaces.
- **Safe Markdown report wrapping & escaping (`buildReportSummary`)**: `baseSearch` is wrapped in backtick-sanitized inline code, parentheses in URLs are escaped (`%28`/`%29`), and newlines/backticks/pipes in raw fields are sanitized.
- **Tag array & unrecognized group handling (`normalizeTagList` / `parseSearchInputs`)**: Array-typed tag results populate URL/query/report cleanly, whitespace-only keywords are trimmed regardless of `exactMatch`, and unknown groups are flagged in the report.
- **Documented note insertion & graceful degradation (`amplenoteApi`)**: Prefers `app.insertNoteContent(..., { atEnd: true })` with `app.insertContent` fallback, degrades `filterNotes` failures to empty arrays, and throws when `replaceSelection` returns `false`.
- **Mode-aware URL parameter scoping (`urlBuilder`)**: Verified `jots` mode (`/notes/jots?`), `hasSupportedFiltersForMode`, single-reference `references=` scoping with `Extra Note References` flagging (covering both UUIDs and reference names), and `exactMatch`/`excludeSubtags`.
