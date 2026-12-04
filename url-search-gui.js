/**
 * URL-Search GUI — Amplenote plugin for building and executing filtered search URLs and queries.
 */

import { MESSAGES } from "./lib/constants.js";
import {
    executeSearchAction,
    fetchNoteHandles,
    promptSearchCriteria,
    showAlert
} from "./lib/amplenoteApi.js";
import { hasAnyFilter, parseSearchInputs } from "./lib/inputParser.js";
import {
    buildReportSummary,
    buildSearchQuery,
    buildSearchUrl,
    hasSupportedFiltersForMode
} from "./lib/builders/index.js";

const USG = {
    insertText: {
        "Hack": async (app) => {
            try {
                const [noteHandles, noteHandlesE] = await fetchNoteHandles(app);
                const result = await promptSearchCriteria(app, noteHandles, noteHandlesE);
                if (!result) {
                    await showAlert(app, MESSAGES.CANCELLED);
                    return;
                }

                const parsed = parseSearchInputs(result);
                if (!hasAnyFilter(parsed)) {
                    await showAlert(app, MESSAGES.MISSING_FILTER);
                    return;
                }

                if (!hasSupportedFiltersForMode(parsed)) {
                    await showAlert(app, MESSAGES.NO_MODE_MATCH);
                    return;
                }
                const baseUrl = buildSearchUrl(parsed);

                const baseSearch = buildSearchQuery(parsed);
                const resultText = buildReportSummary(parsed, baseSearch, baseUrl, new Date());

                await executeSearchAction(app, parsed.actionResult, baseUrl, resultText);
                await showAlert(app, MESSAGES.COMPLETED);
            } catch (error) {
                console.error("[URL-Search GUI] Execution error:", error);
                if (app && typeof app === "object") {
                    await showAlert(app, error?.message || String(error));
                }
            }
        }
    }
};

export default USG;
