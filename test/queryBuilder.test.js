import { buildSearchQuery } from "../lib/builders/queryBuilder.js";
import { buildSearchQuery as barrelBuildSearchQuery } from "../lib/builders/index.js";

describe("queryBuilder — Happy Path", () => {
    it("re-exports buildSearchQuery from builders barrel", () => {
        expect(barrelBuildSearchQuery).toBe(buildSearchQuery);
    });

    it("builds Amplenote search query combining groups, tags, notes, and keyword", () => {
        const query = buildSearchQuery({
            groupArrayIn: ["archived"],
            groupArrayEx: ["deleted"],
            tagsArrayIn: ["work", "q4"],
            tagsArrayEx: ["temp"],
            referenceNameIn: ["Roadmap"],
            referenceNameEx: ["Scratchpad"],
            searchTxt: "milestone"
        });

        expect(query).toBe(
            'group:archived,^deleted in:work,q4,^temp "Roadmap" ^"Scratchpad" milestone'
        );
    });

    it("applies exactMatch quotes and excludeSubtags (^tag/) modifiers", () => {
        const query = buildSearchQuery({
            tagsArrayIn: ["work"],
            tagsArrayEx: [],
            searchTxt: "apple",
            exactMatch: true,
            excludeSubtags: true
        });

        expect(query).toBe('in:work,^work/ "apple"');
    });
});

describe("queryBuilder — Edge Cases", () => {
    it("returns empty string when all filter clauses and searchTxt are empty", () => {
        expect(buildSearchQuery({})).toBe("");
        expect(buildSearchQuery({ searchTxt: "" })).toBe("");
    });

    it("handles exclude-only groups and tags", () => {
        expect(buildSearchQuery({ groupArrayEx: ["deleted"], tagsArrayEx: ["archive"] })).toBe(
            "group:^deleted in:^archive"
        );
    });

    it("preserves boolean operators when exactMatch is enabled and ignores non-string searchTxt", () => {
        expect(
            buildSearchQuery({
                searchTxt: '"apple" AND "orange"',
                exactMatch: true
            })
        ).toBe('"apple" AND "orange"');
        expect(buildSearchQuery({ tagsArrayIn: ["work"], searchTxt: 123 })).toBe("in:work");
    });
});

describe("queryBuilder — Error Handling", () => {
    it("throws TypeError when parsed input is missing or not an object", () => {
        expect(() => buildSearchQuery(null)).toThrow("Parsed search criteria object is required.");
        expect(() => buildSearchQuery(undefined)).toThrow(
            "Parsed search criteria object is required."
        );
    });
});

describe("queryBuilder — Regression", () => {
    it("does not emit leading or double spaces around note references", () => {
        expect(buildSearchQuery({ referenceNameIn: ["Daily Note"] })).toBe('"Daily Note"');
        expect(
            buildSearchQuery({
                groupArrayIn: ["archived"],
                referenceNameIn: ["Daily Note"]
            })
        ).toBe('group:archived "Daily Note"');
    });

    it("quotes multi-word and multiple note names and escapes embedded quotes", () => {
        expect(
            buildSearchQuery({
                referenceNameIn: ["Project A", 'Note "B"'],
                referenceNameEx: ["Archive Note"]
            })
        ).toBe('"Project A" "Note \\"B\\"" ^"Archive Note"');
    });
});
