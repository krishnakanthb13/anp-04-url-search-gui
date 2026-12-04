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
    { label: "Folders: Archived", value: "archived", category: "Folders" },
    { label: "Folders: Deleted (Past 30 Days)", value: "deleted", category: "Folders" },
    { label: "Folders: Vault (Encrypted)", value: "vault", category: "Folders" },
    { label: "Folders: Active Plugin Notes", value: "plugin", category: "Folders" },
    { label: "Tags: Untagged", value: "untagged", category: "Tags & People" },
    { label: "People: Person Notes", value: "person", category: "Tags & People" },
    { label: "Shared: Created by Me", value: "created", category: "Shared" },
    { label: "Shared: Public URL", value: "public", category: "Shared" },
    { label: "Shared: Shared Notes", value: "shared", category: "Shared" },
    { label: "Shared: Shared with Me (shareReceived)", value: "shareReceived", category: "Shared" },
    { label: "Shared: Not Created by Me (notCreated)", value: "notCreated", category: "Shared" },
    { label: "Shared: Shared by Me (shareSent)", value: "shareSent", category: "Shared" },
    { label: "Date: Today", value: "today", category: "Date" },
    { label: "Date: This Week", value: "thisWeek", category: "Date" },
    { label: "Tasks: Notes Containing Tasks (taskLists)", value: "taskLists", category: "Tasks" },
    { label: "Low-Level: Saving", value: "saving", category: "Low-Level" },
    { label: "Low-Level: Stale / Downloading", value: "stale", category: "Low-Level" },
    { label: "Low-Level: Indexing", value: "indexing", category: "Low-Level" }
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

/**
 * Single source of truth for per-mode capability flags consumed by the embed UI.
 * Derived from `MODE_SUPPORTED_PARAMS` so the URL builder and the GUI can never drift.
 * Each entry: `{ name, label, groups, tags, notes, keyword }`.
 */
export const MODE_CAPABILITIES = Object.fromEntries(
    Object.keys(MODE_LABELS).map(mode => {
        const params = MODE_SUPPORTED_PARAMS[mode];
        const name = MODE_LABELS[mode];
        const parts = [];
        if (params.has("group")) parts.push("Groups");
        if (params.has("tag")) parts.push("Tags");
        if (params.has("references")) parts.push("Note Ref");
        if (params.has("query")) parts.push("Keyword");
        const label =
            mode === "calendar" ? "Supports: Note Reference only" : `Supports: ${parts.join(", ")}`;
        return [
            mode,
            {
                name,
                label,
                groups: params.has("group"),
                tags: params.has("tag"),
                notes: params.has("references"),
                keyword: params.has("query")
            }
        ];
    })
);

/**
 * History of previously generated search links kept in the embed UI.
 * `max` bounds the ring buffer; older entries are dropped first.
 * `maxPinned` bounds pinned entries; pinned links are never evicted by the buffer.
 */
export const HISTORY_CONFIG = {
    max: 20,
    maxPinned: 3,
    storageKey: "usg_embed_history"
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

export const EMBED_CONFIG = {
    id: "url-search-gui",
    aspectRatio: 1,
    pluginUrlPrefix: "https://www.amplenote.com/notes/plugins/",
    allowedUrlPrefix: "https://www.amplenote.com/notes",
    allowedUrlHost: "www.amplenote.com",
    allowedUrlPathPrefix: "/notes",
    confirmTimeoutMs: 4000
};

export const MESSAGES = {
    CANCELLED: "Search cancelled.",
    MISSING_FILTER:
        "Note: At least one of Optional Items (Group Include, Group Exclude, Tag Include, Tag Exclude, Note Include, Note Exclude, or Search Text) must be selected",
    NO_MODE_MATCH:
        "Selected filters are not supported in the chosen Search mode. Please adjust your filters or target mode.",
    COMPLETED: "URL and Search Query Executed based on your selection!"
};
