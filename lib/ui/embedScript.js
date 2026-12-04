/**
 * Assembles the inline `<script>` executed inside the URL-Search GUI embed.
 *
 * The browser runs the bundle as an IIFE with no module loader, so runtime
 * dependencies cannot be imported there. Instead we serialize the dependency-
 * injected controller factory (`embedScriptFactory.js`) plus the pure state
 * helpers (`embedState.js`) into the page. Tests import those same modules and
 * exercise them directly, keeping a single source of truth.
 */

import { createEmbedController } from "./embedScriptFactory.js";
import { EMBED_STATE_FUNCTIONS } from "./embedState.js";

/**
 * Serializes a value as a `<script>`-safe JSON literal (escapes `<`, U+2028, U+2029).
 * @param {unknown} value - JSON-serializable value.
 * @returns {string} Safe JSON literal.
 */
function serializeLiteral(value) {
    return JSON.stringify(value)
        .replace(/</g, "\\u003c")
        .replace(/\u2028/g, "\\u2028")
        .replace(/\u2029/g, "\\u2029");
}

/**
 * Serializes the pure state helpers into `var <name> = <fn>;` declarations.
 * @returns {string} Helper declarations.
 */
function serializeStateHelpers() {
    return Object.keys(EMBED_STATE_FUNCTIONS)
        .map(name => `    var ${name} = ${EMBED_STATE_FUNCTIONS[name].toString()};`)
        .join("\n");
}

/**
 * Builds the complete inline `<script>` body for the embed document.
 * @param {object} boot - Bootstrap payload embedded as JSON.
 * @param {object} config - `{ modeCapabilities, historyMax, presets }`.
 * @returns {string} JavaScript source (without surrounding `<script>` tags).
 */
export function buildEmbedScriptBody(boot, config) {
    return `
(function() {
    var BOOT = ${serializeLiteral(boot)};
    var CONFIG = ${serializeLiteral(config)};
    var HELPERS = (function() {
${serializeStateHelpers()}
        return {
            createEmptyState,
            splitCsv,
            mergeUnique,
            cloneState,
            getMergedGroups,
            toggleGroupInclude,
            toggleGroupExclude,
            toggleTagInclude,
            toggleTagExclude,
            toggleNote,
            buildCriteriaPayload,
            normalizeSnapshot,
            sanitizeHexColor,
            getModeCapabilities,
            trimHistory,
            addHistoryEntry,
            togglePinHistoryEntry,
            removeHistoryEntry,
            clearUnpinnedHistory,
            normalizeHistory
        };
    })();
    var createController = ${createEmbedController.toString()};
    var controller = createController({
        win: window,
        doc: document,
        boot: BOOT,
        config: CONFIG,
        helpers: HELPERS
    });
    controller.init();
})();`;
}

export { createEmbedController };
