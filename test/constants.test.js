import {
    BASE_URLS,
    MESSAGES,
    PROMPT_ACTIONS,
    PROMPT_TITLE,
    REPORT_NOTE_CONFIG,
    SEARCH_IN_OPTIONS,
    buildPromptInputs
} from "../lib/constants.js";

describe("constants — Happy Path", () => {
    it("exports non-empty prompt title, actions, and search-in options", () => {
        expect(typeof PROMPT_TITLE).toBe("string");
        expect(PROMPT_TITLE.length).toBeGreaterThan(0);
        expect(PROMPT_ACTIONS.map(action => action.value)).toEqual(["new_note", "open"]);
        expect(SEARCH_IN_OPTIONS.map(opt => opt.value)).toEqual(["", "tasks", "calendar"]);
    });

    it("exports Amplenote HTTPS base URLs, report config, and alert messages", () => {
        expect(BASE_URLS).toEqual({
            tasks: "https://www.amplenote.com/notes/tasks?",
            calendar: "https://www.amplenote.com/notes/calendar?",
            notes: "https://www.amplenote.com/notes?"
        });
        expect(REPORT_NOTE_CONFIG).toEqual({
            title: "URL-Search Report",
            tags: ["url-search-reports"]
        });
        expect(MESSAGES.CANCELLED).toBeTruthy();
        expect(MESSAGES.MISSING_FILTER).toBeTruthy();
        expect(MESSAGES.COMPLETED).toBeTruthy();
    });

    it("builds 8 prompt input descriptors with provided include and exclude note handles", () => {
        const handlesIn = [{ uuid: "n1", name: "Note 1" }];
        const handlesEx = [{ uuid: "n2", name: "Note 2" }];
        const inputs = buildPromptInputs(handlesIn, handlesEx);

        expect(inputs).toHaveLength(8);
        expect(inputs[4].type).toBe("note");
        expect(inputs[4].options).toBe(handlesIn);
        expect(inputs[5].type).toBe("note");
        expect(inputs[5].options).toBe(handlesEx);
        expect(inputs[7].options).toBe(SEARCH_IN_OPTIONS);
    });
});

describe("buildPromptInputs — Edge Cases", () => {
    it("defaults exclude note handles to include note handles when omitted", () => {
        const handles = [{ uuid: "n1", name: "Shared Note" }];
        const inputs = buildPromptInputs(handles);

        expect(inputs[4].options).toBe(handles);
        expect(inputs[5].options).toBe(handles);
    });

    it("accepts empty arrays for note handle options", () => {
        const inputs = buildPromptInputs([]);
        expect(inputs[4].options).toEqual([]);
        expect(inputs[5].options).toEqual([]);
    });
});
