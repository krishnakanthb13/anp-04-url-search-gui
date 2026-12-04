(() => {
// anp-04-url-search-gui/lib/constants.js
var PROMPT_TITLE = "Enter your Search Filter criteria. >> Hint: Group Details: (FOLDERS):archived,deleted,vault,plugin, (NO-TAG):untagged, (SHARED):created,public,shared,shareReceived,notCreated,shareSent, (CREATION-DATE):thisWeek,today, (NOTES-CONTAIN-TASKS):taskLists, (LOW-LEVEL-QUERIES):saving,stale,indexing";
var PROMPT_ACTIONS = [
  { icon: "saved_search", label: "Save to New Note", value: "new_note" },
  { icon: "open_in_new", label: "Open URL Directly", value: "open" }
];
var GROUP_OPTIONS = [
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
var EMBED_CONFIG = {
  id: "url-search-gui",
  aspectRatio: 1,
  pluginUrlPrefix: "https://www.amplenote.com/notes/plugins/",
  allowedUrlPrefix: "https://www.amplenote.com/notes"
};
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
async function fetchTagList(app) {
  assertApp(app);
  if (typeof app.getTags !== "function") {
    return [];
  }
  try {
    const tags = await app.getTags();
    if (!Array.isArray(tags)) return [];
    return tags.filter((tag) => tag && typeof tag.text === "string" && tag.text.trim()).map((tag) => ({
      text: tag.text.trim(),
      color: typeof tag.color === "string" ? tag.color.replace(/^#/, "") : "",
      noteCount: typeof tag.noteCount === "number" ? tag.noteCount : 0
    })).sort((a, b) => b.noteCount - a.noteCount || a.text.localeCompare(b.text));
  } catch (error) {
    console.error("[URL-Search GUI] Failed to fetch tags; continuing without tag suggestions:", error);
    return [];
  }
}
async function navigateToSearchUrl(app, url) {
  assertApp(app);
  if (!url || typeof url !== "string" || !url.startsWith(EMBED_CONFIG.allowedUrlPrefix)) {
    throw new Error(`Refusing to navigate to unsupported URL: ${String(url ?? "")}`);
  }
  try {
    const navigated = await app.navigate(url);
    if (navigated === false) {
      throw new Error(`Navigation rejected for URL: ${url}`);
    }
    return true;
  } catch (error) {
    throw buildWrappedError("Failed to navigate to search URL", error);
  }
}
async function openFullScreenViewer(app) {
  assertApp(app);
  try {
    if (typeof app.openEmbed !== "function") {
      throw new Error("Full-screen embed API (app.openEmbed) is unavailable.");
    }
    await app.openEmbed({ view: "fullscreen" });
    if (app.context?.pluginUUID && typeof app.navigate === "function") {
      const navigated = await app.navigate(
        `${EMBED_CONFIG.pluginUrlPrefix}${app.context.pluginUUID}`
      );
      if (navigated === false) {
        throw new Error("Navigation to full-screen plugin view was rejected.");
      }
    }
  } catch (error) {
    throw buildWrappedError("Failed to open full-screen viewer", error);
  }
}
async function openPeekViewer(app) {
  assertApp(app);
  try {
    if (typeof app.openSidebarEmbed === "function") {
      let opened;
      try {
        opened = await app.openSidebarEmbed(
          { id: EMBED_CONFIG.id, aspectRatio: EMBED_CONFIG.aspectRatio },
          { view: "peek" }
        );
      } catch {
        opened = await app.openSidebarEmbed(EMBED_CONFIG.aspectRatio, { view: "peek" });
      }
      if (opened !== false) {
        return true;
      }
    }
    await openFullScreenViewer(app);
    return false;
  } catch (error) {
    throw buildWrappedError("Failed to open Peek Viewer", error);
  }
}
function setEmbedLoadingHTML(app, html) {
  if (typeof app?.context?.setEmbedHTML === "function") {
    app.context.setEmbedHTML(html);
  }
}
async function getEmbedStyleProperties(app) {
  if (typeof app?.context?.getStyleProperties !== "function") {
    return "";
  }
  try {
    const css = await app.context.getStyleProperties();
    return typeof css === "string" ? css : "";
  } catch (error) {
    console.error("[URL-Search GUI] Failed to read embed style properties:", error);
    return "";
  }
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
function extractGuiNoteReferences(value) {
  const items = Array.isArray(value) ? value : value ? [value] : [];
  const uuids = [];
  const names = [];
  for (const item of items) {
    if (typeof item === "string") {
      for (const token of splitAndTrim(item)) {
        if (!uuids.includes(token)) uuids.push(token);
      }
      continue;
    }
    if (item && typeof item === "object") {
      for (const uuid of splitAndTrim(item.uuid)) {
        if (!uuids.includes(uuid)) uuids.push(uuid);
      }
      for (const name of splitAndTrim(item.name)) {
        if (!names.includes(name)) names.push(name);
      }
    }
  }
  return { uuids, names };
}
function buildCriteriaFromGuiPayload(payload) {
  if (!payload || typeof payload !== "object") {
    throw new TypeError("GUI payload object is required.");
  }
  const groupArrayIn = normalizeTagList(payload.groupIn);
  const groupArrayEx = normalizeTagList(payload.groupEx);
  const tagsArrayIn = normalizeTagList(payload.tagIn);
  const tagsArrayEx = normalizeTagList(payload.tagEx);
  const refsIn = extractGuiNoteReferences(payload.noteIn);
  const refsEx = extractGuiNoteReferences(payload.noteEx);
  const searchTxt = typeof payload.searchTxt === "string" ? payload.searchTxt : "";
  const taskOrnote = typeof payload.taskOrnote === "string" ? payload.taskOrnote : "";
  const exactMatch = Boolean(payload.exactMatch);
  const excludeSubtags = Boolean(payload.excludeSubtags);
  const actionResult = typeof payload.actionResult === "string" ? payload.actionResult : "";
  return {
    raw: {
      groupIn: groupArrayIn.join(", "),
      groupEx: groupArrayEx.join(", "),
      tagIn: tagsArrayIn.join(", "),
      tagEx: tagsArrayEx.join(", "),
      noteIn: refsIn.names.length > 0 ? { name: refsIn.names.join(", ") } : null,
      noteEx: refsEx.names.length > 0 ? { name: refsEx.names.join(", ") } : null,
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
    tagsArrayIn,
    tagsArrayEx,
    referenceUuidIn: refsIn.uuids,
    referenceUuidEx: refsEx.uuids,
    referenceNameIn: refsIn.names,
    referenceNameEx: refsEx.names
  };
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

// anp-04-url-search-gui/lib/ui/embedStyles.js
function sanitizeStyleProperties(styleProperties = "") {
  if (typeof styleProperties !== "string") return "";
  return styleProperties.replace(/<\/style/gi, "");
}
function buildEmbedStyles(styleProperties = "") {
  const safeThemeVars = sanitizeStyleProperties(styleProperties);
  return `
:root {
    --usg-bg: var(--color-background, #f4f7f9);
    --usg-surface: var(--color-surface, #ffffff);
    --usg-surface-alt: var(--color-surface-secondary, #f0f5f5);
    --usg-surface-elevated: var(--color-surface, #ffffff);
    --usg-border: var(--color-border, #d8e2e6);
    --usg-text: var(--color-text-high-contrast, #0f292e);
    --usg-muted: var(--color-text-low-contrast, #4b6369);
    --usg-primary: var(--color-accent, #0d9488);
    --usg-primary-hover: #0f766e;
    --usg-primary-soft: rgba(13, 148, 136, 0.12);
    --usg-primary-border: rgba(13, 148, 136, 0.35);
    --usg-cta: #ea580c;
    --usg-cta-hover: #c2410c;
    --usg-cta-text: #ffffff;
    --usg-accent-text: #ffffff;
    --usg-inc-bg: rgba(13, 148, 136, 0.12);
    --usg-inc-fg: #0f766e;
    --usg-inc-border: rgba(13, 148, 136, 0.38);
    --usg-exc-bg: rgba(220, 38, 38, 0.1);
    --usg-exc-fg: #b91c1c;
    --usg-exc-border: rgba(220, 38, 38, 0.35);
    --usg-warn-bg: rgba(217, 119, 6, 0.12);
    --usg-warn-fg: #92400e;
    --usg-warn-border: rgba(217, 119, 6, 0.35);
    --usg-shadow-sm: 0 1px 2px rgba(15, 41, 46, 0.05);
    --usg-shadow-md: 0 6px 20px rgba(15, 41, 46, 0.07);
    --usg-radius: 12px;
    --usg-radius-sm: 8px;
    --usg-font-sans: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    --usg-font-mono: "Fira Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    ${safeThemeVars}
}

@media (prefers-color-scheme: dark) {
    :root:not([data-theme^="light-"]) {
        --usg-bg: var(--color-background, #0b1218);
        --usg-surface: var(--color-surface, #111b24);
        --usg-surface-alt: var(--color-surface-secondary, #172430);
        --usg-surface-elevated: #15212c;
        --usg-border: var(--color-border, #253646);
        --usg-text: var(--color-text-high-contrast, #e6f4f1);
        --usg-muted: var(--color-text-low-contrast, #94adb5);
        --usg-primary: var(--color-accent, #14b8a6);
        --usg-primary-hover: #2dd4bf;
        --usg-primary-soft: rgba(20, 184, 166, 0.16);
        --usg-primary-border: rgba(20, 184, 166, 0.4);
        --usg-inc-bg: rgba(20, 184, 166, 0.18);
        --usg-inc-fg: #5eead4;
        --usg-inc-border: rgba(20, 184, 166, 0.42);
        --usg-exc-bg: rgba(248, 113, 113, 0.15);
        --usg-exc-fg: #fca5a5;
        --usg-exc-border: rgba(248, 113, 113, 0.4);
        --usg-warn-bg: rgba(251, 191, 36, 0.14);
        --usg-warn-fg: #fcd34d;
        --usg-warn-border: rgba(251, 191, 36, 0.38);
        --usg-shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.25);
        --usg-shadow-md: 0 8px 24px rgba(0, 0, 0, 0.35);
    }
}

/* 4 Light Themes */
:root[data-theme="light-teal"] {
    --usg-bg: #f0fdfa;
    --usg-surface: #ffffff;
    --usg-surface-alt: #e6f7f5;
    --usg-surface-elevated: #ffffff;
    --usg-border: #cce8e4;
    --usg-text: #0f292e;
    --usg-muted: #426469;
    --usg-primary: #0d9488;
    --usg-primary-hover: #0f766e;
    --usg-primary-soft: rgba(13, 148, 136, 0.12);
    --usg-primary-border: rgba(13, 148, 136, 0.38);
    --usg-cta: #ea580c;
    --usg-cta-hover: #c2410c;
    --usg-inc-bg: rgba(13, 148, 136, 0.12);
    --usg-inc-fg: #0f766e;
    --usg-inc-border: rgba(13, 148, 136, 0.38);
    --usg-exc-bg: rgba(220, 38, 38, 0.1);
    --usg-exc-fg: #b91c1c;
    --usg-exc-border: rgba(220, 38, 38, 0.35);
    --usg-warn-bg: rgba(217, 119, 6, 0.12);
    --usg-warn-fg: #92400e;
    --usg-warn-border: rgba(217, 119, 6, 0.35);
}

:root[data-theme="light-ocean"] {
    --usg-bg: #eff6ff;
    --usg-surface: #ffffff;
    --usg-surface-alt: #e8effc;
    --usg-surface-elevated: #ffffff;
    --usg-border: #cddbf3;
    --usg-text: #0f172a;
    --usg-muted: #475569;
    --usg-primary: #2563eb;
    --usg-primary-hover: #1d4ed8;
    --usg-primary-soft: rgba(37, 99, 235, 0.11);
    --usg-primary-border: rgba(37, 99, 235, 0.36);
    --usg-cta: #e11d48;
    --usg-cta-hover: #be123c;
    --usg-inc-bg: rgba(37, 99, 235, 0.12);
    --usg-inc-fg: #1d4ed8;
    --usg-inc-border: rgba(37, 99, 235, 0.35);
    --usg-exc-bg: rgba(220, 38, 38, 0.1);
    --usg-exc-fg: #b91c1c;
    --usg-exc-border: rgba(220, 38, 38, 0.35);
    --usg-warn-bg: rgba(217, 119, 6, 0.12);
    --usg-warn-fg: #92400e;
    --usg-warn-border: rgba(217, 119, 6, 0.35);
}

:root[data-theme="light-paper"] {
    --usg-bg: #faf6ef;
    --usg-surface: #fffdf9;
    --usg-surface-alt: #f3ece0;
    --usg-surface-elevated: #fffdf9;
    --usg-border: #e3d7c3;
    --usg-text: #292018;
    --usg-muted: #665848;
    --usg-primary: #b45309;
    --usg-primary-hover: #92400e;
    --usg-primary-soft: rgba(180, 83, 9, 0.11);
    --usg-primary-border: rgba(180, 83, 9, 0.36);
    --usg-cta: #0f766e;
    --usg-cta-hover: #115e59;
    --usg-inc-bg: rgba(15, 118, 110, 0.12);
    --usg-inc-fg: #0f766e;
    --usg-inc-border: rgba(15, 118, 110, 0.35);
    --usg-exc-bg: rgba(185, 28, 28, 0.1);
    --usg-exc-fg: #991b1b;
    --usg-exc-border: rgba(185, 28, 28, 0.35);
    --usg-warn-bg: rgba(217, 119, 6, 0.14);
    --usg-warn-fg: #92400e;
    --usg-warn-border: rgba(217, 119, 6, 0.35);
}

:root[data-theme="light-lavender"] {
    --usg-bg: #f5f3ff;
    --usg-surface: #ffffff;
    --usg-surface-alt: #ede9fe;
    --usg-surface-elevated: #ffffff;
    --usg-border: #d8cff8;
    --usg-text: #1e1b4b;
    --usg-muted: #524c7a;
    --usg-primary: #6d28d9;
    --usg-primary-hover: #5b21b6;
    --usg-primary-soft: rgba(109, 40, 217, 0.11);
    --usg-primary-border: rgba(109, 40, 217, 0.35);
    --usg-cta: #059669;
    --usg-cta-hover: #047857;
    --usg-inc-bg: rgba(109, 40, 217, 0.12);
    --usg-inc-fg: #5b21b6;
    --usg-inc-border: rgba(109, 40, 217, 0.35);
    --usg-exc-bg: rgba(220, 38, 38, 0.1);
    --usg-exc-fg: #b91c1c;
    --usg-exc-border: rgba(220, 38, 38, 0.35);
    --usg-warn-bg: rgba(217, 119, 6, 0.12);
    --usg-warn-fg: #92400e;
    --usg-warn-border: rgba(217, 119, 6, 0.35);
}

/* 4 Dark Themes */
:root[data-theme="dark-midnight"] {
    --usg-bg: #0b1218;
    --usg-surface: #111b24;
    --usg-surface-alt: #172430;
    --usg-surface-elevated: #15212c;
    --usg-border: #253646;
    --usg-text: #e6f4f1;
    --usg-muted: #94adb5;
    --usg-primary: #14b8a6;
    --usg-primary-hover: #2dd4bf;
    --usg-primary-soft: rgba(20, 184, 166, 0.16);
    --usg-primary-border: rgba(20, 184, 166, 0.42);
    --usg-cta: #f97316;
    --usg-cta-hover: #ea580c;
    --usg-inc-bg: rgba(20, 184, 166, 0.18);
    --usg-inc-fg: #5eead4;
    --usg-inc-border: rgba(20, 184, 166, 0.42);
    --usg-exc-bg: rgba(248, 113, 113, 0.15);
    --usg-exc-fg: #fca5a5;
    --usg-exc-border: rgba(248, 113, 113, 0.4);
    --usg-warn-bg: rgba(251, 191, 36, 0.14);
    --usg-warn-fg: #fcd34d;
    --usg-warn-border: rgba(251, 191, 36, 0.38);
    --usg-shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
    --usg-shadow-md: 0 8px 24px rgba(0, 0, 0, 0.4);
}

:root[data-theme="dark-obsidian"] {
    --usg-bg: #0d0f12;
    --usg-surface: #161a20;
    --usg-surface-alt: #1f252e;
    --usg-surface-elevated: #1b2028;
    --usg-border: #2d3542;
    --usg-text: #f3f4f6;
    --usg-muted: #9ca3af;
    --usg-primary: #f59e0b;
    --usg-primary-hover: #fbbf24;
    --usg-primary-soft: rgba(245, 158, 11, 0.16);
    --usg-primary-border: rgba(245, 158, 11, 0.42);
    --usg-cta: #0891b2;
    --usg-cta-hover: #0e7490;
    --usg-accent-text: #111827;
    --usg-inc-bg: rgba(245, 158, 11, 0.18);
    --usg-inc-fg: #fcd34d;
    --usg-inc-border: rgba(245, 158, 11, 0.42);
    --usg-exc-bg: rgba(248, 113, 113, 0.15);
    --usg-exc-fg: #fca5a5;
    --usg-exc-border: rgba(248, 113, 113, 0.4);
    --usg-warn-bg: rgba(251, 191, 36, 0.14);
    --usg-warn-fg: #fde68a;
    --usg-warn-border: rgba(251, 191, 36, 0.38);
    --usg-shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.35);
    --usg-shadow-md: 0 8px 24px rgba(0, 0, 0, 0.45);
}

:root[data-theme="dark-nord"] {
    --usg-bg: #0f172a;
    --usg-surface: #162033;
    --usg-surface-alt: #1e293b;
    --usg-surface-elevated: #19253a;
    --usg-border: #30415c;
    --usg-text: #e2e8f0;
    --usg-muted: #94a3b8;
    --usg-primary: #38bdf8;
    --usg-primary-hover: #7dd3fc;
    --usg-primary-soft: rgba(56, 189, 248, 0.16);
    --usg-primary-border: rgba(56, 189, 248, 0.42);
    --usg-cta: #f43f5e;
    --usg-cta-hover: #e11d48;
    --usg-accent-text: #082f49;
    --usg-inc-bg: rgba(56, 189, 248, 0.18);
    --usg-inc-fg: #7dd3fc;
    --usg-inc-border: rgba(56, 189, 248, 0.42);
    --usg-exc-bg: rgba(248, 113, 113, 0.16);
    --usg-exc-fg: #fca5a5;
    --usg-exc-border: rgba(248, 113, 113, 0.4);
    --usg-warn-bg: rgba(251, 191, 36, 0.14);
    --usg-warn-fg: #fcd34d;
    --usg-warn-border: rgba(251, 191, 36, 0.38);
    --usg-shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
    --usg-shadow-md: 0 8px 24px rgba(0, 0, 0, 0.42);
}

:root[data-theme="dark-forest"] {
    --usg-bg: #08120e;
    --usg-surface: #0f1f19;
    --usg-surface-alt: #162b23;
    --usg-surface-elevated: #13251e;
    --usg-border: #254437;
    --usg-text: #e6f5ee;
    --usg-muted: #8fb4a4;
    --usg-primary: #10b981;
    --usg-primary-hover: #34d399;
    --usg-primary-soft: rgba(16, 185, 129, 0.17);
    --usg-primary-border: rgba(16, 185, 129, 0.42);
    --usg-cta: #d97706;
    --usg-cta-hover: #b45309;
    --usg-accent-text: #052e16;
    --usg-inc-bg: rgba(16, 185, 129, 0.18);
    --usg-inc-fg: #6ee7b7;
    --usg-inc-border: rgba(16, 185, 129, 0.42);
    --usg-exc-bg: rgba(248, 113, 113, 0.15);
    --usg-exc-fg: #fca5a5;
    --usg-exc-border: rgba(248, 113, 113, 0.4);
    --usg-warn-bg: rgba(251, 191, 36, 0.14);
    --usg-warn-fg: #fcd34d;
    --usg-warn-border: rgba(251, 191, 36, 0.38);
    --usg-shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.32);
    --usg-shadow-md: 0 8px 24px rgba(0, 0, 0, 0.42);
}

* {
    box-sizing: border-box;
}

html,
body {
    margin: 0;
    padding: 0;
    overflow-x: hidden;
}

body {
    padding: 16px;
    font-family: var(--usg-font-sans);
    font-size: 13px;
    line-height: 1.48;
    color: var(--usg-text);
    background:
        radial-gradient(circle at top right, var(--usg-primary-soft), transparent 46%),
        var(--usg-bg);
    transition: background-color 200ms ease, color 200ms ease;
}

.usg-shell {
    width: 100%;
    max-width: 1280px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 14px;
    container-type: inline-size;
}

/* Header */
.usg-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 14px 16px;
    background: var(--usg-surface);
    border: 1px solid var(--usg-border);
    border-radius: var(--usg-radius);
    box-shadow: var(--usg-shadow-sm);
}

.usg-brand {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
}

.usg-brand-icon {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, var(--usg-primary), var(--usg-primary-hover));
    color: var(--usg-accent-text);
    flex-shrink: 0;
    box-shadow: 0 3px 10px var(--usg-primary-soft);
}

.usg-title-wrap {
    min-width: 0;
}

.usg-title-row {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
}

.usg-title-wrap h1 {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: -0.01em;
}

.usg-title-wrap p {
    margin: 2px 0 0;
    font-size: 12px;
    color: var(--usg-muted);
}

.usg-header-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 7px;
}

/* Adaptive Responsive Grid */
.usg-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
    align-items: start;
}

.usg-builder-col,
.usg-preview-col {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
}

@media (min-width: 900px) {
    .usg-layout {
        grid-template-columns: minmax(0, 1.45fr) minmax(330px, 0.95fr);
    }

    .usg-preview-col {
        position: sticky;
        top: 14px;
    }
}

body[data-view="peek"] .usg-layout {
    grid-template-columns: minmax(0, 1fr);
}

@media (min-width: 980px) {
    body[data-view="peek"] .usg-layout {
        grid-template-columns: minmax(0, 1.35fr) minmax(310px, 0.95fr);
    }

    body[data-view="peek"] .usg-preview-col {
        position: sticky;
        top: 12px;
    }
}

/* Builder Toolbar (Collapse / Expand All) */
.usg-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
    padding: 8px 12px;
    background: var(--usg-surface);
    border: 1px solid var(--usg-border);
    border-radius: var(--usg-radius-sm);
}

.usg-toolbar-label {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--usg-muted);
}

.usg-toolbar-actions {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
}

/* Presets Bar */
.usg-presets-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
}

.usg-preset-btn {
    border: 1px dashed var(--usg-border);
    background: var(--usg-surface-alt);
    color: var(--usg-text);
    border-radius: 999px;
    padding: 3px 9px;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    transition: border-color 140ms ease, background-color 140ms ease;
}

.usg-preset-btn:hover {
    border-color: var(--usg-primary);
    border-style: solid;
    background: var(--usg-primary-soft);
}

/* Cards & Accordions */
.usg-card {
    background: var(--usg-surface);
    border: 1px solid var(--usg-border);
    border-radius: var(--usg-radius);
    padding: 13px 15px;
    display: flex;
    flex-direction: column;
    gap: 11px;
    box-shadow: var(--usg-shadow-sm);
    transition: opacity 180ms ease, border-color 180ms ease, box-shadow 180ms ease;
    min-width: 0;
}

.usg-card-accent {
    background: var(--usg-surface-elevated);
    border-color: var(--usg-primary-border);
    box-shadow: var(--usg-shadow-md);
}

.usg-card.is-dimmed,
.usg-card.is-disabled {
    opacity: 0.56;
    background: var(--usg-surface-alt);
}

.usg-card.is-disabled .usg-card-icon {
    color: var(--usg-muted);
}

.usg-card.is-disabled .usg-card-body,
.usg-card.is-disabled .usg-toggle {
    pointer-events: none;
}

.usg-card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
}

.usg-card-title-group {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    min-width: 0;
}

.usg-card-icon {
    color: var(--usg-primary);
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
}

.usg-card-title {
    margin: 0;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: -0.005em;
}

.usg-card-controls {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
}

.usg-collapse-btn {
    border: 1px solid var(--usg-border);
    background: var(--usg-surface-alt);
    color: var(--usg-muted);
    border-radius: 7px;
    width: 26px;
    height: 26px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background-color 150ms ease, color 150ms ease, transform 150ms ease;
}

.usg-collapse-btn:hover {
    color: var(--usg-text);
    border-color: var(--usg-primary);
}

.usg-collapse-btn svg {
    transition: transform 180ms ease;
}

.usg-card.is-collapsed .usg-collapse-btn svg {
    transform: rotate(-90deg);
}

.usg-card-body {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.usg-card.is-collapsed .usg-card-body {
    display: none;
}

/* Badges */
.usg-badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 11px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    padding: 2px 9px;
    border-radius: 999px;
    background: var(--usg-surface-alt);
    color: var(--usg-muted);
    border: 1px solid var(--usg-border);
    white-space: nowrap;
}

.usg-badge.is-primary {
    background: var(--usg-primary-soft);
    color: var(--usg-inc-fg);
    border-color: var(--usg-primary-border);
}

.usg-badge.is-warn {
    background: var(--usg-warn-bg);
    color: var(--usg-warn-fg);
    border-color: var(--usg-warn-border);
}

.usg-status-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--usg-muted);
}

.usg-badge.is-primary .usg-status-dot {
    background: var(--usg-primary);
}

.usg-badge.is-warn .usg-status-dot {
    background: #d97706;
}

/* Mode Tabs */
.usg-segmented {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 6px;
    padding: 4px;
    background: var(--usg-surface-alt);
    border: 1px solid var(--usg-border);
    border-radius: 10px;
}

.usg-mode-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--usg-muted);
    border-radius: 7px;
    padding: 8px 8px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    min-height: 34px;
    transition: background-color 160ms ease, color 160ms ease, border-color 160ms ease, box-shadow 160ms ease;
}

.usg-mode-btn:hover {
    color: var(--usg-text);
    background: var(--usg-surface);
}

.usg-mode-btn.is-active {
    background: var(--usg-primary);
    color: var(--usg-accent-text);
    border-color: var(--usg-primary);
    box-shadow: 0 2px 8px var(--usg-primary-soft);
}

/* Active Filters Strip */
.usg-active-summary {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding-top: 4px;
    border-top: 1px dashed var(--usg-border);
}

.usg-active-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 11px;
    font-weight: 600;
    color: var(--usg-muted);
}

/* Buttons & Inputs */
.usg-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    border: 1px solid var(--usg-border);
    background: var(--usg-surface);
    color: var(--usg-text);
    border-radius: var(--usg-radius-sm);
    padding: 7px 11px;
    min-height: 34px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 150ms ease, border-color 150ms ease, transform 120ms ease, opacity 150ms ease;
}

.usg-btn:hover:not(:disabled) {
    border-color: var(--usg-primary);
    background: var(--usg-surface-alt);
}

.usg-btn:active:not(:disabled) {
    transform: translateY(1px);
}

.usg-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
}

.usg-btn-primary {
    background: var(--usg-cta);
    color: var(--usg-cta-text);
    border-color: var(--usg-cta);
    box-shadow: 0 2px 8px rgba(234, 88, 12, 0.25);
}

.usg-btn-primary:hover:not(:disabled) {
    background: var(--usg-cta-hover);
    border-color: var(--usg-cta-hover);
}

.usg-btn-teal {
    background: var(--usg-primary);
    color: var(--usg-accent-text);
    border-color: var(--usg-primary);
}

.usg-btn-teal:hover:not(:disabled) {
    background: var(--usg-primary-hover);
    border-color: var(--usg-primary-hover);
}

.usg-btn-sm {
    min-height: 28px;
    padding: 4px 8px;
    font-size: 11px;
}

.usg-input {
    width: 100%;
    min-height: 34px;
    padding: 7px 10px;
    border: 1px solid var(--usg-border);
    border-radius: var(--usg-radius-sm);
    background: var(--usg-surface);
    color: var(--usg-text);
    font-size: 12px;
    font-family: inherit;
    transition: border-color 150ms ease, box-shadow 150ms ease;
}

.usg-input:focus {
    outline: none;
    border-color: var(--usg-primary);
    box-shadow: 0 0 0 3px var(--usg-primary-soft);
}

.usg-btn:focus-visible,
.usg-mode-btn:focus-visible,
.usg-preset-btn:focus-visible,
.usg-mini-toggle:focus-visible,
.usg-collapse-btn:focus-visible,
.usg-op-btn:focus-visible,
.usg-chip-remove:focus-visible,
.usg-url-link:focus-visible,
input[type="checkbox"]:focus-visible {
    outline: 2px solid var(--usg-primary);
    outline-offset: 2px;
}

.usg-inline-row {
    display: flex;
    gap: 6px;
    align-items: center;
}

.usg-two-col {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
}

.usg-field-label {
    display: block;
    font-size: 11px;
    font-weight: 600;
    color: var(--usg-muted);
    margin-bottom: 4px;
}

/* Categorized Group Chips */
.usg-group-cats {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
}

.usg-group-cat {
    padding: 8px 10px;
    border: 1px solid var(--usg-border);
    border-radius: var(--usg-radius-sm);
    background: var(--usg-surface-alt);
}

.usg-group-cat-title {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--usg-muted);
    margin-bottom: 6px;
}

.usg-group-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
}

.usg-group-pill {
    display: inline-flex;
    align-items: center;
    border: 1px solid var(--usg-border);
    background: var(--usg-surface);
    border-radius: 7px;
    overflow: hidden;
    font-size: 11px;
    transition: border-color 140ms ease, background-color 140ms ease;
}

.usg-group-pill.is-inc {
    border-color: var(--usg-inc-border);
    background: var(--usg-inc-bg);
}

.usg-group-pill.is-exc {
    border-color: var(--usg-exc-border);
    background: var(--usg-exc-bg);
}

.usg-group-name {
    padding: 4px 7px;
    font-weight: 500;
}

.usg-mini-toggle {
    border: none;
    border-left: 1px solid var(--usg-border);
    background: transparent;
    color: var(--usg-muted);
    padding: 4px 7px;
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
    transition: background-color 140ms ease, color 140ms ease;
}

.usg-mini-toggle:hover {
    background: var(--usg-surface-alt);
    color: var(--usg-text);
}

.usg-mini-toggle.is-inc-active {
    background: var(--usg-inc-fg);
    color: #ffffff;
}

.usg-mini-toggle.is-exc-active {
    background: var(--usg-exc-fg);
    color: #ffffff;
}

/* Chips & Pickers */
.usg-chip-list {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    min-height: 24px;
    align-items: center;
}

.usg-chip {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 9px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 600;
    border: 1px solid var(--usg-border);
    background: var(--usg-surface);
    max-width: 100%;
    overflow-wrap: anywhere;
}

.usg-chip.is-inc {
    background: var(--usg-inc-bg);
    color: var(--usg-inc-fg);
    border-color: var(--usg-inc-border);
}

.usg-chip.is-exc {
    background: var(--usg-exc-bg);
    color: var(--usg-exc-fg);
    border-color: var(--usg-exc-border);
}

.usg-chip-remove {
    border: none;
    background: transparent;
    color: inherit;
    cursor: pointer;
    font-weight: 700;
    padding: 0 2px;
    line-height: 1;
    border-radius: 999px;
}

.usg-picker-list {
    max-height: 160px;
    overflow-y: auto;
    border: 1px solid var(--usg-border);
    border-radius: var(--usg-radius-sm);
    background: var(--usg-surface);
}

.usg-picker-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 6px 9px;
    border-bottom: 1px solid var(--usg-border);
    font-size: 12px;
    transition: background-color 120ms ease;
}

.usg-picker-row:hover {
    background: var(--usg-surface-alt);
}

.usg-picker-row:last-child {
    border-bottom: none;
}

.usg-picker-label {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.usg-color-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
}

.usg-picker-actions {
    display: inline-flex;
    gap: 4px;
    flex-shrink: 0;
}

/* Keyword Operators & Toggles */
.usg-op-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
}

.usg-op-btn {
    border: 1px solid var(--usg-border);
    background: var(--usg-surface-alt);
    color: var(--usg-text);
    border-radius: 6px;
    padding: 4px 8px;
    font-size: 11px;
    font-family: var(--usg-font-mono);
    font-weight: 600;
    cursor: pointer;
    transition: border-color 140ms ease, background-color 140ms ease;
}

.usg-op-btn:hover {
    border-color: var(--usg-primary);
    background: var(--usg-primary-soft);
}

.usg-toggle {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    user-select: none;
}

.usg-toggle input[type="checkbox"] {
    accent-color: var(--usg-primary);
    width: 15px;
    height: 15px;
    cursor: pointer;
}

/* Preview Output & Actions */
.usg-url-box {
    padding: 10px 11px;
    border-radius: var(--usg-radius-sm);
    border: 1px solid var(--usg-border);
    background: var(--usg-surface-alt);
    word-break: break-all;
    font-family: var(--usg-font-mono);
    font-size: 12px;
}

.usg-url-box.is-ready {
    border-color: var(--usg-primary-border);
    background: var(--usg-primary-soft);
}

.usg-url-link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: var(--usg-inc-fg);
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 2px;
    cursor: pointer;
}

.usg-url-link:hover {
    color: var(--usg-primary);
}

.usg-url-placeholder {
    color: var(--usg-muted);
    font-family: var(--usg-font-sans);
    font-size: 12px;
}

.usg-shortcut-hint {
    font-size: 11px;
    color: var(--usg-muted);
    text-align: right;
}

.usg-alert {
    padding: 8px 10px;
    border-radius: var(--usg-radius-sm);
    font-size: 12px;
    border: 1px solid var(--usg-warn-border);
    background: var(--usg-warn-bg);
    color: var(--usg-warn-fg);
}

.usg-status {
    padding: 8px 10px;
    border-radius: var(--usg-radius-sm);
    font-size: 12px;
    font-weight: 500;
    border: 1px solid var(--usg-border);
    background: var(--usg-surface-alt);
    color: var(--usg-text);
}

.usg-status.is-error {
    border-color: var(--usg-exc-border);
    background: var(--usg-exc-bg);
    color: var(--usg-exc-fg);
}

.usg-status.is-success {
    border-color: var(--usg-inc-border);
    background: var(--usg-inc-bg);
    color: var(--usg-inc-fg);
}

.usg-actions-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 7px;
}

.usg-actions-grid .usg-btn-primary {
    grid-column: 1 / -1;
}

/* Sticky mobile / narrow bottom bar */
.usg-sticky-bar {
    display: none;
}

/* Narrow / Medium / Mobile Container & Viewport Adaptations */
@container (max-width: 600px) {
    .usg-group-cats {
        grid-template-columns: 1fr;
    }

    .usg-two-col {
        grid-template-columns: 1fr;
    }
}

@container (max-width: 460px) {
    .usg-segmented {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .usg-inline-row {
        flex-wrap: wrap;
    }

    .usg-inline-row .usg-input {
        flex: 1 1 100%;
    }

    .usg-actions-grid {
        grid-template-columns: 1fr;
    }

    .usg-shortcut-hint {
        display: none;
    }
}

@media (max-width: 640px) {
    body {
        padding: 10px 10px 72px;
    }

    .usg-header {
        padding: 11px 12px;
    }

    .usg-card {
        padding: 11px 12px;
    }

    .usg-sticky-bar {
        position: fixed;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 30;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 9px 12px;
        background: var(--usg-surface);
        border-top: 1px solid var(--usg-border);
        box-shadow: 0 -4px 16px rgba(15, 41, 46, 0.14);
    }

    .usg-sticky-meta {
        font-size: 11px;
        font-weight: 600;
        color: var(--usg-muted);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        min-width: 0;
    }

    .usg-sticky-actions {
        display: inline-flex;
        gap: 6px;
        flex-shrink: 0;
    }
}

.usg-hidden {
    display: none !important;
}

@media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
        transition: none !important;
        animation: none !important;
    }
}
`;
}

// anp-04-url-search-gui/lib/ui/embedHtml.js
var SVG_ICONS = {
  searchSpark: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M11 8v6"/><path d="M8 11h6"/></svg>',
  layers: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
  tag: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/></svg>',
  note: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>',
  keyword: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" x2="15" y1="20" y2="20"/><line x1="12" x2="12" y1="4" y2="20"/></svg>',
  compass: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
  link: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
  external: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>',
  copy: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>',
  save: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>',
  insert: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14"/><path d="M5 12h14"/></svg>',
  expand: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" x2="14" y1="3" y2="10"/><line x1="3" x2="10" y1="21" y2="14"/></svg>',
  reset: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
  chevron: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>',
  palette: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>',
  collapseAll: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" x2="21" y1="10" y2="3"/><line x1="3" x2="10" y1="21" y2="14"/></svg>',
  expandAll: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" x2="14" y1="3" y2="10"/><line x1="3" x2="10" y1="21" y2="14"/></svg>'
};
var EMBED_THEMES = [
  { id: "light-teal", label: "Mint Studio (Light 1/4)", mode: "light" },
  { id: "light-ocean", label: "Nordic Slate (Light 2/4)", mode: "light" },
  { id: "light-paper", label: "Warm Paper (Light 3/4)", mode: "light" },
  { id: "light-lavender", label: "Violet Mist (Light 4/4)", mode: "light" },
  { id: "dark-midnight", label: "Midnight Teal (Dark 1/4)", mode: "dark" },
  { id: "dark-obsidian", label: "Obsidian Gold (Dark 2/4)", mode: "dark" },
  { id: "dark-nord", label: "Arctic Aurora (Dark 3/4)", mode: "dark" },
  { id: "dark-forest", label: "Emerald Night (Dark 4/4)", mode: "dark" }
];
function escapeHtml(value) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function serializeJsonForScript(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}
function normalizeNoteItems(notes) {
  if (!Array.isArray(notes)) return [];
  return notes.filter((note) => note && typeof note.uuid === "string" && note.uuid).map((note) => ({
    uuid: note.uuid,
    name: typeof note.name === "string" && note.name.trim() ? note.name.trim() : "Untitled Note"
  }));
}
function buildCollapseButton(cardId, label) {
  return `<button type="button" class="usg-collapse-btn" data-collapse-target="${escapeHtml(cardId)}" aria-expanded="true" aria-label="Toggle ${escapeHtml(label)}">${SVG_ICONS.chevron}</button>`;
}
function renderSearchGuiHtml(options = {}) {
  const {
    styleProperties = "",
    renderTarget = "peekViewer",
    notes = [],
    tags = [],
    groupOptions = GROUP_OPTIONS,
    searchInOptions = SEARCH_IN_OPTIONS,
    canInsertInNote = false,
    initialState = null,
    initialPreview = null
  } = options;
  const isPeek = renderTarget === "peekViewer";
  const viewMode = isPeek ? "peek" : "fullscreen";
  const bootstrap = {
    viewMode,
    canInsertInNote: Boolean(canInsertInNote),
    themes: EMBED_THEMES,
    notes: normalizeNoteItems(notes),
    tags: Array.isArray(tags) ? tags : [],
    groupOptions: Array.isArray(groupOptions) ? groupOptions.filter((opt) => opt.value) : [],
    searchInOptions: Array.isArray(searchInOptions) ? searchInOptions : [],
    initialState: initialState && typeof initialState === "object" ? initialState : null,
    initialPreview: initialPreview && typeof initialPreview === "object" ? initialPreview : null
  };
  const modeButtonsHtml = bootstrap.searchInOptions.map((opt) => {
    const shortLabel = opt.label.split(" (")[0];
    const isActive = opt.value === "";
    const activeClass = isActive ? " is-active" : "";
    return `<button type="button" role="tab" aria-selected="${isActive ? "true" : "false"}" class="usg-mode-btn${activeClass}" data-mode="${escapeHtml(opt.value)}">${escapeHtml(shortLabel)}</button>`;
  }).join("");
  const expandButtonHtml = isPeek ? `<button type="button" class="usg-btn usg-btn-teal" id="usg-expand-btn" title="Open in Full Screen">${SVG_ICONS.expand}<span>Full Screen</span></button>` : "";
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>URL-Search GUI</title>
<style>${buildEmbedStyles(styleProperties)}</style>
</head>
<body data-view="${escapeHtml(viewMode)}">
<div class="usg-shell">
    <header class="usg-header">
        <div class="usg-brand">
            <span class="usg-brand-icon">${SVG_ICONS.searchSpark}</span>
            <div class="usg-title-wrap">
                <div class="usg-title-row">
                    <h1>URL-Search GUI</h1>
                    <span class="usg-badge is-primary" id="usg-active-count">0 filters</span>
                </div>
                <p id="usg-subtitle">Visual builder for Amplenote search links &amp; in-app queries.</p>
            </div>
        </div>
        <div class="usg-header-actions">
            <button type="button" class="usg-btn" id="usg-theme-btn" title="Cycle between 4 Light and 4 Dark themes">${SVG_ICONS.palette}<span id="usg-theme-label">Theme</span></button>
            ${expandButtonHtml}
            <button type="button" class="usg-btn" id="usg-reset-btn" title="Clear all filters">${SVG_ICONS.reset}<span>Reset</span></button>
        </div>
    </header>

    <div class="usg-layout">
        <main class="usg-builder-col">
            <section class="usg-card">
                <div class="usg-card-head">
                    <div class="usg-card-title-group">
                        <span class="usg-card-icon">${SVG_ICONS.compass}</span>
                        <h2 class="usg-card-title">Search In</h2>
                    </div>
                    <span class="usg-badge" id="usg-mode-badge">Supports: Groups, Tags, Keyword</span>
                </div>
                <div class="usg-segmented" role="tablist" aria-label="Search target mode" id="usg-mode-tabs">${modeButtonsHtml}</div>
                <div class="usg-presets-row" id="usg-presets-row" aria-label="Quick presets">
                    <button type="button" class="usg-preset-btn" data-preset="untagged-tasks">Untagged Tasks</button>
                    <button type="button" class="usg-preset-btn" data-preset="edited-today">Edited Today</button>
                    <button type="button" class="usg-preset-btn" data-preset="shared-with-me">Shared w/ Me</button>
                    <button type="button" class="usg-preset-btn" data-preset="active-plugins">Active Plugins</button>
                    <button type="button" class="usg-preset-btn" data-preset="vault-notes">Vault Notes</button>
                </div>
                <div class="usg-active-summary usg-hidden" id="usg-active-summary">
                    <div class="usg-active-head">
                        <span>Active Filters</span>
                    </div>
                    <div class="usg-chip-list" id="usg-active-chips"></div>
                </div>
            </section>

            <div class="usg-toolbar" role="region" aria-label="Filter section controls">
                <span class="usg-toolbar-label">Filter Sections</span>
                <div class="usg-toolbar-actions">
                    <button type="button" class="usg-btn usg-btn-sm" id="usg-collapse-all-btn">${SVG_ICONS.collapseAll}<span>Collapse All</span></button>
                    <button type="button" class="usg-btn usg-btn-sm" id="usg-expand-all-btn">${SVG_ICONS.expandAll}<span>Expand All</span></button>
                </div>
            </div>

            <section class="usg-card usg-collapsible" id="usg-groups-card">
                <div class="usg-card-head">
                    <div class="usg-card-title-group">
                        <span class="usg-card-icon">${SVG_ICONS.layers}</span>
                        <h2 class="usg-card-title">Groups (Notes Only)</h2>
                    </div>
                    <div class="usg-card-controls">
                        <span class="usg-badge" id="usg-groups-badge">0 selected</span>
                        ${buildCollapseButton("usg-groups-card", "Groups")}
                    </div>
                </div>
                <div class="usg-card-body">
                    <div class="usg-group-cats" id="usg-group-cats"></div>
                    <div class="usg-two-col">
                        <div>
                            <label class="usg-field-label" for="usg-group-extra-in">Additional Groups to Include</label>
                            <input id="usg-group-extra-in" class="usg-input" type="text" placeholder="e.g. taskLists, thisWeek" />
                        </div>
                        <div>
                            <label class="usg-field-label" for="usg-group-extra-exc">Additional Groups to Exclude</label>
                            <input id="usg-group-extra-exc" class="usg-input" type="text" placeholder="e.g. deleted, stale" />
                        </div>
                    </div>
                    <div class="usg-alert usg-hidden" id="usg-unknown-groups-warn"></div>
                </div>
            </section>

            <section class="usg-card usg-collapsible" id="usg-tags-card">
                <div class="usg-card-head">
                    <div class="usg-card-title-group">
                        <span class="usg-card-icon">${SVG_ICONS.tag}</span>
                        <h2 class="usg-card-title">Tags (Notes, Tasks, Jots)</h2>
                    </div>
                    <div class="usg-card-controls">
                        <span class="usg-badge" id="usg-tags-badge">0 selected</span>
                        ${buildCollapseButton("usg-tags-card", "Tags")}
                    </div>
                </div>
                <div class="usg-card-body">
                    <label class="usg-toggle">
                        <input type="checkbox" id="usg-exclude-subtags" />
                        <span>Exclude Child Subtags (^tag/)</span>
                    </label>
                    <div class="usg-inline-row">
                        <input id="usg-tag-search" class="usg-input" type="text" placeholder="Filter tags or press Enter to include (e.g. work/q4)..." />
                        <button type="button" class="usg-btn usg-btn-sm" id="usg-tag-add-inc">+ Inc</button>
                        <button type="button" class="usg-btn usg-btn-sm" id="usg-tag-add-exc">- Exc</button>
                    </div>
                    <div class="usg-picker-list" id="usg-tag-picker"></div>
                    <div class="usg-two-col">
                        <div>
                            <span class="usg-field-label">Included Tags</span>
                            <div class="usg-chip-list" id="usg-tag-in-chips"></div>
                        </div>
                        <div>
                            <span class="usg-field-label">Excluded Tags</span>
                            <div class="usg-chip-list" id="usg-tag-exc-chips"></div>
                        </div>
                    </div>
                </div>
            </section>

            <section class="usg-card usg-collapsible" id="usg-notes-card">
                <div class="usg-card-head">
                    <div class="usg-card-title-group">
                        <span class="usg-card-icon">${SVG_ICONS.note}</span>
                        <h2 class="usg-card-title">Note References (Tasks, Calendar)</h2>
                    </div>
                    <div class="usg-card-controls">
                        <span class="usg-badge" id="usg-notes-badge">1st included note used in URL</span>
                        ${buildCollapseButton("usg-notes-card", "Note References")}
                    </div>
                </div>
                <div class="usg-card-body">
                    <input id="usg-note-search" class="usg-input" type="text" placeholder="Search notes by title..." />
                    <div class="usg-picker-list" id="usg-note-picker"></div>
                    <div class="usg-two-col">
                        <div>
                            <span class="usg-field-label">Included Notes</span>
                            <div class="usg-chip-list" id="usg-note-in-chips"></div>
                        </div>
                        <div>
                            <span class="usg-field-label">Excluded Notes</span>
                            <div class="usg-chip-list" id="usg-note-exc-chips"></div>
                        </div>
                    </div>
                </div>
            </section>

            <section class="usg-card usg-collapsible" id="usg-keyword-card">
                <div class="usg-card-head">
                    <div class="usg-card-title-group">
                        <span class="usg-card-icon">${SVG_ICONS.keyword}</span>
                        <h2 class="usg-card-title">Keyword &amp; Operators</h2>
                    </div>
                    <div class="usg-card-controls">
                        <span class="usg-badge usg-hidden" id="usg-keyword-badge"></span>
                        <label class="usg-toggle">
                            <input type="checkbox" id="usg-exact-match" />
                            <span>Exact Match ("...")</span>
                        </label>
                        ${buildCollapseButton("usg-keyword-card", "Keyword")}
                    </div>
                </div>
                <div class="usg-card-body">
                    <input id="usg-keyword" class="usg-input" type="text" placeholder='Keyword, "exact phrase", or AND / OR / NOT' />
                    <div class="usg-op-chips" id="usg-op-chips">
                        <button type="button" class="usg-op-btn" data-insert='""'>"phrase"</button>
                        <button type="button" class="usg-op-btn" data-insert=" AND ">AND</button>
                        <button type="button" class="usg-op-btn" data-insert=" OR ">OR</button>
                        <button type="button" class="usg-op-btn" data-insert=" NOT ">NOT</button>
                        <button type="button" class="usg-op-btn" data-insert="()">( )</button>
                    </div>
                </div>
            </section>
        </main>

        <aside class="usg-preview-col">
            <section class="usg-card usg-card-accent">
                <div class="usg-card-head">
                    <div class="usg-card-title-group">
                        <span class="usg-card-icon">${SVG_ICONS.link}</span>
                        <h2 class="usg-card-title">Live Command Center</h2>
                    </div>
                    <span class="usg-badge" id="usg-preview-state"><span class="usg-status-dot"></span><span id="usg-preview-state-text">Waiting</span></span>
                </div>

                <div>
                    <span class="usg-field-label">Clickable Search URL (opens directly in Amplenote)</span>
                    <div class="usg-url-box" id="usg-url-box">
                        <span class="usg-url-placeholder">Select at least one filter to generate a link.</span>
                    </div>
                </div>

                <div>
                    <span class="usg-field-label">In-App Search Query</span>
                    <div class="usg-url-box" id="usg-query-box">
                        <span class="usg-url-placeholder">No query terms yet.</span>
                    </div>
                </div>

                <div class="usg-alert usg-hidden" id="usg-warning-box"></div>

                <div class="usg-actions-grid">
                    <button type="button" class="usg-btn usg-btn-primary" id="usg-open-btn" disabled>${SVG_ICONS.external}<span>Open Link in Amplenote</span></button>
                    <button type="button" class="usg-btn" id="usg-copy-url-btn" disabled>${SVG_ICONS.copy}<span>Copy URL</span></button>
                    <button type="button" class="usg-btn" id="usg-copy-query-btn" disabled>${SVG_ICONS.copy}<span>Copy Query</span></button>
                    <button type="button" class="usg-btn" id="usg-save-note-btn" disabled>${SVG_ICONS.save}<span>Save to New Note</span></button>
                    <button type="button" class="usg-btn" id="usg-insert-btn" disabled>${SVG_ICONS.insert}<span>Insert in Note</span></button>
                </div>

                <div class="usg-shortcut-hint">Tip: Press Ctrl/Cmd + Enter when Link Ready to open</div>
                <div class="usg-status usg-hidden" role="status" aria-live="polite" id="usg-status-box"></div>
            </section>
        </aside>
    </div>
</div>

<div class="usg-sticky-bar" id="usg-sticky-bar">
    <span class="usg-sticky-meta" id="usg-sticky-meta">0 active filters</span>
    <div class="usg-sticky-actions">
        <button type="button" class="usg-btn usg-btn-sm" id="usg-sticky-copy-btn" disabled>${SVG_ICONS.copy}<span>Copy</span></button>
        <button type="button" class="usg-btn usg-btn-primary usg-btn-sm" id="usg-sticky-open-btn" disabled>${SVG_ICONS.external}<span>Open</span></button>
    </div>
</div>

<script>
(function() {
    var BOOT = ${serializeJsonForScript(bootstrap)};
    var THEME_STORAGE_KEY = "usg_embed_theme";
    var STATE_STORAGE_KEY = "usg_embed_state";
    var MODE_META = {
        "": { name: "Notes", label: "Supports: Groups, Tags, Keyword", groups: true, tags: true, notes: false, keyword: true },
        "jots": { name: "Jots", label: "Supports: Tags, Keyword", groups: false, tags: true, notes: false, keyword: true },
        "tasks": { name: "Tasks", label: "Supports: Tags, Note Ref, Keyword", groups: false, tags: true, notes: true, keyword: true },
        "calendar": { name: "Calendar", label: "Supports: Note Reference only", groups: false, tags: false, notes: true, keyword: false }
    };
    var PRESETS = {
        "untagged-tasks": { taskOrnote: "", groupIn: ["untagged", "taskLists"], label: "Untagged Tasks preset applied." },
        "edited-today": { taskOrnote: "", groupIn: ["today"], label: "Edited Today preset applied." },
        "shared-with-me": { taskOrnote: "", groupIn: ["shareReceived"], label: "Shared with Me preset applied." },
        "active-plugins": { taskOrnote: "", groupIn: ["plugin"], label: "Active Plugins preset applied." },
        "vault-notes": { taskOrnote: "", groupIn: ["vault"], label: "Vault Notes preset applied." }
    };

    var state = {
        taskOrnote: "",
        groupIn: [],
        groupEx: [],
        groupExtraIn: "",
        groupExtraEx: "",
        tagIn: [],
        tagEx: [],
        noteIn: [],
        noteEx: [],
        searchTxt: "",
        exactMatch: false,
        excludeSubtags: false
    };

    var collapsedSections = null;

    var preview = BOOT.initialPreview ? BOOT.initialPreview : {
        baseUrl: "",
        baseSearch: "",
        hasFilters: false,
        hasModeMatch: false,
        skippedFilters: [],
        unknownGroups: []
    };

    var themeIndex = 0;
    var previewSeq = 0;
    var previewTimer = null;

    var elModeTabs = document.getElementById("usg-mode-tabs");
    var elModeBadge = document.getElementById("usg-mode-badge");
    var elActiveCount = document.getElementById("usg-active-count");
    var elActiveSummary = document.getElementById("usg-active-summary");
    var elActiveChips = document.getElementById("usg-active-chips");
    var elGroupsCard = document.getElementById("usg-groups-card");
    var elGroupsBadge = document.getElementById("usg-groups-badge");
    var elGroupCats = document.getElementById("usg-group-cats");
    var elGroupExtraIn = document.getElementById("usg-group-extra-in");
    var elGroupExtraExc = document.getElementById("usg-group-extra-exc");
    var elUnknownGroupsWarn = document.getElementById("usg-unknown-groups-warn");
    var elTagsCard = document.getElementById("usg-tags-card");
    var elTagsBadge = document.getElementById("usg-tags-badge");
    var elExcludeSubtags = document.getElementById("usg-exclude-subtags");
    var elTagSearch = document.getElementById("usg-tag-search");
    var elTagPicker = document.getElementById("usg-tag-picker");
    var elTagInChips = document.getElementById("usg-tag-in-chips");
    var elTagExcChips = document.getElementById("usg-tag-exc-chips");
    var elNotesCard = document.getElementById("usg-notes-card");
    var elNotesBadge = document.getElementById("usg-notes-badge");
    var elNoteSearch = document.getElementById("usg-note-search");
    var elNotePicker = document.getElementById("usg-note-picker");
    var elNoteInChips = document.getElementById("usg-note-in-chips");
    var elNoteExcChips = document.getElementById("usg-note-exc-chips");
    var elKeywordCard = document.getElementById("usg-keyword-card");
    var elKeywordBadge = document.getElementById("usg-keyword-badge");
    var elKeyword = document.getElementById("usg-keyword");
    var elExactMatch = document.getElementById("usg-exact-match");
    var elUrlBox = document.getElementById("usg-url-box");
    var elQueryBox = document.getElementById("usg-query-box");
    var elPreviewState = document.getElementById("usg-preview-state");
    var elPreviewStateText = document.getElementById("usg-preview-state-text");
    var elWarningBox = document.getElementById("usg-warning-box");
    var elStatusBox = document.getElementById("usg-status-box");
    var elOpenBtn = document.getElementById("usg-open-btn");
    var elCopyUrlBtn = document.getElementById("usg-copy-url-btn");
    var elCopyQueryBtn = document.getElementById("usg-copy-query-btn");
    var elSaveNoteBtn = document.getElementById("usg-save-note-btn");
    var elInsertBtn = document.getElementById("usg-insert-btn");
    var elResetBtn = document.getElementById("usg-reset-btn");
    var elExpandBtn = document.getElementById("usg-expand-btn");
    var elThemeBtn = document.getElementById("usg-theme-btn");
    var elThemeLabel = document.getElementById("usg-theme-label");
    var elCollapseAllBtn = document.getElementById("usg-collapse-all-btn");
    var elExpandAllBtn = document.getElementById("usg-expand-all-btn");
    var elStickyMeta = document.getElementById("usg-sticky-meta");
    var elStickyCopyBtn = document.getElementById("usg-sticky-copy-btn");
    var elStickyOpenBtn = document.getElementById("usg-sticky-open-btn");

    function updateHeight() {
        if (typeof window.setAmplenoteEmbedHeight === "function") {
            window.setAmplenoteEmbedHeight(document.documentElement.scrollHeight);
        }
    }

    function applyThemeByIndex(index, persist) {
        var themes = BOOT.themes || [];
        if (themes.length === 0) return;
        themeIndex = ((index % themes.length) + themes.length) % themes.length;
        var theme = themes[themeIndex];
        document.documentElement.setAttribute("data-theme", theme.id);
        elThemeLabel.textContent = theme.label;
        elThemeBtn.setAttribute("aria-label", "Theme: " + theme.label + ". Click to cycle.");
        if (persist) {
            try {
                if (window.localStorage) {
                    window.localStorage.setItem(THEME_STORAGE_KEY, theme.id);
                }
            } catch (_err) {
                /* ignore storage restrictions in sandboxed embeds */
            }
        }
    }

    function initTheme() {
        var themes = BOOT.themes || [];
        var savedId = "";
        try {
            if (window.localStorage) {
                savedId = window.localStorage.getItem(THEME_STORAGE_KEY) || "";
            }
        } catch (_err) {
            savedId = "";
        }
        var foundIdx = themes.findIndex(function(t) { return t.id === savedId; });
        if (foundIdx >= 0) {
            applyThemeByIndex(foundIdx, false);
            return;
        }
        var prefersDark =
            typeof window.matchMedia === "function" &&
            window.matchMedia("(prefers-color-scheme: dark)").matches;
        var defaultIdx = themes.findIndex(function(t) {
            return t.id === (prefersDark ? "dark-midnight" : "light-teal");
        });
        applyThemeByIndex(defaultIdx >= 0 ? defaultIdx : 0, false);
    }

    function buildStateSnapshot() {
        return {
            taskOrnote: state.taskOrnote,
            groupIn: state.groupIn.slice(),
            groupEx: state.groupEx.slice(),
            groupExtraIn: state.groupExtraIn,
            groupExtraEx: state.groupExtraEx,
            tagIn: state.tagIn.slice(),
            tagEx: state.tagEx.slice(),
            noteIn: state.noteIn.slice(),
            noteEx: state.noteEx.slice(),
            searchTxt: state.searchTxt,
            exactMatch: state.exactMatch,
            excludeSubtags: state.excludeSubtags,
            collapsedSections: collapsedSections ? Object.assign({}, collapsedSections) : null
        };
    }

    function persistStateLocally() {
        try {
            if (window.localStorage) {
                window.localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(buildStateSnapshot()));
            }
        } catch (_err) {
            /* ignore storage restrictions */
        }
    }

    function applySavedSnapshot(snap) {
        if (!snap || typeof snap !== "object") return false;
        state.taskOrnote = typeof snap.taskOrnote === "string" ? snap.taskOrnote : "";
        state.groupIn = Array.isArray(snap.groupIn) ? snap.groupIn.slice() : [];
        state.groupEx = Array.isArray(snap.groupEx) ? snap.groupEx.slice() : [];
        state.groupExtraIn = typeof snap.groupExtraIn === "string" ? snap.groupExtraIn : "";
        state.groupExtraEx = typeof snap.groupExtraEx === "string" ? snap.groupExtraEx : "";
        state.tagIn = Array.isArray(snap.tagIn) ? snap.tagIn.slice() : [];
        state.tagEx = Array.isArray(snap.tagEx) ? snap.tagEx.slice() : [];
        state.noteIn = Array.isArray(snap.noteIn) ? snap.noteIn.slice() : [];
        state.noteEx = Array.isArray(snap.noteEx) ? snap.noteEx.slice() : [];
        state.searchTxt = typeof snap.searchTxt === "string" ? snap.searchTxt : "";
        state.exactMatch = Boolean(snap.exactMatch);
        state.excludeSubtags = Boolean(snap.excludeSubtags);
        if (snap.collapsedSections && typeof snap.collapsedSections === "object") {
            collapsedSections = Object.assign({}, snap.collapsedSections);
        }
        elGroupExtraIn.value = state.groupExtraIn;
        elGroupExtraExc.value = state.groupExtraEx;
        elKeyword.value = state.searchTxt;
        elExactMatch.checked = state.exactMatch;
        elExcludeSubtags.checked = state.excludeSubtags;
        return true;
    }

    function initSavedState() {
        if (applySavedSnapshot(BOOT.initialState)) {
            return;
        }
        try {
            if (window.localStorage) {
                var raw = window.localStorage.getItem(STATE_STORAGE_KEY);
                if (raw) {
                    applySavedSnapshot(JSON.parse(raw));
                }
            }
        } catch (_err) {
            /* ignore invalid or restricted storage */
        }
    }

    function setCardCollapsed(cardEl, collapsed) {
        if (!cardEl) return;
        cardEl.classList.toggle("is-collapsed", collapsed);
        var btn = cardEl.querySelector(".usg-collapse-btn");
        if (btn) btn.setAttribute("aria-expanded", collapsed ? "false" : "true");
    }

    function setCardControlsDisabled(cardEl, disabled) {
        if (!cardEl) return;
        cardEl.classList.toggle("is-disabled", disabled);
        cardEl.setAttribute("aria-disabled", disabled ? "true" : "false");
        Array.prototype.forEach.call(
            cardEl.querySelectorAll(".usg-card-body input, .usg-card-body button"),
            function(el) {
                el.disabled = disabled;
            }
        );
    }

    function syncDisabledControls() {
        var meta = MODE_META[state.taskOrnote] || MODE_META[""];
        setCardControlsDisabled(elGroupsCard, !meta.groups);
        setCardControlsDisabled(elTagsCard, !meta.tags);
        setCardControlsDisabled(elNotesCard, !meta.notes);
        setCardControlsDisabled(elKeywordCard, !meta.keyword);
        elExactMatch.disabled = !meta.keyword;
    }

    function setAllSectionsCollapsed(collapsed) {
        if (!collapsedSections) collapsedSections = {};
        Array.prototype.forEach.call(document.querySelectorAll(".usg-collapsible"), function(card) {
            setCardCollapsed(card, collapsed);
            if (card.id) collapsedSections[card.id] = collapsed;
        });
        persistStateLocally();
        callPlugin("saveUiState", buildStateSnapshot()).catch(function() {});
        updateHeight();
    }

    function showStatus(message, tone) {
        if (!message) {
            elStatusBox.className = "usg-status usg-hidden";
            elStatusBox.textContent = "";
            updateHeight();
            return;
        }
        elStatusBox.className = "usg-status" + (tone ? " is-" + tone : "");
        elStatusBox.textContent = message;
        updateHeight();
    }

    function callPlugin(action, payload) {
        if (typeof window.callAmplenotePlugin !== "function") {
            return Promise.reject(new Error("Host plugin bridge unavailable."));
        }
        return window.callAmplenotePlugin(action, payload);
    }

    function splitCsv(text) {
        if (typeof text !== "string") return [];
        return text.split(",").map(function(s) { return s.trim(); }).filter(Boolean);
    }

    function mergeUnique(baseList, extraText) {
        var out = baseList.slice();
        splitCsv(extraText).forEach(function(item) {
            if (out.indexOf(item) === -1) out.push(item);
        });
        return out;
    }

    function buildPayload() {
        var snapshot = buildStateSnapshot();
        snapshot.groupIn = mergeUnique(state.groupIn, state.groupExtraIn);
        snapshot.groupEx = mergeUnique(state.groupEx, state.groupExtraEx);
        return snapshot;
    }

    function toggleListValue(targetList, otherList, value) {
        var idx = targetList.indexOf(value);
        if (idx >= 0) {
            targetList.splice(idx, 1);
        } else {
            targetList.push(value);
            var otherIdx = otherList.indexOf(value);
            if (otherIdx >= 0) otherList.splice(otherIdx, 1);
        }
    }

    function toggleNoteValue(targetList, otherList, note) {
        var idx = targetList.findIndex(function(item) { return item.uuid === note.uuid; });
        if (idx >= 0) {
            targetList.splice(idx, 1);
        } else {
            targetList.push({ uuid: note.uuid, name: note.name });
            var otherIdx = otherList.findIndex(function(item) { return item.uuid === note.uuid; });
            if (otherIdx >= 0) otherList.splice(otherIdx, 1);
        }
    }

    function renderActiveSummary() {
        var payload = buildPayload();
        var entries = [];

        payload.groupIn.forEach(function(val) {
            entries.push({ label: "group: " + val, isExclude: false, remove: function() {
                state.groupIn = state.groupIn.filter(function(x) { return x !== val; });
                state.groupExtraIn = splitCsv(state.groupExtraIn).filter(function(x) { return x !== val; }).join(", ");
                elGroupExtraIn.value = state.groupExtraIn;
                renderGroups();
                schedulePreview();
            }});
        });
        payload.groupEx.forEach(function(val) {
            entries.push({ label: "^group: " + val, isExclude: true, remove: function() {
                state.groupEx = state.groupEx.filter(function(x) { return x !== val; });
                state.groupExtraEx = splitCsv(state.groupExtraEx).filter(function(x) { return x !== val; }).join(", ");
                elGroupExtraExc.value = state.groupExtraEx;
                renderGroups();
                schedulePreview();
            }});
        });
        payload.tagIn.forEach(function(val) {
            entries.push({ label: "#" + val, isExclude: false, remove: function() {
                state.tagIn = state.tagIn.filter(function(x) { return x !== val; });
                renderTagSection();
                schedulePreview();
            }});
        });
        payload.tagEx.forEach(function(val) {
            entries.push({ label: "^#" + val, isExclude: true, remove: function() {
                state.tagEx = state.tagEx.filter(function(x) { return x !== val; });
                renderTagSection();
                schedulePreview();
            }});
        });
        payload.noteIn.forEach(function(note) {
            entries.push({ label: "@" + note.name, isExclude: false, remove: function() {
                state.noteIn = state.noteIn.filter(function(x) { return x.uuid !== note.uuid; });
                renderNoteSection();
                schedulePreview();
            }});
        });
        payload.noteEx.forEach(function(note) {
            entries.push({ label: "^@" + note.name, isExclude: true, remove: function() {
                state.noteEx = state.noteEx.filter(function(x) { return x.uuid !== note.uuid; });
                renderNoteSection();
                schedulePreview();
            }});
        });
        if (state.searchTxt && state.searchTxt.trim()) {
            entries.push({ label: "text: " + state.searchTxt.trim(), isExclude: false, remove: function() {
                state.searchTxt = "";
                elKeyword.value = "";
                schedulePreview();
            }});
        }

        var count = entries.length;
        elActiveCount.textContent = count + (count === 1 ? " filter" : " filters");
        elActiveCount.className = "usg-badge" + (count > 0 ? " is-primary" : "");
        elStickyMeta.textContent = count === 0 ? "0 active filters" : count + (count === 1 ? " active filter" : " active filters");

        var meta = MODE_META[state.taskOrnote] || MODE_META[""];
        var groupCount = payload.groupIn.length + payload.groupEx.length;
        var tagCount = payload.tagIn.length + payload.tagEx.length;
        elGroupsBadge.textContent = meta.groups
            ? groupCount + " selected"
            : "Disabled in " + meta.name;
        elTagsBadge.textContent = meta.tags
            ? tagCount + " selected"
            : "Disabled in " + meta.name;
        elNotesBadge.textContent = meta.notes
            ? "1st included note used in URL"
            : "Disabled in " + meta.name + " URL";
        if (meta.keyword) {
            elKeywordBadge.classList.add("usg-hidden");
            elKeywordBadge.textContent = "";
        } else {
            elKeywordBadge.classList.remove("usg-hidden");
            elKeywordBadge.textContent = "Disabled in " + meta.name;
        }

        elActiveChips.innerHTML = "";
        if (count === 0) {
            elActiveSummary.classList.add("usg-hidden");
            return;
        }
        elActiveSummary.classList.remove("usg-hidden");
        entries.forEach(function(entry) {
            var chip = document.createElement("span");
            chip.className = "usg-chip " + (entry.isExclude ? "is-exc" : "is-inc");
            var label = document.createElement("span");
            label.textContent = entry.label;
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "usg-chip-remove";
            btn.textContent = "x";
            btn.setAttribute("aria-label", "Remove " + entry.label);
            btn.addEventListener("click", entry.remove);
            chip.appendChild(label);
            chip.appendChild(btn);
            elActiveChips.appendChild(chip);
        });
    }

    function renderModeState(autoCollapse) {
        var meta = MODE_META[state.taskOrnote] || MODE_META[""];
        elModeBadge.textContent = meta.label;
        Array.prototype.forEach.call(elModeTabs.querySelectorAll(".usg-mode-btn"), function(btn) {
            var active = btn.getAttribute("data-mode") === state.taskOrnote;
            btn.classList.toggle("is-active", active);
            btn.setAttribute("aria-selected", active ? "true" : "false");
        });

        var sectionConfigs = [
            { card: elGroupsCard, supported: meta.groups },
            { card: elTagsCard, supported: meta.tags },
            { card: elNotesCard, supported: meta.notes },
            { card: elKeywordCard, supported: meta.keyword }
        ];

        if (autoCollapse || !collapsedSections) {
            collapsedSections = collapsedSections || {};
            sectionConfigs.forEach(function(item) {
                collapsedSections[item.card.id] = !item.supported;
            });
        }

        sectionConfigs.forEach(function(item) {
            var isCollapsed = Boolean(collapsedSections && collapsedSections[item.card.id]);
            setCardCollapsed(item.card, isCollapsed);
        });

        syncDisabledControls();
        renderActiveSummary();
    }

    function renderGroups() {
        elGroupCats.innerHTML = "";
        var categories = [];
        var byCat = {};
        BOOT.groupOptions.forEach(function(opt) {
            var cat = opt.category || "Other";
            if (!byCat[cat]) {
                byCat[cat] = [];
                categories.push(cat);
            }
            byCat[cat].push(opt);
        });

        categories.forEach(function(cat) {
            var wrap = document.createElement("div");
            wrap.className = "usg-group-cat";
            var heading = document.createElement("div");
            heading.className = "usg-group-cat-title";
            heading.textContent = cat;
            wrap.appendChild(heading);

            var grid = document.createElement("div");
            grid.className = "usg-group-grid";

            byCat[cat].forEach(function(opt) {
                var isInc = state.groupIn.indexOf(opt.value) >= 0;
                var isExc = state.groupEx.indexOf(opt.value) >= 0;

                var pill = document.createElement("div");
                pill.className = "usg-group-pill" + (isInc ? " is-inc" : isExc ? " is-exc" : "");

                var nameEl = document.createElement("span");
                nameEl.className = "usg-group-name";
                var colonIdx = opt.label.indexOf(": ");
                nameEl.textContent = colonIdx >= 0 ? opt.label.slice(colonIdx + 2) : opt.label;
                pill.appendChild(nameEl);

                var incBtn = document.createElement("button");
                incBtn.type = "button";
                incBtn.className = "usg-mini-toggle" + (isInc ? " is-inc-active" : "");
                incBtn.textContent = "+";
                incBtn.title = "Include " + opt.value;
                incBtn.setAttribute("aria-pressed", isInc ? "true" : "false");
                incBtn.addEventListener("click", function() {
                    toggleListValue(state.groupIn, state.groupEx, opt.value);
                    renderGroups();
                    schedulePreview();
                });

                var excBtn = document.createElement("button");
                excBtn.type = "button";
                excBtn.className = "usg-mini-toggle" + (isExc ? " is-exc-active" : "");
                excBtn.textContent = "-";
                excBtn.title = "Exclude " + opt.value;
                excBtn.setAttribute("aria-pressed", isExc ? "true" : "false");
                excBtn.addEventListener("click", function() {
                    toggleListValue(state.groupEx, state.groupIn, opt.value);
                    renderGroups();
                    schedulePreview();
                });

                pill.appendChild(incBtn);
                pill.appendChild(excBtn);
                grid.appendChild(pill);
            });

            wrap.appendChild(grid);
            elGroupCats.appendChild(wrap);
        });
        syncDisabledControls();
        renderActiveSummary();
    }

    function renderChips(container, items, isExclude, getLabel, onRemove) {
        container.innerHTML = "";
        if (items.length === 0) {
            var empty = document.createElement("span");
            empty.className = "usg-url-placeholder";
            empty.textContent = "None";
            container.appendChild(empty);
            return;
        }
        items.forEach(function(item) {
            var chip = document.createElement("span");
            chip.className = "usg-chip " + (isExclude ? "is-exc" : "is-inc");
            var label = document.createElement("span");
            label.textContent = getLabel(item);
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "usg-chip-remove";
            btn.textContent = "x";
            btn.setAttribute("aria-label", "Remove " + getLabel(item));
            btn.addEventListener("click", function() {
                onRemove(item);
            });
            chip.appendChild(label);
            chip.appendChild(btn);
            container.appendChild(chip);
        });
    }

    function renderTagSection() {
        var filterText = elTagSearch.value.trim().toLowerCase();
        elTagPicker.innerHTML = "";

        var matches = BOOT.tags.filter(function(tag) {
            return !filterText || tag.text.toLowerCase().indexOf(filterText) >= 0;
        }).slice(0, 40);

        if (matches.length === 0) {
            var emptyRow = document.createElement("div");
            emptyRow.className = "usg-picker-row";
            emptyRow.textContent = BOOT.tags.length === 0
                ? "Type a tag above and press Enter (or + Inc / - Exc)."
                : "No matching tags. Press Enter or click + Inc / - Exc to add custom/nested tag.";
            elTagPicker.appendChild(emptyRow);
        } else {
            matches.forEach(function(tag) {
                var row = document.createElement("div");
                row.className = "usg-picker-row";

                var label = document.createElement("span");
                label.className = "usg-picker-label";
                if (tag.color) {
                    var dot = document.createElement("span");
                    dot.className = "usg-color-dot";
                    dot.style.backgroundColor = "#" + tag.color;
                    label.appendChild(dot);
                }
                var textSpan = document.createElement("span");
                textSpan.textContent = tag.text + (tag.noteCount ? " (" + tag.noteCount + ")" : "");
                label.appendChild(textSpan);

                var acts = document.createElement("span");
                acts.className = "usg-picker-actions";

                var incBtn = document.createElement("button");
                incBtn.type = "button";
                incBtn.className = "usg-btn usg-btn-sm";
                incBtn.textContent = state.tagIn.indexOf(tag.text) >= 0 ? "Included" : "+ Inc";
                incBtn.addEventListener("click", function() {
                    toggleListValue(state.tagIn, state.tagEx, tag.text);
                    renderTagSection();
                    schedulePreview();
                });

                var excBtn = document.createElement("button");
                excBtn.type = "button";
                excBtn.className = "usg-btn usg-btn-sm";
                excBtn.textContent = state.tagEx.indexOf(tag.text) >= 0 ? "Excluded" : "- Exc";
                excBtn.addEventListener("click", function() {
                    toggleListValue(state.tagEx, state.tagIn, tag.text);
                    renderTagSection();
                    schedulePreview();
                });

                acts.appendChild(incBtn);
                acts.appendChild(excBtn);
                row.appendChild(label);
                row.appendChild(acts);
                elTagPicker.appendChild(row);
            });
        }

        renderChips(elTagInChips, state.tagIn, false, function(t) { return t; }, function(t) {
            state.tagIn = state.tagIn.filter(function(item) { return item !== t; });
            renderTagSection();
            schedulePreview();
        });
        renderChips(elTagExcChips, state.tagEx, true, function(t) { return "^" + t; }, function(t) {
            state.tagEx = state.tagEx.filter(function(item) { return item !== t; });
            renderTagSection();
            schedulePreview();
        });
        syncDisabledControls();
        renderActiveSummary();
    }

    function renderNoteSection() {
        var filterText = elNoteSearch.value.trim().toLowerCase();
        elNotePicker.innerHTML = "";

        var matches = BOOT.notes.filter(function(note) {
            return !filterText || note.name.toLowerCase().indexOf(filterText) >= 0;
        }).slice(0, 40);

        if (matches.length === 0) {
            var emptyRow = document.createElement("div");
            emptyRow.className = "usg-picker-row";
            emptyRow.textContent = BOOT.notes.length === 0
                ? "No notes loaded."
                : "No notes match that search.";
            elNotePicker.appendChild(emptyRow);
        } else {
            matches.forEach(function(note) {
                var row = document.createElement("div");
                row.className = "usg-picker-row";

                var label = document.createElement("span");
                label.className = "usg-picker-label";
                label.textContent = note.name;
                label.title = note.name;

                var acts = document.createElement("span");
                acts.className = "usg-picker-actions";

                var incActive = state.noteIn.some(function(item) { return item.uuid === note.uuid; });
                var excActive = state.noteEx.some(function(item) { return item.uuid === note.uuid; });

                var incBtn = document.createElement("button");
                incBtn.type = "button";
                incBtn.className = "usg-btn usg-btn-sm";
                incBtn.textContent = incActive ? "Included" : "+ Inc";
                incBtn.addEventListener("click", function() {
                    toggleNoteValue(state.noteIn, state.noteEx, note);
                    renderNoteSection();
                    schedulePreview();
                });

                var excBtn = document.createElement("button");
                excBtn.type = "button";
                excBtn.className = "usg-btn usg-btn-sm";
                excBtn.textContent = excActive ? "Excluded" : "- Exc";
                excBtn.addEventListener("click", function() {
                    toggleNoteValue(state.noteEx, state.noteIn, note);
                    renderNoteSection();
                    schedulePreview();
                });

                acts.appendChild(incBtn);
                acts.appendChild(excBtn);
                row.appendChild(label);
                row.appendChild(acts);
                elNotePicker.appendChild(row);
            });
        }

        renderChips(elNoteInChips, state.noteIn, false, function(n) { return n.name; }, function(n) {
            state.noteIn = state.noteIn.filter(function(item) { return item.uuid !== n.uuid; });
            renderNoteSection();
            schedulePreview();
        });
        renderChips(elNoteExcChips, state.noteEx, true, function(n) { return "^" + n.name; }, function(n) {
            state.noteEx = state.noteEx.filter(function(item) { return item.uuid !== n.uuid; });
            renderNoteSection();
            schedulePreview();
        });
        syncDisabledControls();
        renderActiveSummary();
    }

    function renderPreview() {
        elUrlBox.innerHTML = "";
        var canOpenUrl = Boolean(preview.hasFilters && preview.hasModeMatch && preview.baseUrl);
        elUrlBox.classList.toggle("is-ready", canOpenUrl);

        if (canOpenUrl) {
            var link = document.createElement("a");
            link.id = "usg-generated-link";
            link.className = "usg-url-link";
            link.href = preview.baseUrl;
            link.textContent = preview.baseUrl;
            link.addEventListener("click", function(event) {
                event.preventDefault();
                handleNavigate();
            });
            elUrlBox.appendChild(link);
        } else {
            var placeholder = document.createElement("span");
            placeholder.className = "usg-url-placeholder";
            placeholder.textContent = !preview.hasFilters
                ? "Select at least one filter to generate a link."
                : "No selected filter applies to the current Search In mode.";
            elUrlBox.appendChild(placeholder);
        }

        elQueryBox.innerHTML = "";
        if (preview.baseSearch) {
            elQueryBox.textContent = preview.baseSearch;
        } else {
            var qEmpty = document.createElement("span");
            qEmpty.className = "usg-url-placeholder";
            qEmpty.textContent = "No query terms yet.";
            elQueryBox.appendChild(qEmpty);
        }

        var warnings = [];
        if (preview.hasFilters && !preview.hasModeMatch) {
            warnings.push("Selected filters are not supported in this Search In mode.");
        }
        if (preview.skippedFilters && preview.skippedFilters.length > 0) {
            warnings.push("Skipped in URL: " + preview.skippedFilters.join(", "));
        }
        if (preview.unknownGroups && preview.unknownGroups.length > 0) {
            elUnknownGroupsWarn.classList.remove("usg-hidden");
            elUnknownGroupsWarn.textContent = "Unrecognized groups: " + preview.unknownGroups.join(", ");
        } else {
            elUnknownGroupsWarn.classList.add("usg-hidden");
            elUnknownGroupsWarn.textContent = "";
        }

        if (warnings.length > 0) {
            elWarningBox.classList.remove("usg-hidden");
            elWarningBox.textContent = warnings.join(" | ");
        } else {
            elWarningBox.classList.add("usg-hidden");
            elWarningBox.textContent = "";
        }

        var canSaveReport = Boolean(preview.hasFilters && preview.hasModeMatch);
        elPreviewStateText.textContent = canOpenUrl ? "Link Ready" : preview.hasFilters ? "Mode Mismatch" : "Waiting";
        elPreviewState.className = "usg-badge" + (canOpenUrl ? " is-primary" : preview.hasFilters ? " is-warn" : "");

        elOpenBtn.disabled = !canOpenUrl;
        elCopyUrlBtn.disabled = !canOpenUrl;
        elCopyQueryBtn.disabled = !preview.baseSearch;
        elSaveNoteBtn.disabled = !canSaveReport;
        elInsertBtn.disabled = !(canSaveReport && BOOT.canInsertInNote);
        elStickyOpenBtn.disabled = !canOpenUrl;
        elStickyCopyBtn.disabled = !canOpenUrl;
        if (!BOOT.canInsertInNote) {
            elInsertBtn.title = "Open from a note selection to insert in-place, or use Save to New Note.";
        }
        updateHeight();
    }

    function refreshPreview() {
        var seq = ++previewSeq;
        callPlugin("preview", buildPayload()).then(function(res) {
            if (seq !== previewSeq || !res) return;
            preview = res;
            renderPreview();
        }).catch(function(err) {
            if (seq !== previewSeq) return;
            showStatus(err && err.message ? err.message : String(err), "error");
        });
    }

    function schedulePreview() {
        renderActiveSummary();
        persistStateLocally();
        showStatus("", "");
        clearTimeout(previewTimer);
        previewTimer = setTimeout(refreshPreview, 50);
    }

    function handleNavigate() {
        if (!preview.baseUrl) return;
        showStatus("Opening link in Amplenote...", "");
        callPlugin("navigate", { url: preview.baseUrl }).then(function() {
            showStatus("Navigated to search view.", "success");
        }).catch(function(err) {
            showStatus(err && err.message ? err.message : String(err), "error");
        });
    }

    function flashButtonText(buttonEl, tempText) {
        var span = buttonEl ? buttonEl.querySelector("span") : null;
        if (!span) return;
        var orig = span.textContent;
        span.textContent = tempText;
        setTimeout(function() {
            span.textContent = orig;
        }, 1400);
    }

    function copyText(text, label, buttonEl) {
        if (!text) return;
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
            navigator.clipboard.writeText(text).then(function() {
                showStatus(label + " copied to clipboard.", "success");
                flashButtonText(buttonEl, "Copied!");
            }).catch(function() {
                showStatus("Clipboard permission denied.", "error");
            });
            return;
        }
        showStatus("Clipboard API unavailable in this environment.", "error");
    }

    function addTagsFromInput(isExclude) {
        var tokens = splitCsv(elTagSearch.value);
        if (tokens.length === 0) return;
        tokens.forEach(function(tag) {
            if (isExclude) {
                toggleListValue(state.tagEx, state.tagIn, tag);
            } else {
                toggleListValue(state.tagIn, state.tagEx, tag);
            }
        });
        elTagSearch.value = "";
        renderTagSection();
        schedulePreview();
    }

    elThemeBtn.addEventListener("click", function() {
        applyThemeByIndex(themeIndex + 1, true);
        var theme = (BOOT.themes || [])[themeIndex];
        if (theme) {
            showStatus("Theme switched to " + theme.label + ".", "");
        }
    });

    elCollapseAllBtn.addEventListener("click", function() {
        setAllSectionsCollapsed(true);
    });

    elExpandAllBtn.addEventListener("click", function() {
        setAllSectionsCollapsed(false);
    });

    Array.prototype.forEach.call(document.querySelectorAll(".usg-preset-btn"), function(btn) {
        btn.addEventListener("click", function() {
            var preset = PRESETS[btn.getAttribute("data-preset")];
            if (!preset) return;
            state.taskOrnote = preset.taskOrnote;
            state.groupIn = preset.groupIn.slice();
            state.groupEx = [];
            state.groupExtraIn = "";
            state.groupExtraEx = "";
            elGroupExtraIn.value = "";
            elGroupExtraExc.value = "";
            renderModeState(true);
            renderGroups();
            persistStateLocally();
            refreshPreview();
            showStatus(preset.label, "success");
        });
    });

    Array.prototype.forEach.call(document.querySelectorAll(".usg-collapse-btn"), function(btn) {
        btn.addEventListener("click", function() {
            var targetId = btn.getAttribute("data-collapse-target");
            var card = targetId ? document.getElementById(targetId) : null;
            if (!card) return;
            var collapsed = card.classList.toggle("is-collapsed");
            btn.setAttribute("aria-expanded", collapsed ? "false" : "true");
            collapsedSections = collapsedSections || {};
            if (card.id) collapsedSections[card.id] = collapsed;
            persistStateLocally();
            callPlugin("saveUiState", buildStateSnapshot()).catch(function() {});
            updateHeight();
        });
    });

    Array.prototype.forEach.call(elModeTabs.querySelectorAll(".usg-mode-btn"), function(btn) {
        btn.addEventListener("click", function() {
            state.taskOrnote = btn.getAttribute("data-mode") || "";
            renderModeState(true);
            schedulePreview();
        });
    });

    elGroupExtraIn.addEventListener("input", function() {
        state.groupExtraIn = elGroupExtraIn.value;
        schedulePreview();
    });
    elGroupExtraExc.addEventListener("input", function() {
        state.groupExtraEx = elGroupExtraExc.value;
        schedulePreview();
    });

    document.getElementById("usg-tag-add-inc").addEventListener("click", function() {
        addTagsFromInput(false);
    });
    document.getElementById("usg-tag-add-exc").addEventListener("click", function() {
        addTagsFromInput(true);
    });

    elTagSearch.addEventListener("input", renderTagSection);
    elTagSearch.addEventListener("keydown", function(event) {
        if (event.key === "Enter") {
            event.preventDefault();
            addTagsFromInput(false);
        }
    });
    elNoteSearch.addEventListener("input", renderNoteSection);

    elExcludeSubtags.addEventListener("change", function() {
        state.excludeSubtags = elExcludeSubtags.checked;
        schedulePreview();
    });
    elKeyword.addEventListener("input", function() {
        state.searchTxt = elKeyword.value;
        schedulePreview();
    });
    elExactMatch.addEventListener("change", function() {
        state.exactMatch = elExactMatch.checked;
        schedulePreview();
    });

    Array.prototype.forEach.call(document.getElementById("usg-op-chips").querySelectorAll(".usg-op-btn"), function(btn) {
        btn.addEventListener("click", function() {
            var token = btn.getAttribute("data-insert") || "";
            elKeyword.value = (elKeyword.value || "") + token;
            state.searchTxt = elKeyword.value;
            elKeyword.focus();
            schedulePreview();
        });
    });

    elOpenBtn.addEventListener("click", handleNavigate);
    elStickyOpenBtn.addEventListener("click", handleNavigate);
    elCopyUrlBtn.addEventListener("click", function() { copyText(preview.baseUrl, "URL", elCopyUrlBtn); });
    elStickyCopyBtn.addEventListener("click", function() { copyText(preview.baseUrl, "URL", elStickyCopyBtn); });
    elCopyQueryBtn.addEventListener("click", function() { copyText(preview.baseSearch, "Search query", elCopyQueryBtn); });

    elSaveNoteBtn.addEventListener("click", function() {
        showStatus("Saving report to new note...", "");
        callPlugin("saveToNewNote", buildPayload()).then(function(res) {
            showStatus((res && res.message) || "Saved to URL-Search Report.", "success");
        }).catch(function(err) {
            showStatus(err && err.message ? err.message : String(err), "error");
        });
    });

    elInsertBtn.addEventListener("click", function() {
        showStatus("Inserting report into note...", "");
        callPlugin("insertReport", buildPayload()).then(function(res) {
            showStatus((res && res.message) || "Inserted report into note.", "success");
        }).catch(function(err) {
            showStatus(err && err.message ? err.message : String(err), "error");
        });
    });

    elResetBtn.addEventListener("click", function() {
        state = {
            taskOrnote: "",
            groupIn: [],
            groupEx: [],
            groupExtraIn: "",
            groupExtraEx: "",
            tagIn: [],
            tagEx: [],
            noteIn: [],
            noteEx: [],
            searchTxt: "",
            exactMatch: false,
            excludeSubtags: false
        };
        elGroupExtraIn.value = "";
        elGroupExtraExc.value = "";
        elTagSearch.value = "";
        elNoteSearch.value = "";
        elKeyword.value = "";
        elExactMatch.checked = false;
        elExcludeSubtags.checked = false;
        collapsedSections = null;
        try {
            if (window.localStorage) {
                window.localStorage.removeItem(STATE_STORAGE_KEY);
            }
        } catch (_err) {
            /* ignore storage restrictions */
        }
        callPlugin("resetState", {}).catch(function() {});
        renderModeState(true);
        renderGroups();
        renderTagSection();
        renderNoteSection();
        refreshPreview();
        showStatus("Filters reset.", "");
    });

    if (elExpandBtn) {
        elExpandBtn.addEventListener("click", function() {
            persistStateLocally();
            callPlugin("saveUiState", buildStateSnapshot()).then(function() {
                return callPlugin("openFullScreen", {});
            }).catch(function(err) {
                showStatus(err && err.message ? err.message : String(err), "error");
            });
        });
    }

    document.addEventListener("keydown", function(event) {
        if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
            if (preview.hasFilters && preview.hasModeMatch && preview.baseUrl) {
                event.preventDefault();
                handleNavigate();
            }
        } else if (event.key === "Escape") {
            showStatus("", "");
        }
    });

    initTheme();
    initSavedState();
    renderModeState(false);
    renderGroups();
    renderTagSection();
    renderNoteSection();
    renderPreview();
    if (!BOOT.initialPreview && (
        state.groupIn.length || state.groupEx.length || state.groupExtraIn || state.groupExtraEx ||
        state.tagIn.length || state.tagEx.length || state.noteIn.length || state.noteEx.length ||
        (state.searchTxt && state.searchTxt.trim())
    )) {
        refreshPreview();
    }
    if (typeof ResizeObserver === "function") {
        new ResizeObserver(updateHeight).observe(document.body);
    }
})();
</script>
</body>
</html>`;
}

// anp-04-url-search-gui/url-search-gui.js
var lastGuiState = null;
var hasRenderedEmbed = false;
function buildGuiStateSnapshot(payload = {}) {
  return {
    taskOrnote: typeof payload.taskOrnote === "string" ? payload.taskOrnote : "",
    groupIn: Array.isArray(payload.groupIn) ? payload.groupIn.slice() : [],
    groupEx: Array.isArray(payload.groupEx) ? payload.groupEx.slice() : [],
    groupExtraIn: typeof payload.groupExtraIn === "string" ? payload.groupExtraIn : "",
    groupExtraEx: typeof payload.groupExtraEx === "string" ? payload.groupExtraEx : "",
    tagIn: Array.isArray(payload.tagIn) ? payload.tagIn.slice() : [],
    tagEx: Array.isArray(payload.tagEx) ? payload.tagEx.slice() : [],
    noteIn: Array.isArray(payload.noteIn) ? payload.noteIn.slice() : [],
    noteEx: Array.isArray(payload.noteEx) ? payload.noteEx.slice() : [],
    searchTxt: typeof payload.searchTxt === "string" ? payload.searchTxt : "",
    exactMatch: Boolean(payload.exactMatch),
    excludeSubtags: Boolean(payload.excludeSubtags),
    collapsedSections: payload.collapsedSections && typeof payload.collapsedSections === "object" ? { ...payload.collapsedSections } : lastGuiState?.collapsedSections ? { ...lastGuiState.collapsedSections } : null
  };
}
function buildGuiPreview(payload) {
  const parsed = buildCriteriaFromGuiPayload(payload || {});
  const hasFilters = hasAnyFilter(parsed);
  const hasModeMatch = hasFilters && hasSupportedFiltersForMode(parsed);
  return {
    parsed,
    preview: {
      baseUrl: hasModeMatch ? buildSearchUrl(parsed) : "",
      baseSearch: buildSearchQuery(parsed),
      hasFilters,
      hasModeMatch,
      skippedFilters: getUnsupportedFiltersForMode(parsed),
      unknownGroups: parsed.unknownGroups
    }
  };
}
async function reportHandlerError(app, prefix, error) {
  console.error(prefix, error);
  if (app && typeof app === "object") {
    await showAlert(app, error?.message || String(error));
  }
}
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
        await reportHandlerError(app, "[URL-Search GUI] Execution error:", error);
      }
    }
  },
  appOption: {
    "Search GUI (Peek Viewer)": async (app) => {
      try {
        await openPeekViewer(app);
      } catch (error) {
        await reportHandlerError(app, "[URL-Search GUI] Peek Viewer launch failed:", error);
      }
    },
    "Search GUI (Full Screen)": async (app) => {
      try {
        await openFullScreenViewer(app);
      } catch (error) {
        await reportHandlerError(
          app,
          "[URL-Search GUI] Full Screen launch failed:",
          error
        );
      }
    }
  },
  async renderEmbed(app, ...args) {
    if (!hasRenderedEmbed) {
      setEmbedLoadingHTML(
        app,
        '<div style="padding:14px;font-family:sans-serif;">Loading URL-Search GUI...</div>'
      );
    }
    const [[notes], tags, styleProperties] = await Promise.all([
      fetchNoteHandles(app),
      fetchTagList(app),
      getEmbedStyleProperties(app)
    ]);
    hasRenderedEmbed = true;
    const fallbackTarget = args?.[0]?.view === "fullscreen" ? "section" : "peekViewer";
    const renderTarget = app?.context?.renderEmbedTarget || fallbackTarget;
    const canInsertInNote = typeof app?.context?.replaceSelection === "function";
    const initialPreview = lastGuiState ? buildGuiPreview(lastGuiState).preview : null;
    return renderSearchGuiHtml({
      styleProperties,
      renderTarget,
      notes,
      tags,
      canInsertInNote,
      initialState: lastGuiState,
      initialPreview
    });
  },
  async onEmbedCall(app, action, payload) {
    if (action === "preview") {
      if (payload && typeof payload === "object") {
        lastGuiState = buildGuiStateSnapshot(payload);
      }
      return buildGuiPreview(payload).preview;
    }
    if (action === "saveUiState") {
      if (payload && typeof payload === "object") {
        lastGuiState = buildGuiStateSnapshot(payload);
      }
      return { ok: true };
    }
    if (action === "resetState") {
      lastGuiState = null;
      return { ok: true };
    }
    if (action === "navigate") {
      await navigateToSearchUrl(app, payload?.url);
      return { ok: true };
    }
    if (action === "saveToNewNote" || action === "insertReport") {
      const { parsed, preview } = buildGuiPreview(payload);
      const { baseUrl, baseSearch, hasFilters, hasModeMatch } = preview;
      if (!hasFilters) throw new Error(MESSAGES.MISSING_FILTER);
      if (!hasModeMatch) throw new Error(MESSAGES.NO_MODE_MATCH);
      const resultText = buildReportSummary(parsed, baseSearch, baseUrl, /* @__PURE__ */ new Date());
      const actionMode = action === "saveToNewNote" ? "new_note" : "";
      await executeSearchAction(app, actionMode, baseUrl, resultText);
      return {
        ok: true,
        message: action === "saveToNewNote" ? "Saved to URL-Search Report." : "Inserted report into note."
      };
    }
    if (action === "openFullScreen") {
      await openFullScreenViewer(app);
      return { ok: true };
    }
    throw new Error(`Unsupported embed action: ${String(action ?? "")}`);
  }
};
var url_search_gui_default = USG;


return url_search_gui_default;
})()