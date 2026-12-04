import { jest } from "@jest/globals";
import {
    executeSearchAction,
    fetchNoteHandles,
    promptSearchCriteria,
    showAlert
} from "../lib/amplenoteApi.js";
import { PROMPT_ACTIONS, PROMPT_TITLE, REPORT_NOTE_CONFIG } from "../lib/constants.js";
import { createMockApp as baseCreateMockApp } from "./helpers/createMockApp.js";

const createMockApp = (overrides = {}) =>
    baseCreateMockApp({
        filterNotes: jest.fn().mockResolvedValue([{ uuid: "u1", name: "Note 1" }]),
        ...overrides
    });

describe("amplenoteApi — Happy Path", () => {
    it("fetchNoteHandles queries app.filterNotes once sorted by opened and returns a matching tuple", async () => {
        const handles = [{ uuid: "u1", name: "Alpha" }];
        const app = createMockApp({ filterNotes: jest.fn().mockResolvedValue(handles) });

        const [inHandles, exHandles] = await fetchNoteHandles(app);

        expect(app.filterNotes).toHaveBeenCalledTimes(1);
        expect(app.filterNotes).toHaveBeenCalledWith(undefined, "opened");
        expect(inHandles).toEqual(handles);
        expect(exHandles).toEqual(handles);
        expect(inHandles).not.toBe(exHandles);
        expect(inHandles).not.toBe(handles);
    });

    it("promptSearchCriteria calls app.prompt with PROMPT_TITLE, actions, and inputs", async () => {
        const expected = ["archived", "", "", "", null, null, "test", "", false, false, "open"];
        const handles = [{ uuid: "u1", name: "Alpha" }];
        const app = createMockApp({ prompt: jest.fn().mockResolvedValue(expected) });

        const result = await promptSearchCriteria(app, handles, handles);

        expect(result).toEqual(expected);
        expect(app.prompt).toHaveBeenCalledWith(
            PROMPT_TITLE,
            expect.objectContaining({
                actions: PROMPT_ACTIONS,
                inputs: expect.any(Array)
            })
        );
    });

    it("showAlert forwards message string to app.alert", async () => {
        const app = createMockApp();
        await showAlert(app, "Hello");
        expect(app.alert).toHaveBeenCalledWith("Hello");
    });

    it("executeSearchAction creates a report note and inserts content for new_note", async () => {
        const app = createMockApp();
        await executeSearchAction(app, "new_note", "https://www.amplenote.com/notes?", "REPORT");

        expect(app.createNote).toHaveBeenCalledWith(
            REPORT_NOTE_CONFIG.title,
            REPORT_NOTE_CONFIG.tags
        );
        expect(app.insertNoteContent).toHaveBeenCalledWith(
            { uuid: "new-note-uuid" },
            "REPORT",
            { atEnd: true }
        );
        expect(app.insertContent).not.toHaveBeenCalled();
    });

    it("executeSearchAction falls back to insertContent when insertNoteContent is unavailable", async () => {
        const app = createMockApp({ insertNoteContent: undefined });
        await executeSearchAction(app, "new_note", "https://www.amplenote.com/notes?", "REPORT");

        expect(app.insertContent).toHaveBeenCalledWith({ uuid: "new-note-uuid" }, "REPORT");
    });

    it("executeSearchAction navigates to URL for open action", async () => {
        const app = createMockApp();
        const url = "https://www.amplenote.com/notes?query=hello";

        await executeSearchAction(app, "open", url, "REPORT");

        expect(app.navigate).toHaveBeenCalledWith(url);
    });

    it("executeSearchAction replaces selection for default action", async () => {
        const app = createMockApp();

        await executeSearchAction(app, undefined, "https://www.amplenote.com/notes?", "REPORT");

        expect(app.context.replaceSelection).toHaveBeenCalledWith("REPORT");
    });
});

