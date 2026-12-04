/**
 * Amplenote app.* API wrappers. All side-effecting calls to `app` live here.
 */

import {
    EMBED_CONFIG,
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

/**
 * Fetches tags from the user's Amplenote account for GUI autocomplete suggestions.
 * Degrades gracefully to an empty array if `app.getTags` is unavailable or fails.
 * @param {object} app - Amplenote plugin app interface.
 * @returns {Promise<Array<{ text: string, color: string, noteCount: number }>>} Sorted tag items.
 */
export async function fetchTagList(app) {
    assertApp(app);
    if (typeof app.getTags !== "function") {
        return [];
    }
    try {
        const tags = await app.getTags();
        if (!Array.isArray(tags)) return [];
        return tags
            .filter(tag => tag && typeof tag.text === "string" && tag.text.trim())
            .map(tag => ({
                text: tag.text.trim(),
                color: typeof tag.color === "string" ? tag.color.replace(/^#/, "") : "",
                noteCount: typeof tag.noteCount === "number" ? tag.noteCount : 0
            }))
            .sort((a, b) => b.noteCount - a.noteCount || a.text.localeCompare(b.text));
    } catch (error) {
        console.error("[URL-Search GUI] Failed to fetch tags; continuing without tag suggestions:", error);
        return [];
    }
}

/**
 * Validates that `url` is an HTTPS URL on the Amplenote host under `/notes`.
 * Uses `new URL()` (host + pathname checks) instead of a string prefix so
 * look-alike origins such as `notes.attacker.tld` or `/notesX` are rejected.
 * @param {string} url - Candidate URL.
 * @returns {boolean} True when the URL is a safe Amplenote notes URL.
 */
export function isAllowedSearchUrl(url) {
    if (typeof url !== "string" || !url) return false;
    let parsed;
    try {
        parsed = new URL(url);
    } catch {
        return false;
    }
    if (parsed.protocol !== "https:") return false;
    if (parsed.host !== EMBED_CONFIG.allowedUrlHost) return false;
    const path = parsed.pathname;
    return path === EMBED_CONFIG.allowedUrlPathPrefix || path.startsWith(`${EMBED_CONFIG.allowedUrlPathPrefix}/`);
}

/**
 * Validates that a URL targets Amplenote notes/tasks/jots/calendar and navigates to it.
 * @param {object} app - Amplenote plugin app interface.
 * @param {string} url - Amplenote URL to navigate to.
 * @returns {Promise<boolean>} True when navigation succeeded.
 */
export async function navigateToSearchUrl(app, url) {
    assertApp(app);
    if (!isAllowedSearchUrl(url)) {
        throw new Error(`Refusing to navigate to unsupported URL: ${String(url ?? "")}`);
    }
    try {
        const navigated = await app.navigate(url);
        if (navigated === false) {
            throw new Error(`Navigation rejected for URL: ${url}`);
        }
        return true;
    } catch (error) {
        throw buildWrappedError("Failed to navigate to search URL", error);
    }
}

/**
 * Opens the Search GUI inside Amplenote's full-screen plugin embed section.
 * @param {object} app - Amplenote plugin app interface.
 * @returns {Promise<void>}
 */
export async function openFullScreenViewer(app) {
    assertApp(app);
    try {
        if (typeof app.openEmbed !== "function") {
            throw new Error("Full-screen embed API (app.openEmbed) is unavailable.");
        }
        await app.openEmbed({ view: "fullscreen" });
        // The embed is already open at this point; navigating to the plugin note is
        // best-effort, so a rejected navigation must not report the whole launch as
        // failed (F10). Log instead of throwing.
        if (app.context?.pluginUUID && typeof app.navigate === "function") {
            try {
                const navigated = await app.navigate(
                    `${EMBED_CONFIG.pluginUrlPrefix}${app.context.pluginUUID}`
                );
                if (navigated === false) {
                    console.warn("[URL-Search GUI] Full-screen plugin note navigation was rejected.");
                }
            } catch (navigationError) {
                console.warn("[URL-Search GUI] Full-screen plugin note navigation failed:", navigationError);
            }
        }
    } catch (error) {
        throw buildWrappedError("Failed to open full-screen viewer", error);
    }
}

/**
 * Opens the Search GUI inside Amplenote's Peek Viewer sidebar, falling back to
 * full-screen embed if Peek Viewer is unavailable (e.g., on mobile).
 * @param {object} app - Amplenote plugin app interface.
 * @returns {Promise<boolean>} True if opened in Peek Viewer, false if fell back to full screen.
 */
export async function openPeekViewer(app) {
    assertApp(app);
    try {
        if (typeof app.openSidebarEmbed === "function") {
            let opened;
            try {
                opened = await app.openSidebarEmbed(
                    { id: EMBED_CONFIG.id, aspectRatio: EMBED_CONFIG.aspectRatio },
                    { view: "peek" }
                );
            } catch {
                opened = await app.openSidebarEmbed(EMBED_CONFIG.aspectRatio, { view: "peek" });
            }
            if (opened !== false) {
                return true;
            }
        }
        await openFullScreenViewer(app);
        return false;
    } catch (error) {
        throw buildWrappedError("Failed to open Peek Viewer", error);
    }
}

/**
 * Shows an immediate loading placeholder in an active embed when supported by the host.
 * @param {object} app - Amplenote plugin app interface.
 * @param {string} html - Loading HTML string.
 */
export function setEmbedLoadingHTML(app, html) {
    if (typeof app?.context?.setEmbedHTML === "function") {
        app.context.setEmbedHTML(html);
    }
}

/**
 * Reads Amplenote's embed CSS custom properties when running inside an embed context.
 * @param {object} app - Amplenote plugin app interface.
 * @returns {Promise<string>} CSS variable declarations or empty string.
 */
export async function getEmbedStyleProperties(app) {
    if (typeof app?.context?.getStyleProperties !== "function") {
        return "";
    }
    try {
        const css = await app.context.getStyleProperties();
        return typeof css === "string" ? css : "";
    } catch (error) {
        console.error("[URL-Search GUI] Failed to read embed style properties:", error);
        return "";
    }
}
