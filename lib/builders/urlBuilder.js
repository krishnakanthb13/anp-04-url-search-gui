/**
 * Pure builder for Amplenote search URLs.
 */

import { BASE_URLS, MODE_SUPPORTED_PARAMS } from "../constants.js";
import { formatSearchKeyword, resolveExcludedTags } from "../inputParser.js";

const ENCODED_COMMA = "%2C";
const ENCODED_EXCLUDE_PREFIX = "%5E";

/**
 * Resolves the base Amplenote URL for the target search section.
 * @param {string} taskOrnote - Selected "Search in" option ("", "jots", "tasks", or "calendar").
 * @returns {string} Base URL ending with `?`.
 */
function resolveBaseUrl(taskOrnote) {
    return Object.hasOwn(BASE_URLS, taskOrnote) ? BASE_URLS[taskOrnote] : BASE_URLS.notes;
}

/**
 * Resolves the set of URL query parameters supported by the chosen Amplenote view mode.
 * @param {string} taskOrnote - Selected "Search in" option.
 * @returns {Set<string>} Supported URL parameter names.
 */
function resolveSupportedParams(taskOrnote) {
    return Object.hasOwn(MODE_SUPPORTED_PARAMS, taskOrnote)
        ? MODE_SUPPORTED_PARAMS[taskOrnote]
        : MODE_SUPPORTED_PARAMS[""];
}

/**
 * Encodes an include/exclude filter list pair into a single URL parameter string.
 * @param {string} key - Query parameter name (e.g. "group", "tag", "references").
 * @param {string[]} includeList - Values to include.
 * @param {string[]} excludeList - Values to exclude (prefixed with `%5E`).
 * @returns {string|null} Encoded `key=value` string, or null when both lists are empty.
 */
function buildEncodedParam(key, includeList, excludeList) {
    const parts = [];
    if (Array.isArray(includeList) && includeList.length > 0) {
        parts.push(includeList.map(item => encodeURIComponent(item)).join(ENCODED_COMMA));
    }
    if (Array.isArray(excludeList) && excludeList.length > 0) {
        parts.push(
            excludeList
                .map(item => `${ENCODED_EXCLUDE_PREFIX}${encodeURIComponent(item)}`)
                .join(ENCODED_COMMA)
        );
    }
    return parts.length > 0 ? `${key}=${parts.join(ENCODED_COMMA)}` : null;
}

/**
 * Encodes the `references` URL parameter using only the first included note UUID.
 * Multi-value and `^`-negated reference filters are not confirmed by the Amplenote
 * API reference (comma/`^` semantics are documented for tag filters only), so only
 * the single documented form is emitted. Extra/excluded references are reported as
 * a limitation via `getUnsupportedFiltersForMode`.
 * @param {string[]} includeList - Included note UUIDs.
 * @returns {string|null} Encoded `references=...` string, or null when none included.
 */
function buildReferencesParam(includeList) {
    const includes = Array.isArray(includeList)
        ? includeList.filter(item => typeof item === "string" && item)
        : [];
    if (includes.length === 0) return null;
    return `references=${encodeURIComponent(includes[0])}`;
}

/**
 * Returns human-readable names of populated filters that are unsupported in the selected mode.
 * @param {object} parsed - Parsed criteria object from `parseSearchInputs`.
 * @returns {string[]} List of unsupported filter labels (e.g. `["Groups", "Tags"]`).
 */
export function getUnsupportedFiltersForMode(parsed) {
    if (!parsed || typeof parsed !== "object") {
        throw new TypeError("Parsed search criteria object is required.");
    }

    const {
        taskOrnote,
        searchTxt,
        groupArrayIn = [],
        groupArrayEx = [],
        tagsArrayIn = [],
        tagsArrayEx = [],
        referenceUuidIn = [],
        referenceUuidEx = [],
        referenceNameIn = [],
        referenceNameEx = []
    } = parsed;

    const allowed = resolveSupportedParams(taskOrnote);
    const skipped = [];
    const hasReferences =
        referenceUuidIn.length > 0 ||
        referenceUuidEx.length > 0 ||
        referenceNameIn.length > 0 ||
        referenceNameEx.length > 0;

    if (!allowed.has("group") && (groupArrayIn.length > 0 || groupArrayEx.length > 0)) {
        skipped.push("Groups");
    }
    if (!allowed.has("tag") && (tagsArrayIn.length > 0 || tagsArrayEx.length > 0)) {
        skipped.push("Tags");
    }
    if (!allowed.has("references") && hasReferences) {
        skipped.push("Note References");
    }
    const hasExcludedRef = referenceUuidEx.length > 0 || referenceNameEx.length > 0;
    const hasMultipleIncludedRefs = referenceUuidIn.length > 1 || referenceNameIn.length > 1;
    if (allowed.has("references") && (hasExcludedRef || hasMultipleIncludedRefs)) {
        skipped.push("Extra Note References");
    }
    if (!allowed.has("query") && typeof searchTxt === "string" && searchTxt.trim().length > 0) {
        skipped.push("Keyword");
    }

    return skipped;
}

/**
 * Collects the mode-supported URL query parameters for parsed criteria.
 * @param {object} parsed - Parsed criteria object from `parseSearchInputs`.
 * @returns {string[]} Encoded `key=value` parameter strings.
 */
function collectUrlParams(parsed) {
    const {
        taskOrnote,
        searchTxt,
        exactMatch = false,
        excludeSubtags = false,
        groupArrayIn,
        groupArrayEx,
        tagsArrayIn,
        tagsArrayEx,
        referenceUuidIn
    } = parsed;

    const allowed = resolveSupportedParams(taskOrnote);
    const effectiveTagsEx = resolveExcludedTags(tagsArrayIn, tagsArrayEx, excludeSubtags);
    const formattedKeyword = formatSearchKeyword(searchTxt, exactMatch);

    const params = [
        allowed.has("group") ? buildEncodedParam("group", groupArrayIn, groupArrayEx) : null,
        allowed.has("tag") ? buildEncodedParam("tag", tagsArrayIn, effectiveTagsEx) : null,
        allowed.has("references") ? buildReferencesParam(referenceUuidIn) : null
    ].filter(Boolean);

    if (allowed.has("query") && formattedKeyword.length > 0) {
        params.push(`query=${encodeURIComponent(formattedKeyword)}`);
    }

    return params;
}

/**
 * Builds the full Amplenote search URL from parsed search criteria, scoped to mode-supported parameters.
 * @param {object} parsed - Parsed criteria object from `parseSearchInputs`.
 * @returns {string} Full Amplenote search URL.
 */
export function buildSearchUrl(parsed) {
    if (!parsed || typeof parsed !== "object") {
        throw new TypeError("Parsed search criteria object is required.");
    }

    const params = collectUrlParams(parsed);
    return resolveBaseUrl(parsed.taskOrnote) + params.join("&");
}

/**
 * Reports whether at least one selected filter can be represented in the URL for the chosen mode.
 * @param {object} parsed - Parsed criteria object from `parseSearchInputs`.
 * @returns {boolean} True when the built URL would carry at least one query parameter.
 */
export function hasSupportedFiltersForMode(parsed) {
    if (!parsed || typeof parsed !== "object") {
        throw new TypeError("Parsed search criteria object is required.");
    }
    return collectUrlParams(parsed).length > 0;
}
