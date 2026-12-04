import { jest } from "@jest/globals";

/**
 * Builds a mock Amplenote `app` object for tests.
 * Per-suite wrappers pass their own default `prompt`/`filterNotes` via `overrides`.
 * @param {object} [overrides={}] - Properties that replace or extend the defaults.
 * @returns {object} Mock app instance.
 */
export function createMockApp(overrides = {}) {
    const base = {
        filterNotes: jest.fn().mockResolvedValue([{ uuid: "note-1", name: "Daily" }]),
        getTags: jest.fn().mockResolvedValue([
            { text: "work", color: "2563eb", noteCount: 12 },
            { text: "personal", color: "#16a34a", noteCount: 4 }
        ]),
        prompt: jest.fn().mockResolvedValue([]),
        alert: jest.fn().mockResolvedValue(undefined),
        createNote: jest.fn().mockResolvedValue("new-note-uuid"),
        insertNoteContent: jest.fn().mockResolvedValue(undefined),
        insertContent: jest.fn().mockResolvedValue(undefined),
        navigate: jest.fn().mockResolvedValue(true),
        openSidebarEmbed: jest.fn().mockResolvedValue(true),
        openEmbed: jest.fn().mockResolvedValue(undefined),
        context: {
            pluginUUID: "plugin-uuid-123",
            renderEmbedTarget: "peekViewer",
            replaceSelection: jest.fn().mockResolvedValue(undefined),
            setEmbedHTML: jest.fn(),
            getStyleProperties: jest.fn().mockResolvedValue("--color-accent: #2563eb;")
        }
    };

    return {
        ...base,
        ...overrides,
        context: {
            ...base.context,
            ...(overrides.context || {})
        }
    };
}
