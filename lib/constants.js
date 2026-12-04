/**
 * Static configuration, prompt definitions, base URLs, and messages for URL-Search GUI.
 */

export const PROMPT_TITLE =
    "Enter your Search Filter criteria. >> Hint: Group Details: (FOLDERS):archived,deleted,vault,plugin, (NO-TAG):untagged, (SHARED):created,public,shared,shareReceived,notCreated,shareSent, (CREATION-DATE):thisWeek,today, (NOTES-CONTAIN-TASKS):taskLists, (LOW-LEVEL-QUERIES):saving,stale,indexing";

export const PROMPT_ACTIONS = [
    { icon: "saved_search", label: "Save to New Note", value: "new_note" },
    { icon: "open_in_new", label: "Open URL Directly", value: "open" }
];

export const GROUP_OPTIONS = [
    { label: "None", value: "" },
    { label: "Folders: Archived", value: "archived" },
    { label: "Folders: Deleted (Past 30 Days)", value: "deleted" },
    { label: "Folders: Vault (Encrypted)", value: "vault" },
    { label: "Folders: Active Plugin Notes", value: "plugin" },
    { label: "Tags: Untagged", value: "untagged" },
    { label: "People: Person Notes", value: "person" },
    { label: "Shared: Created by Me", value: "created" },
    { label: "Shared: Public URL", value: "public" },
    { label: "Shared: Shared Notes", value: "shared" },
    { label: "Shared: Shared with Me (shareReceived)", value: "shareReceived" },
    { label: "Shared: Not Created by Me (notCreated)", value: "notCreated" },
    { label: "Shared: Shared by Me (shareSent)", value: "shareSent" },
    { label: "Date: Today", value: "today" },
    { label: "Date: This Week", value: "thisWeek" },
    { label: "Tasks: Notes Containing Tasks (taskLists)", value: "taskLists" },
    { label: "Low-Level: Saving", value: "saving" },
    { label: "Low-Level: Stale / Downloading", value: "stale" },
    { label: "Low-Level: Indexing", value: "indexing" }
];

export const SEARCH_IN_OPTIONS = [
    { label: "Notes (Works w/ Tags, Groups, Keywords)", value: "" },
    { label: "Jots (Works w/ Tags, Keywords)", value: "jots" },
    { label: "Tasks (Works w/ Notes, Tags, Keywords)", value: "tasks" },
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
        { label: "Select Group to Include (Only for Notes)", type: "select", options: GROUP_OPTIONS },
        {
            label: "Additional Groups to Include (Optional, comma-separated)",
            type: "string",
            placeholder: "e.g. taskLists, thisWeek (for multiple groups)"
        },
        { label: "Select Group to Exclude (Only for Notes)", type: "select", options: GROUP_OPTIONS },
        {
            label: "Additional Groups to Exclude (Optional, comma-separated)",
            type: "string",
            placeholder: "e.g. deleted, stale (for multiple groups)"
        },
        {
            label: "Select Tags to Include (Notes, Tasks, Jots)",
            type: "tags",
            limit: 10,
            placeholder: "Enter tag(s) (Max 10)"
        },
        {
            label: "Select Tags to Exclude (Notes, Tasks, Jots)",
            type: "tags",
            limit: 10,
            placeholder: "Enter tag(s) (Max 10)"
        },
        {
            label: "Select a Note to Include (Calendar, Tasks)",
            type: "note",
            placeholder: "Select a Note",
            options: noteHandles
        },
        {
            label: "Select a Note to Exclude (Calendar, Tasks)",
            type: "note",
            placeholder: "Select a Note",
            options: noteHandlesE
        },
        {
            label: "Enter keyword",
            type: "string",
            placeholder: 'Keyword, "exact phrase", or AND / OR / NOT'
        },
        { label: "Search in", type: "select", options: SEARCH_IN_OPTIONS },
        { label: 'Exact Keyword Match (wrap in "...")', type: "checkbox" },
        { label: "Exclude Child Subtags (^tag/)", type: "checkbox" }
    ];
}

export const BASE_URLS = {
    jots: "https://www.amplenote.com/notes/jots?",
    tasks: "https://www.amplenote.com/notes/tasks?",
    calendar: "https://www.amplenote.com/notes/calendar?",
    notes: "https://www.amplenote.com/notes?"
};

export const MODE_SUPPORTED_PARAMS = {
    "": new Set(["group", "tag", "query"]),
    jots: new Set(["tag", "query"]),
    tasks: new Set(["tag", "references", "query"]),
    calendar: new Set(["references"])
};

export const MODE_LABELS = {
    "": "Notes",
    jots: "Jots",
    tasks: "Tasks",
    calendar: "Calendar"
};

export const REPORT_NOTE_CONFIG = {
    title: "URL-Search Report",
    tags: ["-reports/-url-search-reports"]
};

/**
 * Set of documented/selectable group identifiers. Used to flag unrecognized
 * comma-separated group values typed into the "Additional Groups" fields.
 */
export const GROUP_VALUES = new Set(
    GROUP_OPTIONS.map(option => option.value).filter(value => Boolean(value))
);

export const MESSAGES = {
    CANCELLED: "Search cancelled.",
    MISSING_FILTER:
        "Note: At least one of Optional Items (Group Include, Group Exclude, Tag Include, Tag Exclude, Note Include, Note Exclude, or Search Text) must be selected",
    NO_MODE_MATCH:
        "Selected filters are not supported in the chosen Search mode. Please adjust your filters or target mode.",
    COMPLETED: "URL and Search Query Executed based on your selection!"
};
