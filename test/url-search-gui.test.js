import { jest } from "@jest/globals";
import plugin from "../url-search-gui.js";
import { MESSAGES, REPORT_NOTE_CONFIG } from "../lib/constants.js";

const createMockApp = (overrides = {}) => ({
    filterNotes: jest.fn().mockResolvedValue([{ uuid: "note-1", name: "Daily" }]),
    prompt: jest.fn().mockResolvedValue(["archived", "", "work", "", null, null, "plan", "", ""]),
    alert: jest.fn().mockResolvedValue(undefined),
    createNote: jest.fn().mockResolvedValue("report-uuid"),
    insertContent: jest.fn().mockResolvedValue(undefined),
    navigate: jest.fn().mockResolvedValue(undefined),
    context: {
        replaceSelection: jest.fn().mockResolvedValue(undefined),
        ...overrides.context
    },
    ...overrides,
    ...(overrides.context
        ? {
              context: {
                  replaceSelection: jest.fn().mockResolvedValue(undefined),
                  ...overrides.context
              }
          }
        : {})
});

describe("URL-Search GUI Entry — Happy Path", () => {
    it("exports insertText.Hack handler", () => {
        expect(plugin).toBeDefined();
        expect(typeof plugin.insertText?.Hack).toBe("function");
    });

    it("inserts report summary into current selection by default", async () => {
        const app = createMockApp();

        await plugin.insertText.Hack(app);

        expect(app.filterNotes).toHaveBeenCalledTimes(1);
        expect(app.context.replaceSelection).toHaveBeenCalledTimes(1);
        const [summary] = app.context.replaceSelection.mock.calls[0];
        expect(summary).toContain("- Search Option: `group:archived in:work plan`");
        expect(summary).toContain(
            "https://www.amplenote.com/notes?group=archived&tag=work&query=plan"
        );
        expect(app.alert).toHaveBeenCalledWith(MESSAGES.COMPLETED);
    });

    it("saves report to a new note when action is new_note", async () => {
        const app = createMockApp({
            prompt: jest.fn().mockResolvedValue(["", "", "work", "", null, null, "", "tasks", "new_note"])
        });

        await plugin.insertText.Hack(app);

        expect(app.createNote).toHaveBeenCalledWith(
            REPORT_NOTE_CONFIG.title,
            REPORT_NOTE_CONFIG.tags
        );
        expect(app.insertContent).toHaveBeenCalledWith(
            { uuid: "report-uuid" },
            expect.stringContaining("https://www.amplenote.com/notes/tasks?tag=work")
        );
        expect(app.alert).toHaveBeenCalledWith(MESSAGES.COMPLETED);
    });

    it("navigates directly to the generated URL when action is open", async () => {
        const app = createMockApp({
            prompt: jest
                .fn()
                .mockResolvedValue(["", "", "", "", { uuid: "u1", name: "CalNote" }, null, "", "calendar", "open"])
        });

        await plugin.insertText.Hack(app);

        expect(app.navigate).toHaveBeenCalledWith(
            "https://www.amplenote.com/notes/calendar?references=u1"
        );
        expect(app.alert).toHaveBeenCalledWith(MESSAGES.COMPLETED);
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
            prompt: jest.fn().mockResolvedValue(["", " , ", "", "", null, null, "   ", "", "open"])
        });

        await plugin.insertText.Hack(app);

        expect(app.alert).toHaveBeenCalledWith(MESSAGES.MISSING_FILTER);
        expect(app.navigate).not.toHaveBeenCalled();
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
            filterNotes: jest.fn().mockRejectedValue(new Error("Network offline"))
        });

        await plugin.insertText.Hack(app);

        expect(errorSpy).toHaveBeenCalled();
        expect(app.alert).toHaveBeenCalledWith("Failed to fetch notes: Network offline");
    });
});
