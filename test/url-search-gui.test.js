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

describe("URL-Search GUI — appOption, renderEmbed & onEmbedCall", () => {
    it("exposes appOption Peek Viewer and Full Screen launchers", async () => {
        expect(typeof plugin.appOption["Search GUI (Peek Viewer)"]).toBe("function");
        expect(typeof plugin.appOption["Search GUI (Full Screen)"]).toBe("function");

        const peekApp = createMockApp();
        await plugin.appOption["Search GUI (Peek Viewer)"](peekApp);
        expect(peekApp.openSidebarEmbed).toHaveBeenCalledWith(
            { id: "url-search-gui", aspectRatio: 1 },
            { view: "peek" }
        );

        const fullApp = createMockApp();
        await plugin.appOption["Search GUI (Full Screen)"](fullApp);
        expect(fullApp.openEmbed).toHaveBeenCalledWith({ view: "fullscreen" });
        expect(fullApp.navigate).toHaveBeenCalledWith(
            "https://www.amplenote.com/notes/plugins/plugin-uuid-123"
        );
    });

    it("alerts if an appOption launcher fails", async () => {
        const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
        try {
            const app = createMockApp({ openEmbed: undefined });
            await plugin.appOption["Search GUI (Full Screen)"](app);
            expect(app.alert).toHaveBeenCalledWith(
                expect.stringContaining("Failed to open full-screen viewer")
            );
        } finally {
            errorSpy.mockRestore();
        }
    });

    it("renderEmbed returns interactive HTML for Peek Viewer and Full Screen targets", async () => {
        const peekApp = createMockApp({
            context: { renderEmbedTarget: "peekViewer", replaceSelection: undefined }
        });
        const peekHtml = await plugin.renderEmbed(peekApp);
        expect(peekApp.context.setEmbedHTML).toHaveBeenCalled();
        expect(peekHtml).toContain('data-view="peek"');
        expect(peekHtml).toContain('id="usg-expand-btn"');
        expect(peekHtml).toContain("--color-accent: #2563eb;");

        const fullApp = createMockApp({ context: { renderEmbedTarget: "section" } });
        const fullHtml = await plugin.renderEmbed(fullApp);
        expect(fullHtml).toContain('data-view="fullscreen"');
        expect(fullHtml).not.toContain('id="usg-expand-btn"');
    });

    it("onEmbedCall handles preview, navigate, saveToNewNote, insertReport, openFullScreen, and invalid actions", async () => {
        const app = createMockApp();

        const preview = await plugin.onEmbedCall(app, "preview", {
            taskOrnote: "",
            groupIn: ["archived", "taskLists"],
            tagIn: ["work"],
            searchTxt: "budget",
            exactMatch: true,
            excludeSubtags: true
        });
        expect(preview).toEqual({
            baseUrl:
                "https://www.amplenote.com/notes?group=archived%2CtaskLists&tag=work%2C%5Ework%2F&query=%22budget%22",
            baseSearch: 'group:archived,taskLists in:work,^work/ "budget"',
            hasFilters: true,
            hasModeMatch: true,
            skippedFilters: [],
            unknownGroups: []
        });

        await expect(
            plugin.onEmbedCall(app, "navigate", { url: preview.baseUrl })
        ).resolves.toEqual({ ok: true });
        expect(app.navigate).toHaveBeenCalledWith(preview.baseUrl);

        await expect(
            plugin.onEmbedCall(app, "saveToNewNote", {
                taskOrnote: "tasks",
                tagIn: ["work"]
            })
        ).resolves.toEqual({ ok: true, message: "Saved to URL-Search Report." });
        expect(app.insertNoteContent).toHaveBeenCalledWith(
            { uuid: "report-uuid" },
            expect.stringContaining("https://www.amplenote.com/notes/tasks?tag=work"),
            { atEnd: true }
        );

        await expect(
            plugin.onEmbedCall(app, "insertReport", {
                taskOrnote: "",
                groupIn: ["archived"]
            })
        ).resolves.toEqual({ ok: true, message: "Inserted report into note." });
        expect(app.context.replaceSelection).toHaveBeenCalledWith(
            expect.stringContaining("https://www.amplenote.com/notes?group=archived")
        );

        await expect(plugin.onEmbedCall(app, "openFullScreen", {})).resolves.toEqual({ ok: true });
        expect(app.openEmbed).toHaveBeenCalledWith({ view: "fullscreen" });

        await expect(plugin.onEmbedCall(app, "unknownAction", {})).rejects.toThrow(
            "Unsupported embed action"
        );
    });

    it("prefers the raw `_state` snapshot so Additional-Groups extras are not absorbed (F3)", async () => {
        const app = createMockApp({ context: { renderEmbedTarget: "peekViewer" } });
        await plugin.onEmbedCall(app, "resetState", {});

        // The embed sends merged groupIn PLUS the raw _state (with the CSV extra).
        await plugin.onEmbedCall(app, "preview", {
            taskOrnote: "",
            groupIn: ["archived"],
            groupExtraIn: "archived",
            _state: {
                taskOrnote: "",
                groupIn: [],
                groupExtraIn: "archived"
            }
        });

        const html = await plugin.renderEmbed(app);
        // The raw snapshot must be embedded: the array stays empty, the extra stays a string.
        expect(html).toContain('"groupExtraIn":"archived"');
        expect(html).toContain('"groupIn":[]');
    });

    it("records generated links in history and returns them from the recordHistory action", async () => {
        const app = createMockApp({ context: { renderEmbedTarget: "peekViewer" } });
        await plugin.onEmbedCall(app, "resetState", {});

        const result = await plugin.onEmbedCall(app, "recordHistory", {
            url: "https://www.amplenote.com/notes?tag=work",
            baseSearch: "in:work",
            taskOrnote: "tasks"
        });
        expect(result.history).toHaveLength(1);
        expect(result.history[0].url).toContain("tag=work");

        const html = await plugin.renderEmbed(app);
        expect(html).toContain("in:work");
    });

    it("persists embed history (including pins) via saveHistory and re-embeds it", async () => {
        const app = createMockApp({ context: { renderEmbedTarget: "peekViewer" } });
        await plugin.onEmbedCall(app, "resetState", {});

        const result = await plugin.onEmbedCall(app, "saveHistory", [
            { url: "https://www.amplenote.com/notes?tag=work", baseSearch: "in:work", pinned: true },
            { url: "https://www.amplenote.com/notes?tag=home", baseSearch: "in:home", pinned: false }
        ]);
        expect(result.history).toHaveLength(2);
        expect(result.history[0].pinned).toBe(true);

        const html = await plugin.renderEmbed(app);
        expect(html).toContain('"pinned":true');
    });

    it("caps pinned history to maxPinned when saving from the embed", async () => {
        const app = createMockApp({ context: { renderEmbedTarget: "peekViewer" } });
        await plugin.onEmbedCall(app, "resetState", {});
        const result = await plugin.onEmbedCall(
            app,
            "saveHistory",
            Array.from({ length: 5 }, (_, i) => ({
                url: `https://www.amplenote.com/notes?tag=t${i}`,
                baseSearch: `in:t${i}`,
                pinned: true
            }))
        );
        expect(result.history.filter(item => item.pinned)).toHaveLength(3);
    });

    it("clears history on resetState", async () => {
        const app = createMockApp({ context: { renderEmbedTarget: "peekViewer" } });
        await plugin.onEmbedCall(app, "recordHistory", {
            url: "https://www.amplenote.com/notes?tag=work"
        });
        await plugin.onEmbedCall(app, "resetState", {});
        const html = await plugin.renderEmbed(app);
        expect(html).toContain('"initialHistory":[]');
    });

    it("preserves embed state across note navigation re-renders without flashing loading HTML, and resets on resetState", async () => {
        const app = createMockApp({ context: { renderEmbedTarget: "peekViewer" } });
        await plugin.onEmbedCall(app, "resetState", {});

        await plugin.onEmbedCall(app, "preview", {
            taskOrnote: "tasks",
            tagIn: ["sprint"],
            searchTxt: "review",
            collapsedSections: { "usg-groups-card": true, "usg-tags-card": false }
        });

        await plugin.onEmbedCall(app, "saveUiState", {
            taskOrnote: "tasks",
            tagIn: ["sprint"],
            searchTxt: "review",
            collapsedSections: {
                "usg-groups-card": true,
                "usg-tags-card": false,
                "usg-notes-card": false
            }
        });

        const reloadedHtml = await plugin.renderEmbed(app);
        expect(app.context.setEmbedHTML).not.toHaveBeenCalled();
        expect(reloadedHtml).toContain('"taskOrnote":"tasks"');
        expect(reloadedHtml).toContain('"sprint"');
        expect(reloadedHtml).toContain("https://www.amplenote.com/notes/tasks?tag=sprint&query=review");

        await expect(plugin.onEmbedCall(app, "resetState", {})).resolves.toEqual({ ok: true });
        const freshHtml = await plugin.renderEmbed(app);
        expect(freshHtml).toContain('"initialState":null');
    });
});
