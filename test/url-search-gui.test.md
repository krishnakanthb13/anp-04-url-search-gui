# Test Report — URL-Search GUI (anp-04-url-search-gui)

**Date**: 2026-12-04  
**Runner**: `NODE_OPTIONS="--experimental-vm-modules" npx jest "anp-04-url-search-gui/test" --verbose --no-color`  
**Duration**: 7.58 s  
**Raw Log**: [url-search-gui.test.log](url-search-gui.test.log)  
**Plaintext Summary**: [url-search-gui.test.txt](url-search-gui.test.txt)

| Metric              | Result |
|:--------------------|:-------|
| Total test suites   | 7 ✅   |
| Total tests         | 62     |
| Passed              | 62 ✅  |
| Failed              | 0 ❌   |
| Skipped             | 0 ⚠️  |
| Confidence Score    | 10/10  |
| Regression Coverage | Yes    |

## Test Suite Breakdown

| Suite | Source Module | Tests | Happy Path | Edge Cases | Error Handling | Regression | Status |
|:---|:---|---:|---:|---:|---:|---:|:---|
| [url-search-gui.test.js](url-search-gui.test.js) | [url-search-gui.js](../url-search-gui.js) | 8 | 4 | 3 | 1 | 0 | ✅ PASS |
| [amplenoteApi.test.js](amplenoteApi.test.js) | [amplenoteApi.js](../lib/amplenoteApi.js) | 13 | 6 | 3 | 4 | 0 | ✅ PASS |
| [constants.test.js](constants.test.js) | [constants.js](../lib/constants.js) | 5 | 3 | 2 | 0 | 0 | ✅ PASS |
| [inputParser.test.js](inputParser.test.js) | [inputParser.js](../lib/inputParser.js) | 13 | 6 | 5 | 1 | 1 | ✅ PASS |
| [urlBuilder.test.js](urlBuilder.test.js) | [urlBuilder.js](../lib/builders/urlBuilder.js) | 9 | 4 | 4 | 1 | 0 | ✅ PASS |
| [queryBuilder.test.js](queryBuilder.test.js) | [queryBuilder.js](../lib/builders/queryBuilder.js) | 8 | 3 | 3 | 1 | 1 | ✅ PASS |
| [reportBuilder.test.js](reportBuilder.test.js) | [reportBuilder.js](../lib/builders/reportBuilder.js) | 6 | 3 | 1 | 1 | 1 | ✅ PASS |

## Regression Verification Notes
- **Empty CSV token filtering (`splitAndTrim` / `hasAnyFilter`)**: Trailing/blank commas (`"work, , urgent,"`, `" , , "`) are stripped and do not count as active filters.
- **Note reference spacing (`buildSearchQuery`)**: Note references no longer emit leading or double spaces (`"Daily Note"`, `"group:archived Daily Note"`).
- **Safe Markdown report wrapping (`buildReportSummary`)**: `baseSearch` containing `<script>` or backticks is wrapped in inline code backticks with internal backticks neutralized to `'` instead of angle brackets (`<...>`).
- **Single `app.filterNotes(undefined, "opened")` call (`fetchNoteHandles`)**: Verified `app.filterNotes` is invoked once with `"opened"` sort order.
- **Mode-aware URL parameter scoping & exact/subtag modifiers**: Verified `jots` mode (`/notes/jots?`), `calendar` mode `references=`-only scoping, `exactMatch` quoting (preserving `AND`/`OR`/`NOT`), `excludeSubtags` (`^tag/`), and `MESSAGES.NO_MODE_MATCH` guard.
- **Group dropdowns + multi-group deduplication (`mergeUniqueValues`)**: Verified all 18 Amplenote groups in `GROUP_OPTIONS` and deduplicated merging of dropdown selections with additional comma-separated groups.
