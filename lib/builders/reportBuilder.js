/**
 * Pure formatter for timestamps and Markdown URL-Search report summaries.
 */

import { MODE_LABELS } from "../constants.js";
import { getUnsupportedFiltersForMode } from "./urlBuilder.js";

/**
 * Pads a numeric date/time component to two digits.
 * @param {number} value - Numeric date or time unit.
 * @returns {string} Zero-padded two-digit string.
 */
const padTwoDigits = value => String(value).padStart(2, "0");

/**
 * Formats a Date into `YYYY-MM-DD` and `HH:MM:SS` strings.
 * @param {Date} [now=new Date()] - Date instance to format.
 * @returns {{ currentDate: string, currentTime: string }} Formatted date and time strings.
 */
export function formatDateTime(now = new Date()) {
    if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
        throw new TypeError("A valid Date instance is required.");
    }

    const year = now.getFullYear();
    const month = padTwoDigits(now.getMonth() + 1);
    const day = padTwoDigits(now.getDate());
    const hours = padTwoDigits(now.getHours());
    const minutes = padTwoDigits(now.getMinutes());
    const seconds = padTwoDigits(now.getSeconds());

    return {
        currentDate: `${year}-${month}-${day}`,
        currentTime: `${hours}:${minutes}:${seconds}`
    };
}

/**
 * Builds the Markdown report summary for the executed search.
 * @param {object} parsed - Parsed criteria object from `parseSearchInputs`.
 * @param {string} baseSearch - Constructed in-app search query string.
 * @param {string} baseUrl - Constructed Amplenote search URL.
 * @param {Date} [now=new Date()] - Report timestamp.
 * @returns {string} Formatted Markdown summary.
 */
export function buildReportSummary(parsed, baseSearch, baseUrl, now = new Date()) {
    const {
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
    } = parsed?.raw ?? {};

    const { currentDate, currentTime } = formatDateTime(now);
    const safeUrl = baseUrl ?? "";
    const urlFin = `[${safeUrl}](${safeUrl})`;
    const rawSearch = String(baseSearch ?? "");
    const formattedSearch = rawSearch ? `\`${rawSearch.replace(/`/g, "'")}\`` : "None";
    const searchInLabel = Object.hasOwn(MODE_LABELS, taskOrnote)
        ? MODE_LABELS[taskOrnote]
        : MODE_LABELS[""];
    const skippedFilters = parsed ? getUnsupportedFiltersForMode(parsed) : [];
    const skippedLine =
        skippedFilters.length > 0
            ? `\n  - Skipped Filters (Unsupported in ${searchInLabel}): ${skippedFilters.join(", ")}`
            : "";

    return `
- Results:
  - Search Option: ${formattedSearch} . (Works only for Notes Search).
  - URL Option: ${urlFin}
- Input Selections:
  - Groups Included: ${groupIn || "None"}
  - Groups Excluded: ${groupEx || "None"}
  - Tags Included: ${tagIn || "None"}
  - Tags Excluded: ${tagEx || "None"}
  - Notes Included: ${noteIn?.name || "None"}
  - Notes Excluded: ${noteEx?.name || "None"}
  - Search Text: ${searchTxt || "None"}
  - Exact Keyword Match: ${exactMatch ? "Yes" : "No"}
  - Exclude Child Subtags: ${excludeSubtags ? "Yes" : "No"}
  - Search In: ${searchInLabel}${skippedLine}
  - Report Date & Time: ${currentDate} ${currentTime}
`;
}
