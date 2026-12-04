import { jest } from "@jest/globals";
import plugin from "../url-search-gui.js";
import { MESSAGES, REPORT_NOTE_CONFIG } from "../lib/constants.js";
import { createMockApp as baseCreateMockApp } from "./helpers/createMockApp.js";

const createMockApp = (overrides = {}) =>
    baseCreateMockApp({
        filterNotes: jest.fn().mockResolvedValue([{ uuid: "note-1", name: "Daily" }]),
        prompt: jest
            .fn()
            .mockResolvedValue([
                "archived",
                "",
                "",
                "",
                "work",
                "",
                null,
                null,
                "plan",
                "",
                false,
                false,
                ""
            ]),
        createNote: jest.fn().mockResolvedValue("report-uuid"),
        ...overrides
    });

describe("URL-Search GUI Entry — Happy Path", () => {
    it("exports insertText.Hack handler", () => {
        expect(plugin).toBeDefined();
        expect(typeof plugin.insertText?.Hack).toBe("function");
    });

    it("inserts report summary with dropdown + additional groups, exactMatch, and excludeSubtags", async () => {
        const app = createMockApp({
            prompt: jest
                .fn()
                .mockResolvedValue([
                    "archived",
                    "taskLists",
                    "",
                    "",
                    "work",
                    "",
                    null,
                    null,
                    "plan",
                    "",
                    true,
                    true,
                    ""
                ])
        });

        await plugin.insertText.Hack(app);

        expect(app.filterNotes).toHaveBeenCalledTimes(1);
        expect(app.context.replaceSelection).toHaveBeenCalledTimes(1);
        const [summary] = app.context.replaceSelection.mock.calls[0];
        expect(summary).toContain(
            '- Search Option: `group:archived,taskLists in:work,^work/ "plan"`'
        );
        expect(summary).toContain(
            "https://www.amplenote.com/notes?group=archived%2CtaskLists&tag=work%2C%5Ework%2F&query=%22plan%22"
        );
        expect(app.alert).toHaveBeenCalledWith(MESSAGES.COMPLETED);
    });

    it("saves report to a new note when action is new_note", async () => {
        const app = createMockApp({
            prompt: jest
                .fn()
                .mockResolvedValue([
                    "",
                    "",
                    "",
                    "",
                    "work",
                    "",
                    null,
                    null,
                    "",
                    "tasks",
                    false,
                    false,
                    "new_note"
                ])
        });

        await plugin.insertText.Hack(app);

        expect(app.createNote).toHaveBeenCalledWith(
            REPORT_NOTE_CONFIG.title,
            REPORT_NOTE_CONFIG.tags
        );
        expect(app.insertNoteContent).toHaveBeenCalledWith(
            { uuid: "report-uuid" },
            expect.stringContaining("https://www.amplenote.com/notes/tasks?tag=work"),
            { atEnd: true }
        );
        expect(app.alert).toHaveBeenCalledWith(MESSAGES.COMPLETED);
    });

    it("navigates directly to Jots or Calendar URLs when action is open", async () => {
        const jotsApp = createMockApp({
            prompt: jest
                .fn()
                .mockResolvedValue([
                    "",
                    "",
                    "",
                    "",
                    "daily",
                    "",
                    null,
                    null,
                    "",
                    "jots",
                    false,
                    false,
                    "open"
                ])
        });
        await plugin.insertText.Hack(jotsApp);
        expect(jotsApp.navigate).toHaveBeenCalledWith(
            "https://www.amplenote.com/notes/jots?tag=daily"
        );

        const calApp = createMockApp({
            prompt: jest
                .fn()
                .mockResolvedValue([
                    "",
                    "",
                    "",
                    "",
                    "",
                    "",
                    { uuid: "u1", name: "CalNote" },
                    null,
                    "",
                    "calendar",
                    false,
                    false,
                    "open"
                ])
        });
        await plugin.insertText.Hack(calApp);
        expect(calApp.navigate).toHaveBeenCalledWith(
            "https://www.amplenote.com/notes/calendar?references=u1"
        );
        expect(calApp.alert).toHaveBeenCalledWith(MESSAGES.COMPLETED);
    });
});

describe("URL-Search GUI Entry — Edge Cases", () => {
    it("alerts cancellation message and exits when user cancels prompt", async () => {
        const app = createMockApp({ prompt: jest.fn().mockResolvedValue(null) });

        await plugin.insertText.Hack(app);

        expect(app.alert).toHaveBeenCalledWith(MESSAGES.CANCELLED);
        expect(app.context.replaceSelection).not.toHaveBeenCalled();
        expect(app.createNote).not.toHaveBeenCalled();
        expect(app.navigate).not.toHaveBeenCalled();
    });

    it("alerts missing-filter message and exits when all optional filters are empty", async () => {
        const app = createMockApp({
            prompt: jest
                .fn()
                .mockResolvedValue([
                    "",
                    " , ",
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
                    "open"
                ])
        });

        await plugin.insertText.Hack(app);

        expect(app.alert).toHaveBeenCalledWith(MESSAGES.MISSING_FILTER);
        expect(app.navigate).not.toHaveBeenCalled();
    });

    it("alerts mode-mismatch message when selected filters are unsupported in chosen mode", async () => {
        const app = createMockApp({
            prompt: jest
                .fn()
                .mockResolvedValue([
                    "archived",
                    "",
                    "",
                    "",
                    "",
                    "",
                    null,
                    null,
                    "",
                    "calendar",
                    false,
                    false,
                    "open"
                ])
        });

        await plugin.insertText.Hack(app);

        expect(app.alert).toHaveBeenCalledWith(MESSAGES.NO_MODE_MATCH);
        expect(app.navigate).not.toHaveBeenCalled();
    });

    it("continues with empty note options when filterNotes fails", async () => {
        const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
        const app = createMockApp({
            filterNotes: jest.fn().mockRejectedValue(new Error("Network offline"))
        });

        try {
            await plugin.insertText.Hack(app);
        } finally {
            errorSpy.mockRestore();
        }

        const [, options] = app.prompt.mock.calls[0];
        expect(options.inputs[6].options).toEqual([]);
        expect(options.inputs[7].options).toEqual([]);
        expect(app.alert).toHaveBeenCalledWith(MESSAGES.COMPLETED);
    });
});

describe("URL-Search GUI Entry — Error Handling", () => {
    let errorSpy;

    beforeEach(() => {
        errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    });

    afterEach(() => {
        errorSpy.mockRestore();
    });

    it("catches errors, logs to console.error, and alerts the error message", async () => {
        const app = createMockApp({
            prompt: jest.fn().mockRejectedValue(new Error("Dialog closed"))
        });

        await plugin.insertText.Hack(app);

        expect(errorSpy).toHaveBeenCalled();
        expect(app.alert).toHaveBeenCalledWith(
            "Failed to prompt search criteria: Dialog closed"
        );
    });
});
