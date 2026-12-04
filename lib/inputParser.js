/**
 * Pure input parsing, normalization, and validation helpers for search prompt results.
 */

import { GROUP_VALUES } from "./constants.js";

const BOOLEAN_OPERATOR_PATTERN = /\b(?:AND|OR|NOT)\b/;

// Current prompt exposes 12 inputs; Amplenote appends the selected action value,
// producing a 13-element result (12 inputs without an action is also tolerated).
const CURRENT_INPUT_COUNT = 12;
const LEGACY_NINE_INPUT_LENGTH = 9;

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
 * Normalizes a `type: "tags"` prompt value into a deduplicated array of tag strings.
 * Accepts either a comma-separated string or an array of strings (Amplenote has
 * returned both forms across versions).
 * @param {string|string[]|null|undefined} value - Raw tag input from the prompt.
 * @returns {string[]} Deduplicated, non-empty trimmed tag strings.
 */
export function normalizeTagList(value) {
    const rawItems = Array.isArray(value) ? value : typeof value === "string" ? [value] : [];
    const tags = [];
    for (const item of rawItems) {
        if (typeof item !== "string") continue;
        for (const tag of splitAndTrim(item)) {
            if (!tags.includes(tag)) tags.push(tag);
        }
    }
    return tags;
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
    if (typeof searchTxt !== "string") return "";

    const trimmed = searchTxt.trim();
    if (!trimmed) return "";
    if (!exactMatch) return trimmed;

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
    const excluded = normalizeTagList(tagsArrayEx);
    if (!excludeSubtags) {
        return excluded;
    }

    for (const tag of normalizeTagList(tagsArrayIn)) {
        if (!tag || tag.endsWith("/")) continue;
        const subtagPattern = `${tag}/`;
        if (!excluded.includes(subtagPattern)) {
            excluded.push(subtagPattern);
        }
    }

    return excluded;
}

/**
 * Collects group values that are not in the known GROUP_OPTIONS set.
 * @param {...string[]} groupLists - One or more group arrays to validate.
 * @returns {string[]} Deduplicated unrecognized group values.
 */
function collectUnknownGroups(...groupLists) {
    const unknown = [];
    for (const group of groupLists.flat()) {
        if (typeof group === "string" && group && !GROUP_VALUES.has(group) && !unknown.includes(group)) {
            unknown.push(group);
        }
    }
    return unknown;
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

    const isCurrentTuple = result.length >= CURRENT_INPUT_COUNT;
    if (isCurrentTuple) {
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
            unknownGroups: collectUnknownGroups(groupArrayIn, groupArrayEx),
            tagsArrayIn: normalizeTagList(tagIn),
            tagsArrayEx: normalizeTagList(tagEx),
            referenceUuidIn: splitAndTrim(noteIn?.uuid),
            referenceUuidEx: splitAndTrim(noteEx?.uuid),
            referenceNameIn: splitAndTrim(noteIn?.name),
            referenceNameEx: splitAndTrim(noteEx?.name)
        };
    }

    const isLegacyNineTuple =
        result.length === LEGACY_NINE_INPUT_LENGTH && typeof result[8] !== "boolean";
    const [groupIn, groupEx, tagIn, tagEx, noteIn, noteEx, searchTxt, taskOrnote] = result;
    const exactMatch = isLegacyNineTuple ? false : Boolean(result[8]);
    const excludeSubtags = isLegacyNineTuple ? false : Boolean(result[9]);
    const actionResult = isLegacyNineTuple ? result[8] : result[10];

    const groupArrayIn = splitAndTrim(groupIn);
    const groupArrayEx = splitAndTrim(groupEx);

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
        groupArrayIn,
        groupArrayEx,
        unknownGroups: collectUnknownGroups(groupArrayIn, groupArrayEx),
        tagsArrayIn: normalizeTagList(tagIn),
        tagsArrayEx: normalizeTagList(tagEx),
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

/**
 * Extracts UUID and name lists from GUI note-reference selections.
 * @param {Array<{ uuid?: string, name?: string }|string>|object|null|undefined} value - Note reference payload.
 * @returns {{ uuids: string[], names: string[] }} Deduplicated UUIDs and names.
 */
function extractGuiNoteReferences(value) {
    const items = Array.isArray(value) ? value : value ? [value] : [];
    const uuids = [];
    const names = [];

    for (const item of items) {
        if (typeof item === "string") {
            for (const token of splitAndTrim(item)) {
                if (!uuids.includes(token)) uuids.push(token);
            }
            continue;
        }
        if (item && typeof item === "object") {
            for (const uuid of splitAndTrim(item.uuid)) {
                if (!uuids.includes(uuid)) uuids.push(uuid);
            }
            for (const name of splitAndTrim(item.name)) {
                if (!names.includes(name)) names.push(name);
            }
        }
    }

    return { uuids, names };
}

/**
 * Converts a structured GUI payload from the embed UI into the standard parsed criteria object.
 * @param {object} payload - GUI filter state payload.
 * @returns {object} Parsed search criteria compatible with all URL/query/report builders.
 */
export function buildCriteriaFromGuiPayload(payload) {
    if (!payload || typeof payload !== "object") {
        throw new TypeError("GUI payload object is required.");
    }

    const groupArrayIn = normalizeTagList(payload.groupIn);
    const groupArrayEx = normalizeTagList(payload.groupEx);
    const tagsArrayIn = normalizeTagList(payload.tagIn);
    const tagsArrayEx = normalizeTagList(payload.tagEx);
    const refsIn = extractGuiNoteReferences(payload.noteIn);
    const refsEx = extractGuiNoteReferences(payload.noteEx);
    const searchTxt = typeof payload.searchTxt === "string" ? payload.searchTxt : "";
    const taskOrnote = typeof payload.taskOrnote === "string" ? payload.taskOrnote : "";
    const exactMatch = Boolean(payload.exactMatch);
    const excludeSubtags = Boolean(payload.excludeSubtags);
    const actionResult = typeof payload.actionResult === "string" ? payload.actionResult : "";

    return {
        raw: {
            groupIn: groupArrayIn.join(", "),
            groupEx: groupArrayEx.join(", "),
            tagIn: tagsArrayIn.join(", "),
            tagEx: tagsArrayEx.join(", "),
            noteIn: refsIn.names.length > 0 ? { name: refsIn.names.join(", ") } : null,
            noteEx: refsEx.names.length > 0 ? { name: refsEx.names.join(", ") } : null,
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
        groupArrayIn,
        groupArrayEx,
        unknownGroups: collectUnknownGroups(groupArrayIn, groupArrayEx),
        tagsArrayIn,
        tagsArrayEx,
        referenceUuidIn: refsIn.uuids,
        referenceUuidEx: refsEx.uuids,
        referenceNameIn: refsIn.names,
        referenceNameEx: refsEx.names
    };
}
