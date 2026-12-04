(() => {
// anp-04-url-search-gui/lib/constants.js
var PROMPT_TITLE = "Enter your Search Filter criteria. >> Hit: Group Details: (FOLDERS):archived,deleted,vault,plugin, (NO-TAG):untagged, (SHARED):created,public,shared,shareReceived,notCreated,shareSent, (CREATION-DATE):thisWeek,today, (NOTES-CONTAIN-TASKS):taskLists, (LOW-LEVEL-QUERIES):saving,stale,indexing,";
var PROMPT_ACTIONS = [
  { icon: "saved_search", label: "Save to New Note", value: "new_note" },
  { icon: "open_in_new", label: "Open URL Directly", value: "open" }
];
var SEARCH_IN_OPTIONS = [
  { label: "Notes (Works w/ Tags, Groups)", value: "" },
  { label: "Tasks (Works w/ Notes, Tags)", value: "tasks" },
  { label: "Calendar (Works w/ Notes)", value: "calendar" }
];
function buildPromptInputs(noteHandles, noteHandlesE = noteHandles) {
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
var BASE_URLS = {
  tasks: "https://www.amplenote.com/notes/tasks?",
  calendar: "https://www.amplenote.com/notes/calendar?",
  notes: "https://www.amplenote.com/notes?"
};
var REPORT_NOTE_CONFIG = {
  title: "URL-Search Report",
  tags: ["url-search-reports"]
};
var MESSAGES = {
  CANCELLED: "Operation has been cancelled. Tata! Bye Bye! Cya!",
  MISSING_FILTER: "Note: At least one of Optional Items (Group Include, Group Exclude, Tag Include, Tag Exclude, Note Include, Note Exclude, or Search Text) must be selected",
  COMPLETED: "URL and Search Query Executed based on your selection!"
};

// anp-04-url-search-gui/lib/amplenoteApi.js
function assertApp(app) {
  if (!app || typeof app !== "object") {
    throw new TypeError("Amplenote app interface is required.");
  }
}
async function fetchNoteHandles(app) {
  assertApp(app);
  try {
    const noteHandles = await app.filterNotes();
    const normalizedHandles = Array.isArray(noteHandles) ? noteHandles : [];
    return [normalizedHandles, normalizedHandles];
  } catch (error) {
    console.error("[URL-Search GUI] Failed to fetch note handles:", error);
    throw new Error(`Failed to fetch notes: ${error?.message || String(error)}`);
  }
}
async function promptSearchCriteria(app, noteHandles, noteHandlesE = noteHandles) {
  assertApp(app);
  try {
    return await app.prompt(PROMPT_TITLE, {
      actions: PROMPT_ACTIONS,
      inputs: buildPromptInputs(noteHandles ?? [], noteHandlesE ?? [])
    });
  } catch (error) {
    console.error("[URL-Search GUI] Prompt failed:", error);
    throw new Error(`Failed to prompt search criteria: ${error?.message || String(error)}`);
  }
}
async function showAlert(app, message) {
  assertApp(app);
  try {
    await app.alert(String(message ?? ""));
  } catch (error) {
    console.error("[URL-Search GUI] Alert failed:", error);
  }
}
async function executeSearchAction(app, actionResult, baseUrl, resultText) {
  assertApp(app);
  try {
    if (actionResult === "new_note") {
      const noteUUID = await app.createNote(REPORT_NOTE_CONFIG.title, REPORT_NOTE_CONFIG.tags);
      if (!noteUUID) {
        throw new Error("Failed to create URL-Search Report note (missing note UUID).");
      }
      await app.insertContent({ uuid: noteUUID }, resultText);
      return;
    }
    if (actionResult === "open") {
      if (!baseUrl || typeof baseUrl !== "string") {
        throw new Error("Cannot navigate: generated search URL is empty.");
      }
      await app.navigate(baseUrl);
      return;
    }
    if (typeof app.context?.replaceSelection !== "function") {
      throw new Error("Editor context replaceSelection is unavailable.");
    }
    await app.context.replaceSelection(resultText);
  } catch (error) {
    console.error("[URL-Search GUI] Action execution failed:", error);
    throw new Error(`Failed to execute search action: ${error?.message || String(error)}`);
  }
}

// anp-04-url-search-gui/lib/inputParser.js
function splitAndTrim(value) {
  if (typeof value !== "string") return [];
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}
function parseSearchInputs(result) {
  if (!Array.isArray(result)) {
    throw new TypeError("Prompt result must be an array.");
  }
  const [groupIn, groupEx, tagIn, tagEx, noteIn, noteEx, searchTxt, taskOrnote, actionResult] = result;
  return {
    raw: { groupIn, groupEx, tagIn, tagEx, noteIn, noteEx, searchTxt, taskOrnote },
    actionResult,
    taskOrnote,
    searchTxt,
    groupArrayIn: splitAndTrim(groupIn),
    groupArrayEx: splitAndTrim(groupEx),
    tagsArrayIn: splitAndTrim(tagIn),
    tagsArrayEx: splitAndTrim(tagEx),
    referenceUuidIn: splitAndTrim(noteIn?.uuid),
    referenceUuidEx: splitAndTrim(noteEx?.uuid),
    referenceNameIn: splitAndTrim(noteIn?.name),
    referenceNameEx: splitAndTrim(noteEx?.name)
  };
}
function hasAnyFilter(parsed) {
  if (!parsed || typeof parsed !== "object") return false;
  const {
    groupArrayIn = [],
    groupArrayEx = [],
    tagsArrayIn = [],
    tagsArrayEx = [],
    referenceUuidIn = [],
    referenceUuidEx = [],
    referenceNameIn = [],
    referenceNameEx = [],
    searchTxt
  } = parsed;
  const hasListFilter = [
    groupArrayIn,
    groupArrayEx,
    tagsArrayIn,
    tagsArrayEx,
    referenceUuidIn,
    referenceUuidEx,
    referenceNameIn,
    referenceNameEx
  ].some((list) => Array.isArray(list) && list.length > 0);
  const hasSearchText = typeof searchTxt === "string" && searchTxt.trim().length > 0;
  return hasListFilter || hasSearchText;
}

// anp-04-url-search-gui/lib/builders/urlBuilder.js
var ENCODED_COMMA = "%2C";
var ENCODED_EXCLUDE_PREFIX = "%5E";
function resolveBaseUrl(taskOrnote) {
  return Object.hasOwn(BASE_URLS, taskOrnote) ? BASE_URLS[taskOrnote] : BASE_URLS.notes;
}
function buildEncodedParam(key, includeList, excludeList) {
  const parts = [];
  if (Array.isArray(includeList) && includeList.length > 0) {
    parts.push(includeList.map((item) => encodeURIComponent(item)).join(ENCODED_COMMA));
  }
  if (Array.isArray(excludeList) && excludeList.length > 0) {
    parts.push(excludeList.map((item) => `${ENCODED_EXCLUDE_PREFIX}${encodeURIComponent(item)}`).join(ENCODED_COMMA));
  }
  return parts.length > 0 ? `${key}=${parts.join(ENCODED_COMMA)}` : null;
}
function buildSearchUrl(parsed) {
  if (!parsed || typeof parsed !== "object") {
    throw new TypeError("Parsed search criteria object is required.");
  }
  const {
    taskOrnote,
    searchTxt,
    groupArrayIn,
    groupArrayEx,
    tagsArrayIn,
    tagsArrayEx,
    referenceUuidIn,
    referenceUuidEx
  } = parsed;
  const params = [
    buildEncodedParam("group", groupArrayIn, groupArrayEx),
    buildEncodedParam("tag", tagsArrayIn, tagsArrayEx),
    buildEncodedParam("references", referenceUuidIn, referenceUuidEx)
  ].filter(Boolean);
  if (typeof searchTxt === "string" && searchTxt.length > 0) {
    params.push(`query=${encodeURIComponent(searchTxt)}`);
  }
  return resolveBaseUrl(taskOrnote) + params.join("&");
}

// anp-04-url-search-gui/lib/builders/queryBuilder.js
function buildQueryClause(prefix, includeList, excludeList, separator) {
  const parts = [];
  if (Array.isArray(includeList) && includeList.length > 0) {
    parts.push(includeList.join(separator));
  }
  if (Array.isArray(excludeList) && excludeList.length > 0) {
    parts.push(excludeList.map((item) => "^" + item).join(separator));
  }
  return parts.length > 0 ? `${prefix}${parts.join(separator)}` : null;
}
function buildSearchQuery(parsed) {
  if (!parsed || typeof parsed !== "object") {
    throw new TypeError("Parsed search criteria object is required.");
  }
  const {
    searchTxt,
    groupArrayIn,
    groupArrayEx,
    tagsArrayIn,
    tagsArrayEx,
    referenceNameIn,
    referenceNameEx
  } = parsed;
  const clauses = [
    buildQueryClause("group:", groupArrayIn, groupArrayEx, ","),
    buildQueryClause("in:", tagsArrayIn, tagsArrayEx, ","),
    buildQueryClause("", referenceNameIn, referenceNameEx, " ")
  ].filter(Boolean);
  if (typeof searchTxt === "string" && searchTxt.length > 0) {
    clauses.push(searchTxt);
  }
  return clauses.join(" ");
}

// anp-04-url-search-gui/lib/builders/reportBuilder.js
var padTwoDigits = (value) => String(value).padStart(2, "0");
function formatDateTime(now = /* @__PURE__ */ new Date()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError("A valid Date instance is required.");
  }
  const year = now.getFullYear();
  const month = padTwoDigits(now.getMonth() + 1);
  const day = padTwoDigits(now.getDate());
  const hours = padTwoDigits(now.getHours());
  const minutes = padTwoDigits(now.getMinutes());
  const seconds = padTwoDigits(now.getSeconds());
  return {
    currentDate: `${year}-${month}-${day}`,
    currentTime: `${hours}:${minutes}:${seconds}`
  };
}
function buildReportSummary(parsed, baseSearch, baseUrl, now = /* @__PURE__ */ new Date()) {
  const { groupIn, groupEx, tagIn, tagEx, searchTxt, taskOrnote } = parsed?.raw ?? {};
  const { currentDate, currentTime } = formatDateTime(now);
  const safeUrl = baseUrl ?? "";
  const urlFin = `[${safeUrl}](${safeUrl})`;
  const rawSearch = String(baseSearch ?? "");
  const formattedSearch = rawSearch ? `\`${rawSearch.replace(/`/g, "'")}\`` : "None";
  return `
- Results:
  - Search Option: ${formattedSearch} . (Works only for Notes Search).
  - URL Option: ${urlFin}
- Input Selections:
  - Groups Included: ${groupIn || "None"}
  - Groups Excluded: ${groupEx || "None"}
  - Tags Included: ${tagIn || "None"}
  - Tags Excluded: ${tagEx || "None"}
  - Search Text: ${searchTxt || "None"}
  - Search Tasks: ${taskOrnote || "Notes"}
  - Report Date & Time: ${currentDate} ${currentTime}
`;
}

// anp-04-url-search-gui/url-search-gui.js
var USG = {
  insertText: {
    "Hack": async (app) => {
      try {
        const [noteHandles, noteHandlesE] = await fetchNoteHandles(app);
        const result = await promptSearchCriteria(app, noteHandles, noteHandlesE);
        if (!result) {
          await showAlert(app, MESSAGES.CANCELLED);
          return;
        }
        const parsed = parseSearchInputs(result);
        if (!hasAnyFilter(parsed)) {
          await showAlert(app, MESSAGES.MISSING_FILTER);
          return;
        }
        const baseUrl = buildSearchUrl(parsed);
        const baseSearch = buildSearchQuery(parsed);
        const resultText = buildReportSummary(parsed, baseSearch, baseUrl, /* @__PURE__ */ new Date());
        await executeSearchAction(app, parsed.actionResult, baseUrl, resultText);
        await showAlert(app, MESSAGES.COMPLETED);
      } catch (error) {
        console.error("[URL-Search GUI] Execution error:", error);
        await showAlert(app, error?.message || String(error));
      }
    }
  }
};
var url_search_gui_default = USG;


return url_search_gui_default;
})()