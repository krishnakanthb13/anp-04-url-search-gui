/**
 * URL-Search GUI — Amplenote plugin for building and executing filtered search URLs and queries
 * via both the quick prompt (`insertText`) and interactive Peek Viewer / Full Screen GUIs (`appOption`).
 */

import { HISTORY_CONFIG, MESSAGES } from "./lib/constants.js";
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
import { normalizeHistory } from "./lib/ui/embedState.js";

let lastGuiState = null;
let lastHistory = [];

/**
 * Trims `lastHistory` to `HISTORY_CONFIG.max`, never dropping pinned entries.
 * @param {Array<object>} list - History entries (newest first).
 * @returns {Array<object>} Trimmed history.
 */
function trimHostHistory(list) {
    const limit = HISTORY_CONFIG.max;
    if (list.length <= limit) return list;
    const pinned = list.filter(item => item && item.pinned);
    const unpinned = list.filter(item => !item || !item.pinned);
    const keepUnpinned = unpinned.slice(0, Math.max(0, limit - pinned.length));
    const keep = new Set([...pinned, ...keepUnpinned]);
    return list.filter(item => keep.has(item));
}

/**
 * Records a generated search link in the in-memory history ring buffer,
 * preserving an existing pin for the same URL + query.
 * @param {string} baseUrl - Generated Amplenote search URL.
 * @param {string} baseSearch - Generated in-app search query.
 * @param {string} taskOrnote - Target mode.
 */
function recordHistory(baseUrl, baseSearch, taskOrnote) {
    if (!baseUrl) return;
    const query = baseSearch || "";
    const existing = lastHistory.find(
        item => item.url === baseUrl && (item.baseSearch || "") === query
    );
    const entry = {
        url: baseUrl,
        baseSearch: query,
        taskOrnote: taskOrnote || "",
        at: new Date().toISOString(),
        pinned: Boolean(existing?.pinned)
    };
    const deduped = lastHistory.filter(
        item => !(item.url === entry.url && (item.baseSearch || "") === entry.baseSearch)
    );
    lastHistory = trimHostHistory([entry, ...deduped]);
}

/**
 * Validates and bounds a history array received from the embed, preserving pin state
 * and enforcing the pinned cap.
 * @param {unknown} raw - Raw history payload.
 * @returns {Array<object>} Clean, bounded history.
 */
function sanitizeHistoryPayload(raw) {
    if (!Array.isArray(raw)) return [];
    return normalizeHistory(raw, HISTORY_CONFIG.max, HISTORY_CONFIG.maxPinned);
}

/**
 * Extracts persistent filter & accordion UI state from an embed payload.
 * @param {object} [payload={}] - Raw embed state payload.
 * @returns {object} Sanitized GUI state snapshot.
 */
function buildGuiStateSnapshot(payload = {}) {
    // The embed ships a raw `_state` snapshot whose arrays exclude the
    // "Additional Groups" CSV extras. Prefer it so extras build up in the
    // arrays and clear correctly across reloads (see F3 in ds.md).
    const source = payload._state && typeof payload._state === "object" ? payload._state : payload;
    return {
        taskOrnote: typeof source.taskOrnote === "string" ? source.taskOrnote : "",
        groupIn: Array.isArray(source.groupIn) ? source.groupIn.slice() : [],
        groupEx: Array.isArray(source.groupEx) ? source.groupEx.slice() : [],
        groupExtraIn: typeof source.groupExtraIn === "string" ? source.groupExtraIn : "",
        groupExtraEx: typeof source.groupExtraEx === "string" ? source.groupExtraEx : "",
        tagIn: Array.isArray(source.tagIn) ? source.tagIn.slice() : [],
        tagEx: Array.isArray(source.tagEx) ? source.tagEx.slice() : [],
        noteIn: Array.isArray(source.noteIn) ? source.noteIn.slice() : [],
        noteEx: Array.isArray(source.noteEx) ? source.noteEx.slice() : [],
        searchTxt: typeof source.searchTxt === "string" ? source.searchTxt : "",
        exactMatch: Boolean(source.exactMatch),
        excludeSubtags: Boolean(source.excludeSubtags),
        collapsedSections:
            source.collapsedSections && typeof source.collapsedSections === "object"
                ? { ...source.collapsedSections }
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
        // Flash the loading placeholder only on a genuinely fresh render (no persisted
        // state, e.g. first launch or after Reset), so note switches in an open embed
        // do not flash it and a later relaunch does (F7).
        if (!lastGuiState) {
            setEmbedLoadingHTML(
                app,
                '<div style="padding:14px;font-family:sans-serif;">Loading URL-Search GUI...</div>'
            );
        }
        const fallbackTarget = args?.[0]?.view === "fullscreen" ? "section" : "peekViewer";
        const renderTarget = app?.context?.renderEmbedTarget || fallbackTarget;
        const [[notes], tags, styleProperties] = await Promise.all([
            fetchNoteHandles(app),
            fetchTagList(app),
            getEmbedStyleProperties(app)
        ]);
        const canInsertInNote = typeof app?.context?.replaceSelection === "function";
        const initialPreview = lastGuiState ? buildGuiPreview(lastGuiState).preview : null;

        return renderSearchGuiHtml({
            styleProperties,
            renderTarget,
            notes,
            tags,
            canInsertInNote,
            initialState: lastGuiState,
            initialPreview,
            initialHistory: lastHistory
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
            lastHistory = [];
            return { ok: true };
        }

        if (action === "navigate") {
            await navigateToSearchUrl(app, payload?.url);
            recordHistory(payload?.url, payload?.baseSearch, payload?.taskOrnote);
            return { ok: true };
        }

        if (action === "recordHistory") {
            recordHistory(payload?.url, payload?.baseSearch, payload?.taskOrnote);
            return { ok: true, history: lastHistory };
        }

        if (action === "saveHistory") {
            // The embed is the source of truth for its own history (including pin
            // state); normalize and bound it, then persist for the host snapshot.
            lastHistory = sanitizeHistoryPayload(payload);
            return { ok: true, history: lastHistory };
        }

        if (action === "saveToNewNote" || action === "insertReport") {
            const { parsed, preview } = buildGuiPreview(payload);
            const { baseUrl, baseSearch, hasFilters, hasModeMatch } = preview;
            if (!hasFilters) throw new Error(MESSAGES.MISSING_FILTER);
            if (!hasModeMatch) throw new Error(MESSAGES.NO_MODE_MATCH);

            const resultText = buildReportSummary(parsed, baseSearch, baseUrl, new Date());
            const actionMode = action === "saveToNewNote" ? "new_note" : "";
            await executeSearchAction(app, actionMode, baseUrl, resultText);
            recordHistory(baseUrl, baseSearch, parsed.taskOrnote);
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
