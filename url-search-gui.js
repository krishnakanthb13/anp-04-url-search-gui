/**
 * URL-Search GUI — Amplenote plugin for building and executing filtered search URLs and queries
 * via both the quick prompt (`insertText`) and interactive Peek Viewer / Full Screen GUIs (`appOption`).
 */

import { MESSAGES } from "./lib/constants.js";
import {
    executeSearchAction,
    fetchNoteHandles,
    fetchTagList,
    getEmbedStyleProperties,
    navigateToSearchUrl,
    openFullScreenViewer,
    openPeekViewer,
    promptSearchCriteria,
    setEmbedLoadingHTML,
    showAlert
} from "./lib/amplenoteApi.js";
import {
    buildCriteriaFromGuiPayload,
    hasAnyFilter,
    parseSearchInputs
} from "./lib/inputParser.js";
import {
    buildReportSummary,
    buildSearchQuery,
    buildSearchUrl,
    getUnsupportedFiltersForMode,
    hasSupportedFiltersForMode
} from "./lib/builders/index.js";
import { renderSearchGuiHtml } from "./lib/ui/embedHtml.js";

let lastGuiState = null;
let hasRenderedEmbed = false;

/**
 * Extracts persistent filter & accordion UI state from an embed payload.
 * @param {object} [payload={}] - Raw embed state payload.
 * @returns {object} Sanitized GUI state snapshot.
 */
function buildGuiStateSnapshot(payload = {}) {
    return {
        taskOrnote: typeof payload.taskOrnote === "string" ? payload.taskOrnote : "",
        groupIn: Array.isArray(payload.groupIn) ? payload.groupIn.slice() : [],
        groupEx: Array.isArray(payload.groupEx) ? payload.groupEx.slice() : [],
        groupExtraIn: typeof payload.groupExtraIn === "string" ? payload.groupExtraIn : "",
        groupExtraEx: typeof payload.groupExtraEx === "string" ? payload.groupExtraEx : "",
        tagIn: Array.isArray(payload.tagIn) ? payload.tagIn.slice() : [],
        tagEx: Array.isArray(payload.tagEx) ? payload.tagEx.slice() : [],
        noteIn: Array.isArray(payload.noteIn) ? payload.noteIn.slice() : [],
        noteEx: Array.isArray(payload.noteEx) ? payload.noteEx.slice() : [],
        searchTxt: typeof payload.searchTxt === "string" ? payload.searchTxt : "",
        exactMatch: Boolean(payload.exactMatch),
        excludeSubtags: Boolean(payload.excludeSubtags),
        collapsedSections:
            payload.collapsedSections && typeof payload.collapsedSections === "object"
                ? { ...payload.collapsedSections }
                : lastGuiState?.collapsedSections
                  ? { ...lastGuiState.collapsedSections }
                  : null
    };
}

/**
 * Computes preview URL, search query, and validation metadata for a GUI payload.
 * @param {object} payload - Raw filter state from the embed UI.
 * @returns {object} Preview response for `window.callAmplenotePlugin("preview", ...)`.
 */
function buildGuiPreview(payload) {
    const parsed = buildCriteriaFromGuiPayload(payload || {});
    const hasFilters = hasAnyFilter(parsed);
    const hasModeMatch = hasFilters && hasSupportedFiltersForMode(parsed);

    return {
        parsed,
        preview: {
            baseUrl: hasModeMatch ? buildSearchUrl(parsed) : "",
            baseSearch: buildSearchQuery(parsed),
            hasFilters,
            hasModeMatch,
            skippedFilters: getUnsupportedFiltersForMode(parsed),
            unknownGroups: parsed.unknownGroups
        }
    };
}

/**
 * Safely alerts an error in menu handlers when `app` is available.
 * @param {object} app - Amplenote plugin app interface.
 * @param {string} prefix - Log prefix for diagnostics.
 * @param {unknown} error - Caught error.
 */
async function reportHandlerError(app, prefix, error) {
    console.error(prefix, error);
    if (app && typeof app === "object") {
        await showAlert(app, error?.message || String(error));
    }
}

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
                await reportHandlerError(app, "[URL-Search GUI] Execution error:", error);
            }
        }
    },

    appOption: {
        "Search GUI (Peek Viewer)": async (app) => {
            try {
                await openPeekViewer(app);
            } catch (error) {
                await reportHandlerError(app, "[URL-Search GUI] Peek Viewer launch failed:", error);
            }
        },
        "Search GUI (Full Screen)": async (app) => {
            try {
                await openFullScreenViewer(app);
            } catch (error) {
                await reportHandlerError(
                    app,
                    "[URL-Search GUI] Full Screen launch failed:",
                    error
                );
            }
        }
    },

    async renderEmbed(app, ...args) {
        if (!hasRenderedEmbed) {
            setEmbedLoadingHTML(
                app,
                '<div style="padding:14px;font-family:sans-serif;">Loading URL-Search GUI...</div>'
            );
        }
        const [[notes], tags, styleProperties] = await Promise.all([
            fetchNoteHandles(app),
            fetchTagList(app),
            getEmbedStyleProperties(app)
        ]);
        hasRenderedEmbed = true;

        const fallbackTarget = args?.[0]?.view === "fullscreen" ? "section" : "peekViewer";
        const renderTarget = app?.context?.renderEmbedTarget || fallbackTarget;
        const canInsertInNote = typeof app?.context?.replaceSelection === "function";
        const initialPreview = lastGuiState ? buildGuiPreview(lastGuiState).preview : null;

        return renderSearchGuiHtml({
            styleProperties,
            renderTarget,
            notes,
            tags,
            canInsertInNote,
            initialState: lastGuiState,
            initialPreview
        });
    },

    async onEmbedCall(app, action, payload) {
        if (action === "preview") {
            if (payload && typeof payload === "object") {
                lastGuiState = buildGuiStateSnapshot(payload);
            }
            return buildGuiPreview(payload).preview;
        }

        if (action === "saveUiState") {
            if (payload && typeof payload === "object") {
                lastGuiState = buildGuiStateSnapshot(payload);
            }
            return { ok: true };
        }

        if (action === "resetState") {
            lastGuiState = null;
            return { ok: true };
        }

        if (action === "navigate") {
            await navigateToSearchUrl(app, payload?.url);
            return { ok: true };
        }

        if (action === "saveToNewNote" || action === "insertReport") {
            const { parsed, preview } = buildGuiPreview(payload);
            const { baseUrl, baseSearch, hasFilters, hasModeMatch } = preview;
            if (!hasFilters) throw new Error(MESSAGES.MISSING_FILTER);
            if (!hasModeMatch) throw new Error(MESSAGES.NO_MODE_MATCH);

            const resultText = buildReportSummary(parsed, baseSearch, baseUrl, new Date());
            const actionMode = action === "saveToNewNote" ? "new_note" : "";
            await executeSearchAction(app, actionMode, baseUrl, resultText);
            return {
                ok: true,
                message:
                    action === "saveToNewNote"
                        ? "Saved to URL-Search Report."
                        : "Inserted report into note."
            };
        }

        if (action === "openFullScreen") {
            await openFullScreenViewer(app);
            return { ok: true };
        }

        throw new Error(`Unsupported embed action: ${String(action ?? "")}`);
    }
};

export default USG;
