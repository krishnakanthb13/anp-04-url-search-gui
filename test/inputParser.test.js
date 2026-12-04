import { hasAnyFilter, parseSearchInputs, splitAndTrim } from "../lib/inputParser.js";

describe("inputParser — Happy Path", () => {
    it("splitAndTrim splits comma-separated values and trims whitespace", () => {
        expect(splitAndTrim(" archived , deleted , vault ")).toEqual([
            "archived",
            "deleted",
            "vault"
        ]);
    });

    it("parseSearchInputs extracts raw values, action, and normalized filter arrays", () => {
        const result = [
            "archived, vault",
            "deleted",
            "work, urgent",
            "personal",
            { uuid: "uuid-1", name: "Project A" },
            { uuid: "uuid-2", name: "Archive Note" },
            "quarterly review",
            "tasks",
            "new_note"
        ];

        const parsed = parseSearchInputs(result);

        expect(parsed.actionResult).toBe("new_note");
        expect(parsed.taskOrnote).toBe("tasks");
        expect(parsed.searchTxt).toBe("quarterly review");
        expect(parsed.groupArrayIn).toEqual(["archived", "vault"]);
        expect(parsed.groupArrayEx).toEqual(["deleted"]);
        expect(parsed.tagsArrayIn).toEqual(["work", "urgent"]);
        expect(parsed.tagsArrayEx).toEqual(["personal"]);
        expect(parsed.referenceUuidIn).toEqual(["uuid-1"]);
        expect(parsed.referenceUuidEx).toEqual(["uuid-2"]);
        expect(parsed.referenceNameIn).toEqual(["Project A"]);
        expect(parsed.referenceNameEx).toEqual(["Archive Note"]);
    });

    it("hasAnyFilter returns true when at least one filter or search text is present", () => {
        const withGroup = parseSearchInputs(["archived", "", "", "", null, null, "", "", ""]);
        const withText = parseSearchInputs(["", "", "", "", null, null, "meeting", "", ""]);
        const withNote = parseSearchInputs([
            "",
            "",
            "",
            "",
            { uuid: "u1", name: "N1" },
            null,
            "",
            "",
            ""
        ]);

        expect(hasAnyFilter(withGroup)).toBe(true);
        expect(hasAnyFilter(withText)).toBe(true);
        expect(hasAnyFilter(withNote)).toBe(true);
    });
});

describe("inputParser — Edge Cases", () => {
    it("splitAndTrim returns [] for non-strings, null, undefined, or empty values", () => {
        expect(splitAndTrim(null)).toEqual([]);
        expect(splitAndTrim(undefined)).toEqual([]);
        expect(splitAndTrim("")).toEqual([]);
        expect(splitAndTrim(123)).toEqual([]);
        expect(splitAndTrim("   ")).toEqual([]);
    });

    it("parseSearchInputs handles partial note handles safely via optional chaining", () => {
        const parsed = parseSearchInputs([
            "",
            "",
            "",
            "",
            { uuid: "only-uuid" },
            { name: "only-name" },
            "",
            "",
            "open"
        ]);

        expect(parsed.referenceUuidIn).toEqual(["only-uuid"]);
        expect(parsed.referenceNameIn).toEqual([]);
        expect(parsed.referenceUuidEx).toEqual([]);
        expect(parsed.referenceNameEx).toEqual(["only-name"]);
    });

    it("hasAnyFilter returns false for null, non-objects, empty filters, or whitespace-only text", () => {
        expect(hasAnyFilter(null)).toBe(false);
        expect(hasAnyFilter(undefined)).toBe(false);
        expect(hasAnyFilter("string")).toBe(false);

        const emptyParsed = parseSearchInputs(["", "", "", "", null, null, "   ", "", ""]);
        expect(hasAnyFilter(emptyParsed)).toBe(false);
    });
});

describe("inputParser — Error Handling", () => {
    it("parseSearchInputs throws TypeError when result is not an array", () => {
        expect(() => parseSearchInputs(null)).toThrow("Prompt result must be an array.");
        expect(() => parseSearchInputs({})).toThrow("Prompt result must be an array.");
    });
});

describe("inputParser — Regression", () => {
    it("strips empty comma-separated tokens so trailing/blank commas do not count as filters", () => {
        expect(splitAndTrim("work, , urgent,")).toEqual(["work", "urgent"]);
        expect(splitAndTrim(" , , ")).toEqual([]);

        const commaOnly = parseSearchInputs([" , ", "", ",,", "", null, null, "", "", ""]);
        expect(hasAnyFilter(commaOnly)).toBe(false);
    });
});
