/**
 * Pure input parsing, normalization, and validation helpers for search prompt results.
 */

const BOOLEAN_OPERATOR_PATTERN = /\b(?:AND|OR|NOT)\b/;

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
 * Merges a primary comma-separated/single value and extra values into a deduplicated array.
 * @param {string|null|undefined} primaryValue - Primary value (e.g., from a select dropdown).
 * @param {string[]} [extraValues=[]] - Additional parsed values (e.g., from comma-separated input).
 * @returns {string[]} Deduplicated array of non-empty trimmed items.
 */
export function mergeUniqueValues(primaryValue, extraValues = []) {
    const merged = [];
    const primaryItems = splitAndTrim(primaryValue);
    const extras = Array.isArray(extraValues) ? extraValues : [];

    for (const item of [...primaryItems, ...extras]) {
        if (typeof item === "string" && item && !merged.includes(item)) {
            merged.push(item);
        }
    }

    return merged;
}

/**
 * Formats a search keyword, optionally wrapping single phrases in double quotes for exact match.
 * Leaves already-quoted terms or capitalized boolean expressions (AND/OR/NOT) unmodified.
 * @param {string|null|undefined} searchTxt - Raw keyword input.
 * @param {boolean} [exactMatch=false] - Whether to enforce exact phrase matching.
 * @returns {string} Formatted keyword string, or empty string when blank.
 */
export function formatSearchKeyword(searchTxt, exactMatch = false) {
    if (typeof searchTxt !== "string" || searchTxt.length === 0) return "";
    if (!exactMatch) return searchTxt;

    const trimmed = searchTxt.trim();
    if (!trimmed) return "";

    const isAlreadyQuoted =
        trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2;
    if (isAlreadyQuoted || BOOLEAN_OPERATOR_PATTERN.test(trimmed)) {
        return trimmed;
    }

    return `"${trimmed}"`;
}

/**
 * Expands excluded tags to include `tag/` patterns when excluding child subtags.
 * @param {string[]} tagsArrayIn - Included tag names.
 * @param {string[]} tagsArrayEx - Explicitly excluded tag names.
 * @param {boolean} [excludeSubtags=false] - Whether to exclude child subtags of included tags.
 * @returns {string[]} Deduplicated array of excluded tag patterns.
 */
export function resolveExcludedTags(tagsArrayIn, tagsArrayEx, excludeSubtags = false) {
    const excluded = Array.isArray(tagsArrayEx) ? [...tagsArrayEx] : [];
    if (!excludeSubtags || !Array.isArray(tagsArrayIn)) {
        return excluded;
    }

    for (const tag of tagsArrayIn) {
        if (typeof tag !== "string" || !tag || tag.endsWith("/")) continue;
        const subtagPattern = `${tag}/`;
        if (!excluded.includes(subtagPattern)) {
            excluded.push(subtagPattern);
        }
    }

    return excluded;
}

/**
 * Parses raw prompt results into raw values and normalized filter arrays.
 * Supports the 12-input tuple (group dropdowns + additional groups + exactMatch/excludeSubtags),
 * as well as legacy 10-input and 9-element tuples.
 * @param {Array} result - Result tuple returned by `app.prompt`.
 * @returns {object} Parsed search criteria object.
 */
export function parseSearchInputs(result) {
    if (!Array.isArray(result)) {
        throw new TypeError("Prompt result must be an array.");
    }

    const isTwelveInputTuple = result.length >= 12;
    if (isTwelveInputTuple) {
        const [
            groupInSelect,
            groupInExtra,
            groupExSelect,
            groupExExtra,
            tagIn,
            tagEx,
            noteIn,
            noteEx,
            searchTxt,
            taskOrnote,
            exactMatch,
            excludeSubtags,
            actionResult
        ] = result;

        const groupArrayIn = mergeUniqueValues(groupInSelect, splitAndTrim(groupInExtra));
        const groupArrayEx = mergeUniqueValues(groupExSelect, splitAndTrim(groupExExtra));

        return {
            raw: {
                groupIn: groupArrayIn.join(", "),
                groupEx: groupArrayEx.join(", "),
                tagIn,
                tagEx,
                noteIn,
                noteEx,
                searchTxt,
                taskOrnote,
                exactMatch: Boolean(exactMatch),
                excludeSubtags: Boolean(excludeSubtags)
            },
            actionResult,
            taskOrnote,
            searchTxt,
            exactMatch: Boolean(exactMatch),
            excludeSubtags: Boolean(excludeSubtags),
            groupArrayIn,
            groupArrayEx,
            tagsArrayIn: splitAndTrim(tagIn),
            tagsArrayEx: splitAndTrim(tagEx),
            referenceUuidIn: splitAndTrim(noteIn?.uuid),
            referenceUuidEx: splitAndTrim(noteEx?.uuid),
            referenceNameIn: splitAndTrim(noteIn?.name),
            referenceNameEx: splitAndTrim(noteEx?.name)
        };
    }

    const isLegacyNineTuple = result.length === 9 && typeof result[8] !== "boolean";
    const [groupIn, groupEx, tagIn, tagEx, noteIn, noteEx, searchTxt, taskOrnote] = result;
    const exactMatch = isLegacyNineTuple ? false : Boolean(result[8]);
    const excludeSubtags = isLegacyNineTuple ? false : Boolean(result[9]);
    const actionResult = isLegacyNineTuple ? result[8] : result[10];

    return {
        raw: {
            groupIn,
            groupEx,
            tagIn,
            tagEx,
            noteIn,
            noteEx,
            searchTxt,
            taskOrnote,
            exactMatch,
            excludeSubtags
        },
        actionResult,
        taskOrnote,
        searchTxt,
        exactMatch,
        excludeSubtags,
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