describe("amplenoteApi — Edge Cases", () => {
    it("fetchNoteHandles normalizes non-array filterNotes output to empty arrays", async () => {
        const app = createMockApp({ filterNotes: jest.fn().mockResolvedValue(null) });
        const result = await fetchNoteHandles(app);
        expect(result).toEqual([[], []]);
    });

    it("promptSearchCriteria defaults exclude handles and converts null lists to []", async () => {
        const app = createMockApp();
        await promptSearchCriteria(app, null);
        const [, options] = app.prompt.mock.calls[0];
        expect(options.inputs[6].options).toEqual([]);
        expect(options.inputs[7].options).toEqual([]);
    });

    it("showAlert coerces null/undefined message to empty string", async () => {
        const app = createMockApp();
        await showAlert(app, null);
        await showAlert(app, undefined);
        expect(app.alert).toHaveBeenNthCalledWith(1, "");
        expect(app.alert).toHaveBeenNthCalledWith(2, "");
    });
});

describe("amplenoteApi — Error Handling", () => {
    let errorSpy;

    beforeEach(() => {
        errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    });

    afterEach(() => {
        errorSpy.mockRestore();
    });

    it("throws TypeError when app interface is missing", async () => {
        await expect(fetchNoteHandles(null)).rejects.toThrow("Amplenote app interface is required.");
        await expect(promptSearchCriteria(undefined, [])).rejects.toThrow(
            "Amplenote app interface is required."
        );
        await expect(showAlert(null, "msg")).rejects.toThrow(
            "Amplenote app interface is required."
        );
        await expect(executeSearchAction(null, "open", "url", "txt")).rejects.toThrow(
            "Amplenote app interface is required."
        );
    });

    it("degrades gracefully on filterNotes failure and wraps prompt failures with a cause", async () => {
        const filterError = new Error("DB error");
        const app = createMockApp({
            filterNotes: jest.fn().mockRejectedValue(filterError),
            prompt: jest.fn().mockRejectedValue(new Error("Dialog closed"))
        });

        await expect(fetchNoteHandles(app)).resolves.toEqual([[], []]);
        expect(errorSpy).toHaveBeenCalledTimes(1);

        const promptError = await promptSearchCriteria(app, []).catch(error => error);
        expect(promptError.message).toBe("Failed to prompt search criteria: Dialog closed");
        expect(promptError.cause).toBeInstanceOf(Error);
    });

    it("logs alert errors without throwing", async () => {
        const app = createMockApp({
            alert: jest.fn().mockRejectedValue(new Error("Alert blocked"))
        });
        await expect(showAlert(app, "hi")).resolves.toBeUndefined();
        expect(errorSpy).toHaveBeenCalledTimes(1);
    });

    it("throws contextual errors when noteUUID, baseUrl, navigate return value, or replaceSelection fails", async () => {
        const noNoteApp = createMockApp({ createNote: jest.fn().mockResolvedValue("") });
        await expect(executeSearchAction(noNoteApp, "new_note", "url", "txt")).rejects.toThrow(
            "missing note UUID"
        );

        const app = createMockApp();
        await expect(executeSearchAction(app, "open", "", "txt")).rejects.toThrow(
            "generated search URL is empty"
        );

        const rejectedNavApp = createMockApp({ navigate: jest.fn().mockResolvedValue(false) });
        await expect(
            executeSearchAction(rejectedNavApp, "open", "https://www.amplenote.com/notes?", "txt")
        ).rejects.toThrow("Navigation rejected");

        const noContextApp = createMockApp({ context: { replaceSelection: null } });
        await expect(executeSearchAction(noContextApp, undefined, "url", "txt")).rejects.toThrow(
            "replaceSelection is unavailable"
        );
    });

    it("throws when replaceSelection reports false so the user is not told it succeeded", async () => {
        const app = createMockApp({
            context: { replaceSelection: jest.fn().mockResolvedValue(false) }
        });
        await expect(executeSearchAction(app, undefined, "url", "txt")).rejects.toThrow(
            "the editor selection may have been lost"
        );
    });
});
