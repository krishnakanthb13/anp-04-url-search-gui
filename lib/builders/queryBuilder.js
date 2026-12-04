/**
 * Pure builder for Amplenote in-app search query syntax.
 */

/**
 * Formats an include/exclude filter list pair into a search query clause.
 * @param {string} prefix - Clause prefix (e.g. "group:", "in:", or "").
 * @param {string[]} includeList - Items to include.
 * @param {string[]} excludeList - Items to exclude (prefixed with `^`).
 * @param {string} separator - Join separator between items.
 * @returns {string|null} Formatted clause, or null when both lists are empty.
 */
function buildQueryClause(prefix, includeList, excludeList, separator) {
    const parts = [];
    if (Array.isArray(includeList) && includeList.length > 0) {
        parts.push(includeList.join(separator));
    }
    if (Array.isArray(excludeList) && excludeList.length > 0) {
        parts.push(excludeList.map(item => "^" + item).join(separator));
    }
    return parts.length > 0 ? `${prefix}${parts.join(separator)}` : null;
}

/**
 * Builds the Amplenote in-app search query string from parsed search criteria.
 * @param {object} parsed - Parsed criteria object from `parseSearchInputs`.
 * @returns {string} Formatted Amplenote search query string.
 */
export function buildSearchQuery(parsed) {
    if (!parsed || typeof parsed !== "object") {
        throw new TypeError("Parsed search criteria object is required.");
    }

    const {
        searchTxt,
        groupArrayIn,
        groupArrayEx,
        tagsArrayIn,
        tagsArrayEx,
        referenceNameIn,
        referenceNameEx
    } = parsed;

    const clauses = [
        buildQueryClause("group:", groupArrayIn, groupArrayEx, ","),
        buildQueryClause("in:", tagsArrayIn, tagsArrayEx, ","),
        buildQueryClause("", referenceNameIn, referenceNameEx, " ")
    ].filter(Boolean);

    if (typeof searchTxt === "string" && searchTxt.length > 0) {
        clauses.push(searchTxt);
    }

    return clauses.join(" ");
}
