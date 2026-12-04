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
 * Escapes parentheses in a URL so it cannot prematurely close a Markdown link.
 * `encodeURIComponent` intentionally leaves `(` and `)` unescaped.
 * @param {string|null|undefined} url - URL to escape.
 * @returns {string} Markdown-safe URL, or empty string when absent.
 */
function formatMarkdownUrl(url) {
    if (url == null) return "";
    return String(url).replace(/\(/g, "%28").replace(/\)/g, "%29");
}

/**
 * Converts a report field (string or array) into a display string.
 * @param {string|string[]|null|undefined} value - Field value.
 * @param {string} [fallback="None"] - Value used when empty/absent.
 * @returns {string} Display string.
 */
function toDisplayValue(value, fallback = "None") {
    if (value == null) return fallback;
    if (Array.isArray(value)) {
        const joined = value.join(", ").trim();
        return joined || fallback;
    }
    const text = String(value).trim();
    return text || fallback;
}

/**
 * Sanitizes a free-text value for safe single-line Markdown interpolation.
 * Collapses newlines, neutralizes backticks and angle brackets (so a field can
 * never inject raw HTML into the saved/shared report), and escapes table pipes.
 * @param {string|string[]|null|undefined} value - Field value.
 * @param {string} [fallback="None"] - Value used when empty/absent.
 * @returns {string} Safe single-line display string.
 */
function sanitizeInline(value, fallback = "None") {
    const display = toDisplayValue(value, "");
    if (!display) return fallback;
    return (
        display
            .replace(/[\r\n]+/g, " ")
            .replace(/`/g, "'")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/\|/g, "\\|")
            .trim() || fallback
    );
}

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
    const markdownUrl = formatMarkdownUrl(baseUrl);
    const urlFin = markdownUrl ? `[${markdownUrl}](${markdownUrl})` : "None";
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
    const unknownGroups = Array.isArray(parsed?.unknownGroups) ? parsed.unknownGroups : [];
    const unknownLine =
        unknownGroups.length > 0
            ? `\n  - Unrecognized Groups (may not match): ${unknownGroups
                  .map(group => sanitizeInline(group))
                  .join(", ")}`
            : "";

    return `
- Results:
  - Search Option: ${formattedSearch} (In-app search query for ${searchInLabel} Search)
  - URL Option: ${urlFin}
- Input Selections:
  - Groups Included: ${sanitizeInline(groupIn)}
  - Groups Excluded: ${sanitizeInline(groupEx)}
  - Tags Included: ${sanitizeInline(tagIn)}
  - Tags Excluded: ${sanitizeInline(tagEx)}
  - Notes Included: ${sanitizeInline(noteIn?.name)}
  - Notes Excluded: ${sanitizeInline(noteEx?.name)}
  - Search Text: ${sanitizeInline(searchTxt)}
  - Exact Keyword Match: ${exactMatch ? "Yes" : "No"}
  - Exclude Child Subtags: ${excludeSubtags ? "Yes" : "No"}
  - Search In: ${searchInLabel}${skippedLine}${unknownLine}
  - Report Date & Time: ${currentDate} ${currentTime}
`;
}
