import {
    buildSearchUrl,
    getUnsupportedFiltersForMode,
    hasSupportedFiltersForMode
} from "../lib/builders/urlBuilder.js";
import {
    buildSearchUrl as barrelBuildSearchUrl,
    getUnsupportedFiltersForMode as barrelGetUnsupported,
    hasSupportedFiltersForMode as barrelHasSupportedFilters
} from "../lib/builders/index.js";

describe("urlBuilder — Happy Path", () => {
    it("re-exports buildSearchUrl, getUnsupportedFiltersForMode, and hasSupportedFiltersForMode", () => {
        expect(barrelBuildSearchUrl).toBe(buildSearchUrl);
        expect(barrelGetUnsupported).toBe(getUnsupportedFiltersForMode);
        expect(barrelHasSupportedFilters).toBe(hasSupportedFiltersForMode);
    });

    it("builds a full Notes URL with encoded groups, tags, and query", () => {
        const url = buildSearchUrl({
            taskOrnote: "",
            searchTxt: "budget plan",
            groupArrayIn: ["archived"],
            groupArrayEx: ["deleted"],
            tagsArrayIn: ["work", "finance/q4"],
            tagsArrayEx: ["draft"]
        });

        expect(url).toBe(
            "https://www.amplenote.com/notes?group=archived%2C%5Edeleted&tag=work%2Cfinance%2Fq4%2C%5Edraft&query=budget%20plan"
        );
    });

    it("targets /notes/jots?, /notes/tasks?, and /notes/calendar? for their respective modes", () => {
        const jotsUrl = buildSearchUrl({
            taskOrnote: "jots",
            tagsArrayIn: ["daily"],
            searchTxt: "standup"
        });
        const tasksUrl = buildSearchUrl({
            taskOrnote: "tasks",
            tagsArrayIn: ["urgent"],
            referenceUuidIn: ["task-note-1"]
        });
        const calendarUrl = buildSearchUrl({
            taskOrnote: "calendar",
            referenceUuidIn: ["note-abc"],
            referenceUuidEx: ["note-xyz"]
        });

        expect(jotsUrl).toBe("https://www.amplenote.com/notes/jots?tag=daily&query=standup");
        expect(tasksUrl).toBe(
            "https://www.amplenote.com/notes/tasks?tag=urgent&references=task-note-1"
        );
        expect(calendarUrl).toBe("https://www.amplenote.com/notes/calendar?references=note-abc");
        expect(
            getUnsupportedFiltersForMode({
                taskOrnote: "calendar",
                referenceUuidIn: ["note-abc"],
                referenceUuidEx: ["note-xyz"]
            })
        ).toContain("Extra Note References");
    });

    it("reports whether any selected filter is representable in the URL for a mode", () => {
        expect(hasSupportedFiltersForMode({ taskOrnote: "", searchTxt: "hi" })).toBe(true);
        expect(
            hasSupportedFiltersForMode({ taskOrnote: "calendar", groupArrayIn: ["archived"] })
        ).toBe(false);
        expect(
            hasSupportedFiltersForMode({ taskOrnote: "calendar", referenceUuidIn: ["note-1"] })
        ).toBe(true);
        expect(
            hasSupportedFiltersForMode({ taskOrnote: "calendar", referenceUuidEx: ["note-1"] })
        ).toBe(false);
    });

    it("applies exactMatch and excludeSubtags when building URLs", () => {
        const url = buildSearchUrl({
            taskOrnote: "",
            tagsArrayIn: ["work"],
            tagsArrayEx: [],
            searchTxt: "apple",
            exactMatch: true,
            excludeSubtags: true
        });

        expect(url).toBe("https://www.amplenote.com/notes?tag=work%2C%5Ework%2F&query=%22apple%22");
    });
});

describe("urlBuilder — Edge Cases", () => {
    it("scopes URL parameters strictly to what each mode supports and reports skipped filters", () => {
        const calendarCriteria = {
            taskOrnote: "calendar",
            groupArrayIn: ["archived"],
            tagsArrayIn: ["work"],
            referenceUuidIn: ["note-1"],
            searchTxt: "meeting"
        };

        expect(buildSearchUrl(calendarCriteria)).toBe(
            "https://www.amplenote.com/notes/calendar?references=note-1"
        );
        expect(getUnsupportedFiltersForMode(calendarCriteria)).toEqual([
            "Groups",
            "Tags",
            "Keyword"
        ]);
    });

    it("flags Extra Note References even when only reference names are provided", () => {
        expect(
            getUnsupportedFiltersForMode({
                taskOrnote: "calendar",
                referenceNameEx: ["Excluded Note"]
            })
        ).toContain("Extra Note References");
        expect(
            getUnsupportedFiltersForMode({
                taskOrnote: "tasks",
                referenceNameIn: ["Note A", "Note B"]
            })
        ).toContain("Extra Note References");
    });

    it("falls back to Notes base URL for unknown values or Object.prototype property names", () => {
        expect(buildSearchUrl({ taskOrnote: "unknown", searchTxt: "hi" })).toBe(
            "https://www.amplenote.com/notes?query=hi"
        );
        expect(buildSearchUrl({ taskOrnote: "toString", searchTxt: "hi" })).toBe(
            "https://www.amplenote.com/notes?query=hi"
        );
    });

    it("omits empty parameter lists and ignores non-string searchTxt", () => {
        expect(buildSearchUrl({ taskOrnote: "", searchTxt: null })).toBe(
            "https://www.amplenote.com/notes?"
        );
        expect(buildSearchUrl({ taskOrnote: "", searchTxt: 42 })).toBe(
            "https://www.amplenote.com/notes?"
        );
    });

    it("encodes special query characters (&, ?, =) inside searchTxt", () => {
        expect(buildSearchUrl({ taskOrnote: "", searchTxt: "a&b=c?" })).toBe(
            "https://www.amplenote.com/notes?query=a%26b%3Dc%3F"
        );
    });
});

describe("urlBuilder — Error Handling", () => {
    it("throws TypeError when parsed object is null, undefined, or non-object", () => {
        expect(() => buildSearchUrl(null)).toThrow("Parsed search criteria object is required.");
        expect(() => buildSearchUrl(undefined)).toThrow(
            "Parsed search criteria object is required."
        );
        expect(() => buildSearchUrl("invalid")).toThrow(
            "Parsed search criteria object is required."
        );
        expect(() => getUnsupportedFiltersForMode(null)).toThrow(
            "Parsed search criteria object is required."
        );
    });
});
