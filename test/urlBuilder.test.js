import { buildSearchUrl } from "../lib/builders/urlBuilder.js";
import { buildSearchUrl as barrelBuildSearchUrl } from "../lib/builders/index.js";

describe("urlBuilder — Happy Path", () => {
    it("re-exports buildSearchUrl from builders barrel", () => {
        expect(barrelBuildSearchUrl).toBe(buildSearchUrl);
    });

    it("builds a full Notes URL with encoded groups, tags, references, and query", () => {
        const url = buildSearchUrl({
            taskOrnote: "",
            searchTxt: "budget plan",
            groupArrayIn: ["archived"],
            groupArrayEx: ["deleted"],
            tagsArrayIn: ["work", "finance/q4"],
            tagsArrayEx: ["draft"],
            referenceUuidIn: ["uuid-1"],
            referenceUuidEx: ["uuid-2"]
        });

        expect(url).toBe(
            "https://www.amplenote.com/notes?group=archived%2C%5Edeleted&tag=work%2Cfinance%2Fq4%2C%5Edraft&references=uuid-1%2C%5Euuid-2&query=budget%20plan"
        );
    });

    it("targets /notes/tasks? and /notes/calendar? for tasks and calendar search modes", () => {
        const tasksUrl = buildSearchUrl({
            taskOrnote: "tasks",
            tagsArrayIn: ["urgent"]
        });
        const calendarUrl = buildSearchUrl({
            taskOrnote: "calendar",
            referenceUuidIn: ["note-abc"]
        });

        expect(tasksUrl).toBe("https://www.amplenote.com/notes/tasks?tag=urgent");
        expect(calendarUrl).toBe("https://www.amplenote.com/notes/calendar?references=note-abc");
    });
});

describe("urlBuilder — Edge Cases", () => {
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
    });
});
