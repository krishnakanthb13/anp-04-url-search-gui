/**
 * Pure input parsing and validation helpers for search prompt results.
 */

/**
 * Splits a comma-separated string into non-empty trimmed items.
 * @param {string|null|undefined} value - Comma-separated input string.
 * @returns {string[]} Array of non-empty trimmed strings, or empty array when not a string.
 */
export function splitAndTrim(value) {
    if (typeof value !== "string") return [];
    return value
        .split(",")
        .map(item => item.trim())
        .filter(Boolean);
}

/**
 * Parses raw prompt results into raw values and normalized filter arrays.
 * @param {Array} result - Result tuple returned by `app.prompt`.
 * @returns {object} Parsed search criteria object.
 */
export function parseSearchInputs(result) {
    if (!Array.isArray(result)) {
        throw new TypeError("Prompt result must be an array.");
    }

    const [groupIn, groupEx, tagIn, tagEx, noteIn, noteEx, searchTxt, taskOrnote, actionResult] = result;

    return {
        raw: { groupIn, groupEx, tagIn, tagEx, noteIn, noteEx, searchTxt, taskOrnote },
        actionResult,
        taskOrnote,
        searchTxt,
        groupArrayIn: splitAndTrim(groupIn),
        groupArrayEx: splitAndTrim(groupEx),
        tagsArrayIn: splitAndTrim(tagIn),
        tagsArrayEx: splitAndTrim(tagEx),
        referenceUuidIn: splitAndTrim(noteIn?.uuid),
        referenceUuidEx: splitAndTrim(noteEx?.uuid),
        referenceNameIn: splitAndTrim(noteIn?.name),
        referenceNameEx: splitAndTrim(noteEx?.name)
    };
}

/**
 * Returns true if at least one optional search filter contains a non-empty value.
 * @param {object} parsed - Parsed criteria object from `parseSearchInputs`.
 * @returns {boolean} Whether any filter input is populated.
 */
export function hasAnyFilter(parsed) {
    if (!parsed || typeof parsed !== "object") return false;

    const {
        groupArrayIn = [],
        groupArrayEx = [],
        tagsArrayIn = [],
        tagsArrayEx = [],
        referenceUuidIn = [],
        referenceUuidEx = [],
        referenceNameIn = [],
        referenceNameEx = [],
        searchTxt
    } = parsed;

    const hasListFilter = [
        groupArrayIn,
        groupArrayEx,
        tagsArrayIn,
        tagsArrayEx,
        referenceUuidIn,
        referenceUuidEx,
        referenceNameIn,
        referenceNameEx
    ].some(list => Array.isArray(list) && list.length > 0);

    const hasSearchText = typeof searchTxt === "string" && searchTxt.trim().length > 0;
    return hasListFilter || hasSearchText;
}
