import {
    buildCriteriaFromGuiPayload,
    formatSearchKeyword,
    hasAnyFilter,
    mergeUniqueValues,
    normalizeTagList,
    parseSearchInputs,
    resolveExcludedTags,
    splitAndTrim
} from "../lib/inputParser.js";

describe("inputParser — Happy Path", () => {
    it("splitAndTrim splits comma-separated values and trims whitespace", () => {
        expect(splitAndTrim(" archived , deleted , vault ")).toEqual([
            "archived",
            "deleted",
            "vault"
        ]);
    });

    it("normalizeTagList accepts comma-separated strings and arrays (type:tags may return either)", () => {
        expect(normalizeTagList("work, q4 ,work")).toEqual(["work", "q4"]);
        expect(normalizeTagList(["work", "q4"])).toEqual(["work", "q4"]);
        expect(normalizeTagList(["work, q4", "urgent"])).toEqual(["work", "q4", "urgent"]);
        expect(normalizeTagList(null)).toEqual([]);
        expect(normalizeTagList(["", "  "])).toEqual([]);
    });

    it("mergeUniqueValues combines dropdown selection and additional comma-separated entries without duplicates", () => {
        expect(mergeUniqueValues("archived", ["taskLists", "archived", "today"])).toEqual([
            "archived",
            "taskLists",
            "today"
        ]);
        expect(mergeUniqueValues("", ["untagged", "taskLists"])).toEqual(["untagged", "taskLists"]);
    });

    it("formatSearchKeyword wraps plain keywords when exactMatch is enabled", () => {
        expect(formatSearchKeyword("apple", false)).toBe("apple");
        expect(formatSearchKeyword("apple", true)).toBe('"apple"');
        expect(formatSearchKeyword("project plan", true)).toBe('"project plan"');
    });

    it("resolveExcludedTags appends tag/ patterns for included tags when excludeSubtags is enabled", () => {
        expect(resolveExcludedTags(["work", "personal"], ["archive"], true)).toEqual([
            "archive",
            "work/",
            "personal/"
        ]);
        expect(resolveExcludedTags(["work"], ["archive"], false)).toEqual(["archive"]);
    });

    it("parseSearchInputs extracts 12-input tuple merging dropdown and additional groups", () => {
        const result = [
            "archived",
            "vault, archived, taskLists",
            "deleted",
            "stale",
            "work, urgent",
            "personal",
            { uuid: "uuid-1", name: "Project A" },
            { uuid: "uuid-2", name: "Archive Note" },
            "quarterly review",
            "tasks",
            true,
            true,
            "new_note"
        ];

        const parsed = parseSearchInputs(result);

        expect(parsed.actionResult).toBe("new_note");
        expect(parsed.taskOrnote).toBe("tasks");
        expect(parsed.searchTxt).toBe("quarterly review");
        expect(parsed.exactMatch).toBe(true);
        expect(parsed.excludeSubtags).toBe(true);
        expect(parsed.groupArrayIn).toEqual(["archived", "vault", "taskLists"]);
        expect(parsed.groupArrayEx).toEqual(["deleted", "stale"]);
        expect(parsed.raw.groupIn).toBe("archived, vault, taskLists");
        expect(parsed.raw.groupEx).toBe("deleted, stale");
        expect(parsed.tagsArrayIn).toEqual(["work", "urgent"]);
        expect(parsed.tagsArrayEx).toEqual(["personal"]);
        expect(parsed.referenceUuidIn).toEqual(["uuid-1"]);
        expect(parsed.referenceUuidEx).toEqual(["uuid-2"]);
        expect(parsed.referenceNameIn).toEqual(["Project A"]);
        expect(parsed.referenceNameEx).toEqual(["Archive Note"]);
    });

    it("hasAnyFilter returns true when at least one filter or search text is present", () => {
        const withGroup = parseSearchInputs([
            "archived",
            "",
            "",
            "",
            "",
            "",
            null,
            null,
            "",
            "",
            false,
            false,
            ""
        ]);
        const withText = parseSearchInputs([
            "",
            "",
            "",
            "",
            "",
            "",
            null,
            null,
            "meeting",
            "",
            false,
            false,
            ""
        ]);
        const withNote = parseSearchInputs([
            "",
            "",
            "",
            "",
            "",
            "",
            { uuid: "u1", name: "N1" },
            null,
            "",
            "",
            false,
            false,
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

    it("formatSearchKeyword preserves already-quoted terms and boolean operator expressions", () => {
        expect(formatSearchKeyword('"apple"', true)).toBe('"apple"');
        expect(formatSearchKeyword('"apple" AND "orange"', true)).toBe('"apple" AND "orange"');
        expect(formatSearchKeyword("alpha OR beta", true)).toBe("alpha OR beta");
        expect(formatSearchKeyword("   ", true)).toBe("");
        expect(formatSearchKeyword(null, true)).toBe("");
    });

    it("resolveExcludedTags avoids duplicate tag/ entries and skips tags already ending in /", () => {
        expect(resolveExcludedTags(["work", "work/"], ["work/"], true)).toEqual(["work/"]);
    });

    it("trims whitespace-only keywords regardless of exactMatch", () => {
        expect(formatSearchKeyword("   ", false)).toBe("");
        expect(formatSearchKeyword("  apple  ", false)).toBe("apple");
    });

    it("keeps tag filters when the prompt returns a tags array", () => {
        const parsed = parseSearchInputs([
            "",
            "",
            "",
            "",
            ["work", "q4"],
            "temp, archive",
            null,
            null,
            "",
            "",
            false,
            false,
            "open"
        ]);
        expect(parsed.tagsArrayIn).toEqual(["work", "q4"]);
        expect(parsed.tagsArrayEx).toEqual(["temp", "archive"]);
    });

    it("flags unrecognized comma-separated group values without dropping them", () => {
        const parsed = parseSearchInputs([
            "archived",
            "bogusGroup, taskLists",
            "",
            "",
            "",
            "",
            null,
            null,
            "",
            "",
            false,
            false,
            ""
        ]);
        expect(parsed.groupArrayIn).toEqual(["archived", "bogusGroup", "taskLists"]);
        expect(parsed.unknownGroups).toEqual(["bogusGroup"]);
    });

    it("parseSearchInputs throws on an unrecognized shape instead of mis-mapping fields (F2)", () => {
        // 4-element garbage is neither the 12-input nor the legacy 8+ shape.
        expect(() => parseSearchInputs(["a", "b", "c"])).toThrow(/Unrecognized prompt result shape/);
    });

    it("parseSearchInputs keeps the action and rejects boolean mis-mapping for legacy 10-element tuples (F2)", () => {
        // 9 legacy inputs + action (no booleans): 10 elements.
        const legacyTen = parseSearchInputs([
            "archived",
            "",
            "work",
            "",
            null,
            null,
            "plan",
            "",
            "open"
        ]);
        expect(legacyTen.groupArrayIn).toEqual(["archived"]);
        expect(legacyTen.exactMatch).toBe(false);
        expect(legacyTen.excludeSubtags).toBe(false);
        expect(legacyTen.actionResult).toBe("open");
    });

    it("parseSearchInputs reads exactMatch/excludeSubtags from booleans in the legacy tail", () => {
        const legacyWithFlags = parseSearchInputs([
            "archived",
            "",
            "work",
            "",
            null,
            null,
            "plan",
            "tasks",
            true,
            true,
            "new_note"
        ]);
        expect(legacyWithFlags.exactMatch).toBe(true);
        expect(legacyWithFlags.excludeSubtags).toBe(true);
        expect(legacyWithFlags.actionResult).toBe("new_note");
    });

    it("parseSearchInputs supports legacy 9-element and 10-input tuples and partial note handles", () => {
        const legacyNine = parseSearchInputs([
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
        expect(legacyNine.actionResult).toBe("open");
        expect(legacyNine.exactMatch).toBe(false);
        expect(legacyNine.excludeSubtags).toBe(false);
        expect(legacyNine.referenceUuidIn).toEqual(["only-uuid"]);
        expect(legacyNine.referenceNameIn).toEqual([]);
        expect(legacyNine.referenceUuidEx).toEqual([]);
        expect(legacyNine.referenceNameEx).toEqual(["only-name"]);

        const legacyTen = parseSearchInputs([
            "archived",
            "",
            "work",
            "",
            null,
            null,
            "plan",
            "",
            true,
            false,
            "new_note"
        ]);
        expect(legacyTen.groupArrayIn).toEqual(["archived"]);
        expect(legacyTen.exactMatch).toBe(true);
        expect(legacyTen.actionResult).toBe("new_note");
    });

    it("hasAnyFilter returns false for null, non-objects, empty filters, or whitespace-only text", () => {
        expect(hasAnyFilter(null)).toBe(false);
        expect(hasAnyFilter(undefined)).toBe(false);
        expect(hasAnyFilter("string")).toBe(false);

        const emptyParsed = parseSearchInputs([
            "",
            "",
            "",
            "",
            "",
            "",
            null,
            null,
            "   ",
            "",
            false,
            false,
            ""
        ]);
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

        const commaOnly = parseSearchInputs([
            "",
            " , ",
            "",
            ",,",
            "",
            "",
            null,
            null,
            "",
            "",
            false,
            false,
            ""
        ]);
        expect(hasAnyFilter(commaOnly)).toBe(false);
    });
});

describe("buildCriteriaFromGuiPayload", () => {
    it("normalizes structured GUI arrays, note objects, and flags into standard parsed criteria", () => {
        const parsed = buildCriteriaFromGuiPayload({
            groupIn: ["archived", "custom-group"],
            groupEx: "deleted",
            tagIn: ["work", "finance/q4"],
            tagEx: ["temp"],
            noteIn: [{ uuid: "u1", name: "Roadmap" }],
            noteEx: [{ uuid: "u2", name: "Archive" }],
            searchTxt: "budget",
            taskOrnote: "tasks",
            exactMatch: true,
            excludeSubtags: true
        });

        expect(parsed.groupArrayIn).toEqual(["archived", "custom-group"]);
        expect(parsed.groupArrayEx).toEqual(["deleted"]);
        expect(parsed.unknownGroups).toEqual(["custom-group"]);
        expect(parsed.tagsArrayIn).toEqual(["work", "finance/q4"]);
        expect(parsed.referenceUuidIn).toEqual(["u1"]);
        expect(parsed.referenceNameIn).toEqual(["Roadmap"]);
        expect(parsed.referenceUuidEx).toEqual(["u2"]);
        expect(parsed.referenceNameEx).toEqual(["Archive"]);
        expect(parsed.exactMatch).toBe(true);
        expect(parsed.excludeSubtags).toBe(true);
        expect(parsed.raw.noteIn).toEqual({ name: "Roadmap" });
    });

    it("throws TypeError when payload is missing or not an object", () => {
        expect(() => buildCriteriaFromGuiPayload(null)).toThrow("GUI payload object is required.");
        expect(() => buildCriteriaFromGuiPayload("bad")).toThrow("GUI payload object is required.");
    });
});
