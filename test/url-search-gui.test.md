# Test Report — URL-Search GUI (anp-04-url-search-gui)

**Date**: 2026-12-04  
**Runner**: `NODE_OPTIONS="--experimental-vm-modules" npx jest "anp-04-url-search-gui/test" --verbose --no-color`  
**Duration**: 15.342 s  
**Raw Log**: [url-search-gui.test.log](url-search-gui.test.log)  
**Plaintext Summary**: [url-search-gui.test.txt](url-search-gui.test.txt)

| Metric              | Result |
|:--------------------|:-------|
| Total test suites   | 9 ✅   |
| Total tests         | 137    |
| Passed              | 137 ✅ |
| Failed              | 0 ❌   |
| Skipped             | 0 ⚠️  |
| Confidence Score    | 10/10  |
| Regression Coverage | Yes    |

## Test Suite Breakdown

| Suite | Source Module | Tests | Focus | Status |
|:---|:---|---:|:---|:---|
| [url-search-gui.test.js](url-search-gui.test.js) | [url-search-gui.js](../url-search-gui.js) | 19 | Prompt handler, `appOption` launchers, `renderEmbed` state/history persistence, `onEmbedCall` | ✅ PASS |
| [amplenoteApi.test.js](amplenoteApi.test.js) | [amplenoteApi.js](../lib/amplenoteApi.js) | 23 | API wrappers, `isAllowedSearchUrl`, `fetchTagList`, `navigateToSearchUrl`, `openPeekViewer`, `openFullScreenViewer` | ✅ PASS |
| [constants.test.js](constants.test.js) | [constants.js](../lib/constants.js) | 5 | Constants, `GROUP_OPTIONS` categories, `MODE_CAPABILITIES`, `HISTORY_CONFIG`, `EMBED_CONFIG`, prompt inputs | ✅ PASS |
| [inputParser.test.js](inputParser.test.js) | [inputParser.js](../lib/inputParser.js) | 22 | Type-based shape detection (`detectPromptShape`), prompt parsing, tag arrays, `buildCriteriaFromGuiPayload`, `unknownGroups` | ✅ PASS |
| [urlBuilder.test.js](urlBuilder.test.js) | [urlBuilder.js](../lib/builders/urlBuilder.js) | 11 | Mode-aware URLs, `hasSupportedFiltersForMode`, single-ref & name checks | ✅ PASS |
| [queryBuilder.test.js](queryBuilder.test.js) | [queryBuilder.js](../lib/builders/queryBuilder.js) | 9 | In-app search queries, exact/subtag modifiers, quoted note names | ✅ PASS |
| [reportBuilder.test.js](reportBuilder.test.js) | [reportBuilder.js](../lib/builders/reportBuilder.js) | 10 | Markdown escaping (`()`, `&lt;`/`&gt;`, newlines, pipes, backticks), unrecognized groups | ✅ PASS |
| [embedUi.test.js](embedUi.test.js) | [embedHtml.js](../lib/ui/embedHtml.js) / [embedStyles.js](../lib/ui/embedStyles.js) | 7 | 8 cycling themes (4 light / 4 dark), Collapse/Expand All, mode auto-collapse/disable, state hydration, `@container` responsiveness, XSS escaping | ✅ PASS |
| [embedScript.test.js](embedScript.test.js) | [embedState.js](../lib/ui/embedState.js) / [embedScriptFactory.js](../lib/ui/embedScriptFactory.js) | 31 | Pure state/history/pinning/delete/clear helpers + real serialized `<script>` controller execution in jsdom (F1–F8, Save to History, two-step confirm guard, pinning, single delete, pin-safe clear, presets) | ✅ PASS |

## Regression Verification Notes
- **Empty CSV token filtering (`splitAndTrim` / `hasAnyFilter`)**: Trailing/blank commas are stripped and do not count as active filters.
- **Note reference quoting & spacing (`buildSearchQuery`)**: Multi-word and multiple note names are quoted with embedded quotes escaped and no leading/double spaces.
- **Safe Markdown report wrapping & escaping (`buildReportSummary`)**: `baseSearch` uses backtick-sanitized inline code, parentheses in URLs are escaped (`%28`/`%29`), and newlines/backticks/pipes/angle brackets (`&lt;`/`&gt;`) in raw fields are sanitized.
- **Tag array & unrecognized group handling (`normalizeTagList` / `parseSearchInputs`)**: Array-typed tag results populate URL/query/report cleanly, whitespace-only keywords are trimmed, `detectPromptShape` throws cleanly on unknown tuple shapes, and unknown groups are flagged.
- **Documented note insertion & graceful degradation (`amplenoteApi`)**: Prefers `app.insertNoteContent(..., { atEnd: true })` with `app.insertContent` fallback, degrades `filterNotes`/`getTags` failures to empty arrays, and throws when `replaceSelection` returns `false`.
- **Interactive Peek Viewer & Full Screen Embed (`lib/ui/`, `appOption`, `renderEmbed`, `onEmbedCall`)**: Verified clickable generated link navigation via `isAllowedSearchUrl()` (`new URL()` host/path check), Peek-to-Full-Screen expansion, container-query responsiveness, live preview & failed-preview reset, bounded 20-link history with 3-pin cap, raw `_state` persistence, and real jsdom execution of the serialized `<script>` controller (`embedScript.test.js`).
