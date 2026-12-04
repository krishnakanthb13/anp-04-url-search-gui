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
        prompt: jest.fn().mockResolvedValue([]),
        alert: jest.fn().mockResolvedValue(undefined),
        createNote: jest.fn().mockResolvedValue("new-note-uuid"),
        insertNoteContent: jest.fn().mockResolvedValue(undefined),
        insertContent: jest.fn().mockResolvedValue(undefined),
        navigate: jest.fn().mockResolvedValue(true),
        context: {
            replaceSelection: jest.fn().mockResolvedValue(undefined)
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
