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
 * Fetches note handles once and returns a tuple for the include and exclude pickers.
 * @param {object} app - Amplenote plugin app interface.
 * @returns {Promise<[Array, Array]>} Tuple of [noteHandles, noteHandles].
 */
export async function fetchNoteHandles(app) {
    assertApp(app);
    try {
        const noteHandles = await app.filterNotes(undefined, "opened");
        const normalizedHandles = Array.isArray(noteHandles) ? noteHandles : [];
        return [normalizedHandles, normalizedHandles];
    } catch (error) {
        console.error("[URL-Search GUI] Failed to fetch note handles:", error);
        throw new Error(`Failed to fetch notes: ${error?.message || String(error)}`);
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
        console.error("[URL-Search GUI] Prompt failed:", error);
        throw new Error(`Failed to prompt search criteria: ${error?.message || String(error)}`);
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
            await app.insertContent({ uuid: noteUUID }, resultText);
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
        await app.context.replaceSelection(resultText);
    } catch (error) {
        console.error("[URL-Search GUI] Action execution failed:", error);
        throw new Error(`Failed to execute search action: ${error?.message || String(error)}`);
    }
}
