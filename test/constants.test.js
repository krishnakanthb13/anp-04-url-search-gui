import {
    BASE_URLS,
    EMBED_CONFIG,
    GROUP_OPTIONS,
    GROUP_VALUES,
    MESSAGES,
    MODE_LABELS,
    MODE_SUPPORTED_PARAMS,
    PROMPT_ACTIONS,
    PROMPT_TITLE,
    REPORT_NOTE_CONFIG,
    SEARCH_IN_OPTIONS,
    buildPromptInputs
} from "../lib/constants.js";

describe("constants — Happy Path", () => {
    it("exports prompt title, actions, 19 group options (None + 18 groups), and 4 search modes", () => {
        expect(typeof PROMPT_TITLE).toBe("string");
        expect(PROMPT_TITLE.length).toBeGreaterThan(0);
        expect(PROMPT_TITLE).toContain("Hint: Group Details:");
        expect(PROMPT_ACTIONS.map(action => action.value)).toEqual(["new_note", "open"]);
        expect(GROUP_OPTIONS[0]).toEqual({ label: "None", value: "" });
        expect(GROUP_OPTIONS).toHaveLength(19);
        expect(GROUP_OPTIONS.map(opt => opt.value)).toEqual(
            expect.arrayContaining([
                "archived",
                "deleted",
                "vault",
                "plugin",
                "untagged",
                "person",
                "created",
                "public",
                "shared",
                "shareReceived",
                "notCreated",
                "shareSent",
                "today",
                "thisWeek",
                "taskLists",
                "saving",
                "stale",
                "indexing"
            ])
        );
        expect(SEARCH_IN_OPTIONS.map(opt => opt.value)).toEqual(["", "jots", "tasks", "calendar"]);
    });

    it("exports Amplenote HTTPS base URLs, mode support maps, report config, and messages", () => {
        expect(BASE_URLS).toEqual({
            jots: "https://www.amplenote.com/notes/jots?",
            tasks: "https://www.amplenote.com/notes/tasks?",
            calendar: "https://www.amplenote.com/notes/calendar?",
            notes: "https://www.amplenote.com/notes?"
        });
        expect(MODE_LABELS).toEqual({
            "": "Notes",
            jots: "Jots",
            tasks: "Tasks",
            calendar: "Calendar"
        });
        expect(Array.from(MODE_SUPPORTED_PARAMS.calendar)).toEqual(["references"]);
        expect(Array.from(MODE_SUPPORTED_PARAMS.jots)).toEqual(["tag", "query"]);
        expect(REPORT_NOTE_CONFIG).toEqual({
            title: "URL-Search Report",
            tags: ["-reports/-url-search-reports"]
        });
        expect(GROUP_VALUES.has("archived")).toBe(true);
        expect(GROUP_VALUES.has("taskLists")).toBe(true);
        expect(GROUP_VALUES.has("")).toBe(false);
        expect(GROUP_VALUES.has("not-a-group")).toBe(false);
        expect(GROUP_OPTIONS.slice(1).every(opt => typeof opt.category === "string" && opt.category)).toBe(
            true
        );
        expect(EMBED_CONFIG).toEqual({
            id: "url-search-gui",
            aspectRatio: 1,
            pluginUrlPrefix: "https://www.amplenote.com/notes/plugins/",
            allowedUrlPrefix: "https://www.amplenote.com/notes",
            allowedUrlHost: "www.amplenote.com",
            allowedUrlPathPrefix: "/notes",
            confirmTimeoutMs: 4000
        });
        expect(MESSAGES.CANCELLED).toBeTruthy();
        expect(MESSAGES.MISSING_FILTER).toBeTruthy();
        expect(MESSAGES.NO_MODE_MATCH).toBeTruthy();
        expect(MESSAGES.COMPLETED).toBeTruthy();
    });

    it("builds 12 prompt input descriptors with group dropdowns, extra group inputs, and checkboxes", () => {
        const handlesIn = [{ uuid: "n1", name: "Note 1" }];
        const handlesEx = [{ uuid: "n2", name: "Note 2" }];
        const inputs = buildPromptInputs(handlesIn, handlesEx);

        expect(inputs).toHaveLength(12);
        expect(inputs[0].type).toBe("select");
        expect(inputs[0].options).toBe(GROUP_OPTIONS);
        expect(inputs[1].type).toBe("string");
        expect(inputs[2].type).toBe("select");
        expect(inputs[2].options).toBe(GROUP_OPTIONS);
        expect(inputs[3].type).toBe("string");
        expect(inputs[6].type).toBe("note");
        expect(inputs[6].options).toBe(handlesIn);
        expect(inputs[7].type).toBe("note");
        expect(inputs[7].options).toBe(handlesEx);
        expect(inputs[9].options).toBe(SEARCH_IN_OPTIONS);
        expect(inputs[10].type).toBe("checkbox");
        expect(inputs[11].type).toBe("checkbox");
    });
});

describe("buildPromptInputs — Edge Cases", () => {
    it("defaults exclude note handles to include note handles when omitted", () => {
        const handles = [{ uuid: "n1", name: "Shared Note" }];
        const inputs = buildPromptInputs(handles);

        expect(inputs[6].options).toBe(handles);
        expect(inputs[7].options).toBe(handles);
    });

    it("accepts empty arrays for note handle options", () => {
        const inputs = buildPromptInputs([]);
        expect(inputs[6].options).toEqual([]);
        expect(inputs[7].options).toEqual([]);
    });
});
