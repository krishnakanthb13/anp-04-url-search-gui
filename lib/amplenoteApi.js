/**
 * Amplenote app.* API wrappers. All side-effecting calls to `app` live here.
 */

import {
    PROMPT_ACTIONS,
    PROMPT_TITLE,
    REPORT_NOTE_CONFIG,
    buildPromptInputs
} from "./constants.js";

/**
 * Validates that the Amplenote `app` object is provided.
 * @param {object} app - Amplenote plugin app interface.
 */
function assertApp(app) {
    if (!app || typeof app !== "object") {
        throw new TypeError("Amplenote app interface is required.");
    }
}

/**
 * Wraps an underlying error with a contextual message while preserving the original as `cause`.
 * @param {string} context - Human-readable operation description.
 * @param {unknown} error - Original thrown value.
 * @returns {Error} Wrapped error with `cause` attached.
 */
function buildWrappedError(context, error) {
    const wrapped = new Error(`${context}: ${error?.message || String(error)}`);
    wrapped.cause = error;
    return wrapped;
}

/**
 * Fetches note handles once and returns a tuple for the include and exclude pickers.
 * @param {object} app - Amplenote plugin app interface.
 * @returns {Promise<[Array, Array]>} Tuple of [noteHandles, noteHandles].
 */
export async function fetchNoteHandles(app) {
    assertApp(app);
    try {
        const noteHandles = await app.filterNotes(undefined, "opened");
        const normalizedHandles = Array.isArray(noteHandles) ? noteHandles : [];
        // Return independent copies so the include/exclude pickers cannot mutate each other.
        return [normalizedHandles.slice(), normalizedHandles.slice()];
    } catch (error) {
        // Note handles only feed the optional note pickers; a failure here must not block
        // group/tag/keyword searches, so degrade to empty option lists.
        console.error("[URL-Search GUI] Failed to fetch note handles; continuing without note options:", error);
        return [[], []];
    }
}

/**
 * Prompts the user for search filter criteria.
 * @param {object} app - Amplenote plugin app interface.
 * @param {Array} noteHandles - Note options for inclusion.
 * @param {Array} [noteHandlesE=noteHandles] - Note options for exclusion.
 * @returns {Promise<Array|null>} Prompt result array or null if cancelled.
 */
export async function promptSearchCriteria(app, noteHandles, noteHandlesE = noteHandles) {
    assertApp(app);
    try {
        return await app.prompt(PROMPT_TITLE, {
            actions: PROMPT_ACTIONS,
            inputs: buildPromptInputs(noteHandles ?? [], noteHandlesE ?? [])
        });
    } catch (error) {
        throw buildWrappedError("Failed to prompt search criteria", error);
    }
}

/**
 * Displays an alert message to the user.
 * @param {object} app - Amplenote plugin app interface.
 * @param {string} message - Alert message text.
 * @returns {Promise<void>}
 */
export async function showAlert(app, message) {
    assertApp(app);
    try {
        await app.alert(String(message ?? ""));
    } catch (error) {
        console.error("[URL-Search GUI] Alert failed:", error);
    }
}

/**
 * Executes the selected post-search action: save to new note, open URL, or replace selection.
 * @param {object} app - Amplenote plugin app interface.
 * @param {string} actionResult - Selected prompt action value.
 * @param {string} baseUrl - Constructed Amplenote search URL.
 * @param {string} resultText - Formatted Markdown report summary.
 * @returns {Promise<void>}
 */
export async function executeSearchAction(app, actionResult, baseUrl, resultText) {
    assertApp(app);
    try {
        if (actionResult === "new_note") {
            const noteUUID = await app.createNote(REPORT_NOTE_CONFIG.title, REPORT_NOTE_CONFIG.tags);
            if (!noteUUID) {
                throw new Error("Failed to create URL-Search Report note (missing note UUID).");
            }
            await insertReportContent(app, noteUUID, resultText);
            return;
        }

        if (actionResult === "open") {
            if (!baseUrl || typeof baseUrl !== "string") {
                throw new Error("Cannot navigate: generated search URL is empty.");
            }
            const navigated = await app.navigate(baseUrl);
            if (navigated === false) {
                throw new Error(`Navigation rejected for URL: ${baseUrl}`);
            }
            return;
        }

        if (typeof app.context?.replaceSelection !== "function") {
            throw new Error("Editor context replaceSelection is unavailable.");
        }
        const replaced = await app.context.replaceSelection(resultText);
        if (replaced === false) {
            throw new Error("Failed to insert report: the editor selection may have been lost.");
        }
    } catch (error) {
        throw buildWrappedError("Failed to execute search action", error);
    }
}

/**
 * Inserts the report into a note using the documented `insertNoteContent` API,
 * falling back to the legacy `insertContent` alias for older hosts.
 * @param {object} app - Amplenote plugin app interface.
 * @param {string} noteUUID - UUID of the target note.
 * @param {string} resultText - Markdown report to insert.
 * @returns {Promise<void>}
 */
async function insertReportContent(app, noteUUID, resultText) {
    const handle = { uuid: noteUUID };
    if (typeof app.insertNoteContent === "function") {
        await app.insertNoteContent(handle, resultText, { atEnd: true });
        return;
    }
    if (typeof app.insertContent === "function") {
        await app.insertContent(handle, resultText);
        return;
    }
    throw new Error("Neither app.insertNoteContent nor app.insertContent is available.");
}
