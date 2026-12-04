/**
 * Static configuration, prompt definitions, base URLs, and messages for URL-Search GUI.
 */

export const PROMPT_TITLE =
    "Enter your Search Filter criteria. >> Hit: Group Details: (FOLDERS):archived,deleted,vault,plugin, (NO-TAG):untagged, (SHARED):created,public,shared,shareReceived,notCreated,shareSent, (CREATION-DATE):thisWeek,today, (NOTES-CONTAIN-TASKS):taskLists, (LOW-LEVEL-QUERIES):saving,stale,indexing,";

export const PROMPT_ACTIONS = [
    { icon: "saved_search", label: "Save to New Note", value: "new_note" },
    { icon: "open_in_new", label: "Open URL Directly", value: "open" }
];

export const SEARCH_IN_OPTIONS = [
    { label: "Notes (Works w/ Tags, Groups)", value: "" },
    { label: "Tasks (Works w/ Notes, Tags)", value: "tasks" },
    { label: "Calendar (Works w/ Notes)", value: "calendar" }
];

/**
 * Builds the prompt input descriptors, injecting note handles for note pickers.
 * @param {Array} noteHandles - Note handles for inclusion picker.
 * @param {Array} [noteHandlesE=noteHandles] - Note handles for exclusion picker.
 * @returns {Array<object>} Amplenote prompt input descriptors.
 */
export function buildPromptInputs(noteHandles, noteHandlesE = noteHandles) {
    return [
        { label: "Enter Groups to Include (Only for Notes)", type: "string", placeholder: "CopyPaste the Groups from above" },
        { label: "Enter Groups to Exclude (Only for Notes)", type: "string", placeholder: "CopyPaste the Groups from above" },
        { label: "Select Tags to Include (Only for Notes, Tasks)", type: "tags", limit: 10, placeholder: "Enter tag/'s' (Max 3)" },
        { label: "Select Tags to Exclude (Only for Notes, Tasks)", type: "tags", limit: 10, placeholder: "Enter tag/'s' (Max 3)" },
        { label: "Select a Note to Include (Only for Calendar, Tasks)", type: "note", placeholder: "Select a Note", options: noteHandles },
        { label: "Select a Note to Exclude (Only for Calendar, Tasks)", type: "note", placeholder: "Select a Note", options: noteHandlesE },
        { label: "Enter keyword", type: "string", placeholder: "Partial / Full Keyword" },
        { label: "Search in", type: "select", options: SEARCH_IN_OPTIONS }
    ];
}

export const BASE_URLS = {
    tasks: "https://www.amplenote.com/notes/tasks?",
    calendar: "https://www.amplenote.com/notes/calendar?",
    notes: "https://www.amplenote.com/notes?"
};

export const REPORT_NOTE_CONFIG = {
    title: "URL-Search Report",
    tags: ["url-search-reports"]
};

export const MESSAGES = {
    CANCELLED: "Operation has been cancelled. Tata! Bye Bye! Cya!",
    MISSING_FILTER: "Note: At least one of Optional Items (Group Include, Group Exclude, Tag Include, Tag Exclude, Note Include, Note Exclude, or Search Text) must be selected",
    COMPLETED: "URL and Search Query Executed based on your selection!"
};
