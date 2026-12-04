(() => {
// anp-04-url-search-gui/lib/constants.js
var PROMPT_TITLE = "Enter your Search Filter criteria. >> Hint: Group Details: (FOLDERS):archived,deleted,vault,plugin, (NO-TAG):untagged, (SHARED):created,public,shared,shareReceived,notCreated,shareSent, (CREATION-DATE):thisWeek,today, (NOTES-CONTAIN-TASKS):taskLists, (LOW-LEVEL-QUERIES):saving,stale,indexing";
var PROMPT_ACTIONS = [
  { icon: "saved_search", label: "Save to New Note", value: "new_note" },
  { icon: "open_in_new", label: "Open URL Directly", value: "open" }
];
var GROUP_OPTIONS = [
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
var SEARCH_IN_OPTIONS = [
  { label: "Notes (Works w/ Tags, Groups, Keywords)", value: "" },
  { label: "Jots (Works w/ Tags, Keywords)", value: "jots" },
  { label: "Tasks (Works w/ Notes, Tags, Keywords)", value: "tasks" },
  { label: "Calendar (Works w/ Notes)", value: "calendar" }
];
function buildPromptInputs(noteHandles, noteHandlesE = noteHandles) {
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
var BASE_URLS = {
  jots: "https://www.amplenote.com/notes/jots?",
  tasks: "https://www.amplenote.com/notes/tasks?",
  calendar: "https://www.amplenote.com/notes/calendar?",
  notes: "https://www.amplenote.com/notes?"
};
var MODE_SUPPORTED_PARAMS = {
  "": /* @__PURE__ */ new Set(["group", "tag", "query"]),
  jots: /* @__PURE__ */ new Set(["tag", "query"]),
  tasks: /* @__PURE__ */ new Set(["tag", "references", "query"]),
  calendar: /* @__PURE__ */ new Set(["references"])
};
var MODE_LABELS = {
  "": "Notes",
  jots: "Jots",
  tasks: "Tasks",
  calendar: "Calendar"
};
var REPORT_NOTE_CONFIG = {
  title: "URL-Search Report",
  tags: ["-reports/-url-search-reports"]
};
var GROUP_VALUES = new Set(
  GROUP_OPTIONS.map((option) => option.value).filter((value) => Boolean(value))
);
var MESSAGES = {
  CANCELLED: "Search cancelled.",
  MISSING_FILTER: "Note: At least one of Optional Items (Group Include, Group Exclude, Tag Include, Tag Exclude, Note Include, Note Exclude, or Search Text) must be selected",
  NO_MODE_MATCH: "Selected filters are not supported in the chosen Search mode. Please adjust your filters or target mode.",
  COMPLETED: "URL and Search Query Executed based on your selection!"
};

// anp-04-url-search-gui/lib/amplenoteApi.js
function assertApp(app) {
  if (!app || typeof app !== "object") {
    throw new TypeError("Amplenote app interface is required.");
  }
}
function buildWrappedError(context, error) {
  const wrapped = new Error(`${context}: ${error?.message || String(error)}`);
  wrapped.cause = error;
  return wrapped;
}
async function fetchNoteHandles(app) {
  assertApp(app);
  try {
    const noteHandles = await app.filterNotes(void 0, "opened");
    const normalizedHandles = Array.isArray(noteHandles) ? noteHandles : [];
    return [normalizedHandles.slice(), normalizedHandles.slice()];
  } catch (error) {
    console.error("[URL-Search GUI] Failed to fetch note handles; continuing without note options:", error);
    return [[], []];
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
    throw buildWrappedError("Failed to prompt search criteria", error);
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
      await insertReportContent(app, noteUUID, resultText);
      return;
    }
    if (actionResult === "open") {
      if (!baseUrl || typeof baseUrl !== "string") {
        throw new Error("Cannot navigate: generated search URL is empty.");
      }
      const navigated = await app.navigate(baseUrl);
      if (navigated === false) {
        throw new Error(`Navigation rejected for URL: ${baseUrl}`);
      }
      return;
    }
    if (typeof app.context?.replaceSelection !== "function") {
      throw new Error("Editor context replaceSelection is unavailable.");
    }
    const replaced = await app.context.replaceSelection(resultText);
    if (replaced === false) {
      throw new Error("Failed to insert report: the editor selection may have been lost.");
    }
  } catch (error) {
    throw buildWrappedError("Failed to execute search action", error);
  }
}
async function insertReportContent(app, noteUUID, resultText) {
  const handle = { uuid: noteUUID };
  if (typeof app.insertNoteContent === "function") {
    await app.insertNoteContent(handle, resultText, { atEnd: true });
    return;
  }
  if (typeof app.insertContent === "function") {
    await app.insertContent(handle, resultText);
    return;
  }
  throw new Error("Neither app.insertNoteContent nor app.insertContent is available.");
}

// anp-04-url-search-gui/lib/inputParser.js
var BOOLEAN_OPERATOR_PATTERN = /\b(?:AND|OR|NOT)\b/;
var CURRENT_INPUT_COUNT = 12;
var LEGACY_NINE_INPUT_LENGTH = 9;
function splitAndTrim(value) {
  if (typeof value !== "string") return [];
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}
function normalizeTagList(value) {
  const rawItems = Array.isArray(value) ? value : typeof value === "string" ? [value] : [];
  const tags = [];
  for (const item of rawItems) {
    if (typeof item !== "string") continue;
    for (const tag of splitAndTrim(item)) {
      if (!tags.includes(tag)) tags.push(tag);
    }
  }
  return tags;
}
function mergeUniqueValues(primaryValue, extraValues = []) {
  const merged = [];
  const primaryItems = splitAndTrim(primaryValue);
  const extras = Array.isArray(extraValues) ? extraValues : [];
  for (const item of [...primaryItems, ...extras]) {
    if (typeof item === "string" && item && !merged.includes(item)) {
      merged.push(item);
    }
  }
  return merged;
}
function formatSearchKeyword(searchTxt, exactMatch = false) {
  if (typeof searchTxt !== "string") return "";
  const trimmed = searchTxt.trim();
  if (!trimmed) return "";
  if (!exactMatch) return trimmed;
  const isAlreadyQuoted = trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2;
  if (isAlreadyQuoted || BOOLEAN_OPERATOR_PATTERN.test(trimmed)) {
    return trimmed;
  }
  return `"${trimmed}"`;
}
function resolveExcludedTags(tagsArrayIn, tagsArrayEx, excludeSubtags = false) {
  const excluded = normalizeTagList(tagsArrayEx);
  if (!excludeSubtags) {
    return excluded;
  }
  for (const tag of normalizeTagList(tagsArrayIn)) {
    if (!tag || tag.endsWith("/")) continue;
    const subtagPattern = `${tag}/`;
    if (!excluded.includes(subtagPattern)) {
      excluded.push(subtagPattern);
    }
  }
  return excluded;
}
function collectUnknownGroups(...groupLists) {
  const unknown = [];
  for (const group of groupLists.flat()) {
    if (typeof group === "string" && group && !GROUP_VALUES.has(group) && !unknown.includes(group)) {
      unknown.push(group);
    }
  }
  return unknown;
}
function parseSearchInputs(result) {
  if (!Array.isArray(result)) {
    throw new TypeError("Prompt result must be an array.");
  }
  const isCurrentTuple = result.length >= CURRENT_INPUT_COUNT;
  if (isCurrentTuple) {
    const [
      groupInSelect,
      groupInExtra,
      groupExSelect,
      groupExExtra,
      tagIn2,
      tagEx2,
      noteIn2,
      noteEx2,
      searchTxt2,
      taskOrnote2,
      exactMatch2,
      excludeSubtags2,
      actionResult2
    ] = result;
    const groupArrayIn2 = mergeUniqueValues(groupInSelect, splitAndTrim(groupInExtra));
    const groupArrayEx2 = mergeUniqueValues(groupExSelect, splitAndTrim(groupExExtra));
    return {
      raw: {
        groupIn: groupArrayIn2.join(", "),
        groupEx: groupArrayEx2.join(", "),
        tagIn: tagIn2,
        tagEx: tagEx2,
        noteIn: noteIn2,
        noteEx: noteEx2,
        searchTxt: searchTxt2,
        taskOrnote: taskOrnote2,
        exactMatch: Boolean(exactMatch2),
        excludeSubtags: Boolean(excludeSubtags2)
      },
      actionResult: actionResult2,
      taskOrnote: taskOrnote2,
      searchTxt: searchTxt2,
      exactMatch: Boolean(exactMatch2),
      excludeSubtags: Boolean(excludeSubtags2),
      groupArrayIn: groupArrayIn2,
      groupArrayEx: groupArrayEx2,
      unknownGroups: collectUnknownGroups(groupArrayIn2, groupArrayEx2),
      tagsArrayIn: normalizeTagList(tagIn2),
      tagsArrayEx: normalizeTagList(tagEx2),
      referenceUuidIn: splitAndTrim(noteIn2?.uuid),
      referenceUuidEx: splitAndTrim(noteEx2?.uuid),
      referenceNameIn: splitAndTrim(noteIn2?.name),
      referenceNameEx: splitAndTrim(noteEx2?.name)
    };
  }
  const isLegacyNineTuple = result.length === LEGACY_NINE_INPUT_LENGTH && typeof result[8] !== "boolean";
  const [groupIn, groupEx, tagIn, tagEx, noteIn, noteEx, searchTxt, taskOrnote] = result;
  const exactMatch = isLegacyNineTuple ? false : Boolean(result[8]);
  const excludeSubtags = isLegacyNineTuple ? false : Boolean(result[9]);
  const actionResult = isLegacyNineTuple ? result[8] : result[10];
  const groupArrayIn = splitAndTrim(groupIn);
  const groupArrayEx = splitAndTrim(groupEx);
  return {
    raw: {
      groupIn,
      groupEx,
      tagIn,
      tagEx,
      noteIn,
      noteEx,
      searchTxt,
      taskOrnote,
      exactMatch,
      excludeSubtags
    },
    actionResult,
    taskOrnote,
    searchTxt,
    exactMatch,
    excludeSubtags,
    groupArrayIn,
    groupArrayEx,
    unknownGroups: collectUnknownGroups(groupArrayIn, groupArrayEx),
    tagsArrayIn: normalizeTagList(tagIn),
    tagsArrayEx: normalizeTagList(tagEx),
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
function resolveSupportedParams(taskOrnote) {
  return Object.hasOwn(MODE_SUPPORTED_PARAMS, taskOrnote) ? MODE_SUPPORTED_PARAMS[taskOrnote] : MODE_SUPPORTED_PARAMS[""];
}
function buildEncodedParam(key, includeList, excludeList) {
  const parts = [];
  if (Array.isArray(includeList) && includeList.length > 0) {
    parts.push(includeList.map((item) => encodeURIComponent(item)).join(ENCODED_COMMA));
  }
  if (Array.isArray(excludeList) && excludeList.length > 0) {
    parts.push(
      excludeList.map((item) => `${ENCODED_EXCLUDE_PREFIX}${encodeURIComponent(item)}`).join(ENCODED_COMMA)
    );
  }
  return parts.length > 0 ? `${key}=${parts.join(ENCODED_COMMA)}` : null;
}
function buildReferencesParam(includeList) {
  const includes = Array.isArray(includeList) ? includeList.filter((item) => typeof item === "string" && item) : [];
  if (includes.length === 0) return null;
  return `references=${encodeURIComponent(includes[0])}`;
}
function getUnsupportedFiltersForMode(parsed) {
  if (!parsed || typeof parsed !== "object") {
    throw new TypeError("Parsed search criteria object is required.");
  }
  const {
    taskOrnote,
    searchTxt,
    groupArrayIn = [],
    groupArrayEx = [],
    tagsArrayIn = [],
    tagsArrayEx = [],
    referenceUuidIn = [],
    referenceUuidEx = [],
    referenceNameIn = [],
    referenceNameEx = []
  } = parsed;
  const allowed = resolveSupportedParams(taskOrnote);
  const skipped = [];
  const hasReferences = referenceUuidIn.length > 0 || referenceUuidEx.length > 0 || referenceNameIn.length > 0 || referenceNameEx.length > 0;
  if (!allowed.has("group") && (groupArrayIn.length > 0 || groupArrayEx.length > 0)) {
    skipped.push("Groups");
  }
  if (!allowed.has("tag") && (tagsArrayIn.length > 0 || tagsArrayEx.length > 0)) {
    skipped.push("Tags");
  }
  if (!allowed.has("references") && hasReferences) {
    skipped.push("Note References");
  }
  const hasExcludedRef = referenceUuidEx.length > 0 || referenceNameEx.length > 0;
  const hasMultipleIncludedRefs = referenceUuidIn.length > 1 || referenceNameIn.length > 1;
  if (allowed.has("references") && (hasExcludedRef || hasMultipleIncludedRefs)) {
    skipped.push("Extra Note References");
  }
  if (!allowed.has("query") && typeof searchTxt === "string" && searchTxt.trim().length > 0) {
    skipped.push("Keyword");
  }
  return skipped;
}
function collectUrlParams(parsed) {
  const {
    taskOrnote,
    searchTxt,
    exactMatch = false,
    excludeSubtags = false,
    groupArrayIn,
    groupArrayEx,
    tagsArrayIn,
    tagsArrayEx,
    referenceUuidIn
  } = parsed;
  const allowed = resolveSupportedParams(taskOrnote);
  const effectiveTagsEx = resolveExcludedTags(tagsArrayIn, tagsArrayEx, excludeSubtags);
  const formattedKeyword = formatSearchKeyword(searchTxt, exactMatch);
  const params = [
    allowed.has("group") ? buildEncodedParam("group", groupArrayIn, groupArrayEx) : null,
    allowed.has("tag") ? buildEncodedParam("tag", tagsArrayIn, effectiveTagsEx) : null,
    allowed.has("references") ? buildReferencesParam(referenceUuidIn) : null
  ].filter(Boolean);
  if (allowed.has("query") && formattedKeyword.length > 0) {
    params.push(`query=${encodeURIComponent(formattedKeyword)}`);
  }
  return params;
}
function buildSearchUrl(parsed) {
  if (!parsed || typeof parsed !== "object") {
    throw new TypeError("Parsed search criteria object is required.");
  }
  const params = collectUrlParams(parsed);
  return resolveBaseUrl(parsed.taskOrnote) + params.join("&");
}
function hasSupportedFiltersForMode(parsed) {
  if (!parsed || typeof parsed !== "object") {
    throw new TypeError("Parsed search criteria object is required.");
  }
  return collectUrlParams(parsed).length > 0;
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
function quoteNoteName(name) {
  if (typeof name !== "string") return "";
  const trimmed = name.trim();
  if (!trimmed) return "";
  return `"${trimmed.replace(/"/g, '\\"')}"`;
}
function buildReferenceClause(includeList, excludeList) {
  const parts = [];
  if (Array.isArray(includeList) && includeList.length > 0) {
    const includes = includeList.map(quoteNoteName).filter(Boolean);
    if (includes.length > 0) parts.push(includes.join(" "));
  }
  if (Array.isArray(excludeList) && excludeList.length > 0) {
    const excludes = excludeList.map(quoteNoteName).filter(Boolean).map((name) => `^${name}`);
    if (excludes.length > 0) parts.push(excludes.join(" "));
  }
  return parts.length > 0 ? parts.join(" ") : null;
}
function buildSearchQuery(parsed) {
  if (!parsed || typeof parsed !== "object") {
    throw new TypeError("Parsed search criteria object is required.");
  }
  const {
    searchTxt,
    exactMatch = false,
    excludeSubtags = false,
    groupArrayIn,
    groupArrayEx,
    tagsArrayIn,
    tagsArrayEx,
    referenceNameIn,
    referenceNameEx
  } = parsed;
  const effectiveTagsEx = resolveExcludedTags(tagsArrayIn, tagsArrayEx, excludeSubtags);
  const formattedKeyword = formatSearchKeyword(searchTxt, exactMatch);
  const clauses = [
    buildQueryClause("group:", groupArrayIn, groupArrayEx, ","),
    buildQueryClause("in:", tagsArrayIn, effectiveTagsEx, ","),
    buildReferenceClause(referenceNameIn, referenceNameEx)
  ].filter(Boolean);
  if (formattedKeyword.length > 0) {
    clauses.push(formattedKeyword);
  }
  return clauses.join(" ");
}

// anp-04-url-search-gui/lib/builders/reportBuilder.js
var padTwoDigits = (value) => String(value).padStart(2, "0");
function formatMarkdownUrl(url) {
  if (url == null) return "";
  return String(url).replace(/\(/g, "%28").replace(/\)/g, "%29");
}
function toDisplayValue(value, fallback = "None") {
  if (value == null) return fallback;
  if (Array.isArray(value)) {
    const joined = value.join(", ").trim();
    return joined || fallback;
  }
  const text = String(value).trim();
  return text || fallback;
}
function sanitizeInline(value, fallback = "None") {
  const display = toDisplayValue(value, "");
  if (!display) return fallback;
  return display.replace(/[\r\n]+/g, " ").replace(/`/g, "'").replace(/\|/g, "\\|").trim() || fallback;
}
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
  const {
    groupIn,
    groupEx,
    tagIn,
    tagEx,
    noteIn,
    noteEx,
    searchTxt,
    taskOrnote,
    exactMatch,
    excludeSubtags
  } = parsed?.raw ?? {};
  const { currentDate, currentTime } = formatDateTime(now);
  const markdownUrl = formatMarkdownUrl(baseUrl);
  const urlFin = markdownUrl ? `[${markdownUrl}](${markdownUrl})` : "None";
  const rawSearch = String(baseSearch ?? "");
  const formattedSearch = rawSearch ? `\`${rawSearch.replace(/`/g, "'")}\`` : "None";
  const searchInLabel = Object.hasOwn(MODE_LABELS, taskOrnote) ? MODE_LABELS[taskOrnote] : MODE_LABELS[""];
  const skippedFilters = parsed ? getUnsupportedFiltersForMode(parsed) : [];
  const skippedLine = skippedFilters.length > 0 ? `
  - Skipped Filters (Unsupported in ${searchInLabel}): ${skippedFilters.join(", ")}` : "";
  const unknownGroups = Array.isArray(parsed?.unknownGroups) ? parsed.unknownGroups : [];
  const unknownLine = unknownGroups.length > 0 ? `
  - Unrecognized Groups (may not match): ${unknownGroups.map((group) => sanitizeInline(group)).join(", ")}` : "";
  return `
- Results:
  - Search Option: ${formattedSearch} (In-app search query for ${searchInLabel} Search)
  - URL Option: ${urlFin}
- Input Selections:
  - Groups Included: ${sanitizeInline(groupIn)}
  - Groups Excluded: ${sanitizeInline(groupEx)}
  - Tags Included: ${sanitizeInline(tagIn)}
  - Tags Excluded: ${sanitizeInline(tagEx)}
  - Notes Included: ${sanitizeInline(noteIn?.name)}
  - Notes Excluded: ${sanitizeInline(noteEx?.name)}
  - Search Text: ${sanitizeInline(searchTxt)}
  - Exact Keyword Match: ${exactMatch ? "Yes" : "No"}
  - Exclude Child Subtags: ${excludeSubtags ? "Yes" : "No"}
  - Search In: ${searchInLabel}${skippedLine}${unknownLine}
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
        if (!hasSupportedFiltersForMode(parsed)) {
          await showAlert(app, MESSAGES.NO_MODE_MATCH);
          return;
        }
        const baseUrl = buildSearchUrl(parsed);
        const baseSearch = buildSearchQuery(parsed);
        const resultText = buildReportSummary(parsed, baseSearch, baseUrl, /* @__PURE__ */ new Date());
        await executeSearchAction(app, parsed.actionResult, baseUrl, resultText);
        await showAlert(app, MESSAGES.COMPLETED);
      } catch (error) {
        console.error("[URL-Search GUI] Execution error:", error);
        if (app && typeof app === "object") {
          await showAlert(app, error?.message || String(error));
        }
      }
    }
  }
};
var url_search_gui_default = USG;


return url_search_gui_default;
})()