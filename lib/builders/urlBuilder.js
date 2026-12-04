/**
 * Pure builder for Amplenote search URLs.
 */

import { BASE_URLS } from "../constants.js";

const ENCODED_COMMA = "%2C";
const ENCODED_EXCLUDE_PREFIX = "%5E";

/**
 * Resolves the base Amplenote URL for the target search section.
 * @param {string} taskOrnote - Selected "Search in" option ("", "tasks", or "calendar").
 * @returns {string} Base URL ending with `?`.
 */
function resolveBaseUrl(taskOrnote) {
    return Object.hasOwn(BASE_URLS, taskOrnote) ? BASE_URLS[taskOrnote] : BASE_URLS.notes;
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
        parts.push(excludeList.map(item => `${ENCODED_EXCLUDE_PREFIX}${encodeURIComponent(item)}`).join(ENCODED_COMMA));
    }
    return parts.length > 0 ? `${key}=${parts.join(ENCODED_COMMA)}` : null;
}

/**
 * Builds the full Amplenote search URL from parsed search criteria.
 * @param {object} parsed - Parsed criteria object from `parseSearchInputs`.
 * @returns {string} Full Amplenote search URL.
 */
export function buildSearchUrl(parsed) {
    if (!parsed || typeof parsed !== "object") {
        throw new TypeError("Parsed search criteria object is required.");
    }

    const {
        taskOrnote,
        searchTxt,
        groupArrayIn,
        groupArrayEx,
        tagsArrayIn,
        tagsArrayEx,
        referenceUuidIn,
        referenceUuidEx
    } = parsed;

    const params = [
        buildEncodedParam("group", groupArrayIn, groupArrayEx),
        buildEncodedParam("tag", tagsArrayIn, tagsArrayEx),
        buildEncodedParam("references", referenceUuidIn, referenceUuidEx)
    ].filter(Boolean);

    if (typeof searchTxt === "string" && searchTxt.length > 0) {
        params.push(`query=${encodeURIComponent(searchTxt)}`);
    }

    return resolveBaseUrl(taskOrnote) + params.join("&");
}
