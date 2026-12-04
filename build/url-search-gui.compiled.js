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
var MODE_CAPABILITIES = Object.fromEntries(
  Object.keys(MODE_LABELS).map((mode) => {
    const params = MODE_SUPPORTED_PARAMS[mode];
    const name = MODE_LABELS[mode];
    const parts = [];
    if (params.has("group")) parts.push("Groups");
    if (params.has("tag")) parts.push("Tags");
    if (params.has("references")) parts.push("Note Ref");
    if (params.has("query")) parts.push("Keyword");
    const label = mode === "calendar" ? "Supports: Note Reference only" : `Supports: ${parts.join(", ")}`;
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
var HISTORY_CONFIG = {
  max: 20,
  maxPinned: 3,
  storageKey: "usg_embed_history"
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
  allowedUrlPrefix: "https://www.amplenote.com/notes",
  allowedUrlHost: "www.amplenote.com",
  allowedUrlPathPrefix: "/notes",
  confirmTimeoutMs: 4e3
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
function isAllowedSearchUrl(url) {
  if (typeof url !== "string" || !url) return false;
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (parsed.protocol !== "https:") return false;
  if (parsed.host !== EMBED_CONFIG.allowedUrlHost) return false;
  const path = parsed.pathname;
  return path === EMBED_CONFIG.allowedUrlPathPrefix || path.startsWith(`${EMBED_CONFIG.allowedUrlPathPrefix}/`);
}
async function navigateToSearchUrl(app, url) {
  assertApp(app);
  if (!isAllowedSearchUrl(url)) {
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
      try {
        const navigated = await app.navigate(
          `${EMBED_CONFIG.pluginUrlPrefix}${app.context.pluginUUID}`
        );
        if (navigated === false) {
          console.warn("[URL-Search GUI] Full-screen plugin note navigation was rejected.");
        }
      } catch (navigationError) {
        console.warn("[URL-Search GUI] Full-screen plugin note navigation failed:", navigationError);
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
function detectPromptShape(result) {
  if (result.length >= CURRENT_INPUT_COUNT) {
    return "current";
  }
  const second = result[1];
  const looksLegacy = result.length >= 8 && (typeof result[0] === "string" || result[0] == null) && (typeof second === "string" || second == null) && (typeof result[2] === "string" || Array.isArray(result[2]) || result[2] == null);
  if (looksLegacy) {
    return "legacy";
  }
  throw new TypeError(
    `Unrecognized prompt result shape (length ${result.length}); expected the 12-input prompt tuple.`
  );
}
function parseSearchInputs(result) {
  if (!Array.isArray(result)) {
    throw new TypeError("Prompt result must be an array.");
  }
  if (detectPromptShape(result) === "current") {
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
  const [groupIn, groupEx, tagIn, tagEx, noteIn, noteEx, searchTxt, taskOrnote] = result;
  const tail = result.slice(8).filter((value) => value !== void 0 && value !== null);
  let exactMatch = false;
  let excludeSubtags = false;
  let actionResult;
  const boolTail = [];
  for (const value of tail) {
    if (typeof value === "boolean") boolTail.push(value);
  }
  if (boolTail.length > 0) {
    exactMatch = Boolean(boolTail[0]);
    excludeSubtags = boolTail.length > 1 ? Boolean(boolTail[1]) : false;
  }
  actionResult = tail.find((value) => typeof value === "string");
  if (actionResult === void 0) {
    actionResult = result[result.length - 1];
  }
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
  return display.replace(/[\r\n]+/g, " ").replace(/`/g, "'").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\|/g, "\\|").trim() || fallback;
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

/* Adaptive Responsive Grid \u2014 one column by default, two when the embed itself is wide.
   Container queries key off the embed's own width (not the host viewport), so a
   narrow Peek sidebar stays single-column even on a wide monitor. */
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

@container (min-width: 720px) {
    .usg-layout {
        grid-template-columns: minmax(0, 1.45fr) minmax(320px, 0.95fr);
        align-items: start;
    }

    .usg-preview-col {
        position: sticky;
        top: 14px;
    }
}

@container (max-width: 719px) {
    .usg-layout {
        grid-template-columns: minmax(0, 1fr);
    }

    .usg-preview-col {
        position: static;
    }
}

/* Fallback for hosts without container query support: drive the grid from the
   viewport but keep the Peek sidebar conservative (single column under 1100px). */
@supports not (container-type: inline-size) {
    @media (min-width: 900px) {
        .usg-layout {
            grid-template-columns: minmax(0, 1.45fr) minmax(330px, 0.95fr);
        }

        .usg-preview-col {
            position: sticky;
            top: 14px;
        }
    }

    @media (min-width: 1100px) {
        body[data-view="peek"] .usg-layout {
            grid-template-columns: minmax(0, 1.35fr) minmax(310px, 0.95fr);
        }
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

/* History button count pill */
.usg-count-pill {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 16px;
    height: 16px;
    padding: 0 4px;
    border-radius: 999px;
    background: var(--usg-primary-soft);
    color: var(--usg-inc-fg);
    font-size: 10px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
}

/* History modal (both Peek and Full Screen) */
.usg-history-modal {
    position: fixed;
    inset: 0;
    z-index: 60;
    display: flex;
    align-items: flex-start;
    justify-content: center;
    padding: 28px 16px;
    overflow-y: auto;
    background: rgba(15, 41, 46, 0.42);
    backdrop-filter: blur(2px);
}

.usg-history-modal.usg-hidden {
    display: none !important;
}

.usg-history-panel {
    width: 100%;
    max-width: 640px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 16px;
    border-radius: var(--usg-radius);
    border: 1px solid var(--usg-primary-border);
    background: var(--usg-surface-elevated);
    box-shadow: var(--usg-shadow-md);
}

.usg-history-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
}

.usg-history-hint {
    margin: 0;
    font-size: 11px;
    color: var(--usg-muted);
}

.usg-history-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-height: 60vh;
    overflow-y: auto;
}

.usg-history-empty {
    padding: 14px;
    text-align: center;
    font-size: 12px;
    color: var(--usg-muted);
    border: 1px dashed var(--usg-border);
    border-radius: var(--usg-radius-sm);
}

.usg-history-row {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 9px 10px;
    border: 1px solid var(--usg-border);
    border-radius: var(--usg-radius-sm);
    background: var(--usg-surface);
}

.usg-history-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--usg-muted);
}

.usg-history-mode {
    color: var(--usg-primary);
}

.usg-history-when {
    font-weight: 500;
    text-transform: none;
    letter-spacing: 0;
}

.usg-history-url {
    font-family: var(--usg-font-mono);
    font-size: 11px;
    color: var(--usg-inc-fg);
    text-decoration: underline;
    word-break: break-all;
}

.usg-history-query {
    font-family: var(--usg-font-mono);
    font-size: 11px;
    color: var(--usg-text);
    word-break: break-word;
}

.usg-history-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    justify-content: flex-end;
}

.usg-history-delete-btn:hover {
    color: var(--usg-exc-fg);
    border-color: var(--usg-exc-border);
    background: var(--usg-exc-bg);
}

/* Two-step destructive guard: armed state asks for a second click to confirm. */
.usg-btn.is-armed,
.usg-history-delete-btn.is-armed {
    color: var(--usg-exc-fg);
    border-color: var(--usg-exc-border);
    background: var(--usg-exc-bg);
    font-weight: 600;
    animation: usg-confirm-pulse 1s ease-in-out infinite;
}

.usg-btn.is-armed:hover,
.usg-history-delete-btn.is-armed:hover {
    color: var(--usg-exc-fg);
    border-color: var(--usg-exc-fg);
    background: var(--usg-exc-bg);
}

@keyframes usg-confirm-pulse {
    0%,
    100% {
        box-shadow: 0 0 0 0 var(--usg-exc-border);
    }
    50% {
        box-shadow: 0 0 0 3px var(--usg-exc-border);
    }
}

.usg-history-row.is-pinned {
    border-color: var(--usg-primary-border);
    background: var(--usg-primary-soft);
}

.usg-history-row.is-pinned .usg-history-mode::before {
    content: "\u{1F4CC} ";
}

.usg-btn.is-pinned {
    background: var(--usg-primary-soft);
    color: var(--usg-inc-fg);
    border-color: var(--usg-primary-border);
}

@media (max-width: 640px) {
    .usg-history-modal {
        padding: 0;
    }

    .usg-history-panel {
        max-width: 100%;
        min-height: 100%;
        border-radius: 0;
        padding: 14px 12px 22px;
    }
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

// anp-04-url-search-gui/lib/ui/embedScriptFactory.js
function createEmbedController(deps) {
  var win = deps.win;
  var doc = deps.doc;
  var boot = deps.boot;
  var H = deps.helpers;
  var config = deps.config;
  var THEME_STORAGE_KEY = "usg_embed_theme";
  var STATE_STORAGE_KEY = "usg_embed_state";
  var HISTORY_STORAGE_KEY = "usg_embed_history";
  var HISTORY_MAX = config.historyMax;
  var HISTORY_MAX_PINNED = config.historyMaxPinned;
  var CONFIRM_TIMEOUT_MS = config.confirmTimeoutMs || 4e3;
  var state = H.createEmptyState();
  var collapsedSections = null;
  var history = [];
  var preview = boot.initialPreview || {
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
  function byId(id) {
    return doc.getElementById(id);
  }
  var el = {
    modeTabs: byId("usg-mode-tabs"),
    modeBadge: byId("usg-mode-badge"),
    activeCount: byId("usg-active-count"),
    activeSummary: byId("usg-active-summary"),
    activeChips: byId("usg-active-chips"),
    groupsCard: byId("usg-groups-card"),
    groupsBadge: byId("usg-groups-badge"),
    groupCats: byId("usg-group-cats"),
    groupExtraIn: byId("usg-group-extra-in"),
    groupExtraExc: byId("usg-group-extra-exc"),
    unknownGroupsWarn: byId("usg-unknown-groups-warn"),
    tagsCard: byId("usg-tags-card"),
    tagsBadge: byId("usg-tags-badge"),
    excludeSubtags: byId("usg-exclude-subtags"),
    tagSearch: byId("usg-tag-search"),
    tagPicker: byId("usg-tag-picker"),
    tagInChips: byId("usg-tag-in-chips"),
    tagExcChips: byId("usg-tag-exc-chips"),
    notesCard: byId("usg-notes-card"),
    notesBadge: byId("usg-notes-badge"),
    noteSearch: byId("usg-note-search"),
    notePicker: byId("usg-note-picker"),
    noteInChips: byId("usg-note-in-chips"),
    noteExcChips: byId("usg-note-exc-chips"),
    keywordCard: byId("usg-keyword-card"),
    keywordBadge: byId("usg-keyword-badge"),
    keyword: byId("usg-keyword"),
    exactMatch: byId("usg-exact-match"),
    urlBox: byId("usg-url-box"),
    queryBox: byId("usg-query-box"),
    previewState: byId("usg-preview-state"),
    previewStateText: byId("usg-preview-state-text"),
    warningBox: byId("usg-warning-box"),
    statusBox: byId("usg-status-box"),
    openBtn: byId("usg-open-btn"),
    copyUrlBtn: byId("usg-copy-url-btn"),
    copyQueryBtn: byId("usg-copy-query-btn"),
    saveNoteBtn: byId("usg-save-note-btn"),
    saveHistoryBtn: byId("usg-save-history-btn"),
    resetBtn: byId("usg-reset-btn"),
    expandBtn: byId("usg-expand-btn"),
    themeBtn: byId("usg-theme-btn"),
    themeLabel: byId("usg-theme-label"),
    collapseAllBtn: byId("usg-collapse-all-btn"),
    expandAllBtn: byId("usg-expand-all-btn"),
    stickyMeta: byId("usg-sticky-meta"),
    stickyCopyBtn: byId("usg-sticky-copy-btn"),
    stickyOpenBtn: byId("usg-sticky-open-btn"),
    historyBtn: byId("usg-history-btn"),
    historyModal: byId("usg-history-modal"),
    historyList: byId("usg-history-list"),
    historyCloseBtn: byId("usg-history-close-btn"),
    historyClearBtn: byId("usg-history-clear-btn"),
    historyCount: byId("usg-history-count"),
    historyCountBadge: byId("usg-history-count-badge")
  };
  function updateHeight() {
    if (typeof win.setAmplenoteEmbedHeight === "function") {
      win.setAmplenoteEmbedHeight(doc.documentElement.scrollHeight);
    }
  }
  function callPlugin(action, payload) {
    if (typeof win.callAmplenotePlugin !== "function") {
      return Promise.reject(new Error("Host plugin bridge unavailable."));
    }
    return win.callAmplenotePlugin(action, payload);
  }
  function getStorage() {
    try {
      return win.localStorage || null;
    } catch {
      return null;
    }
  }
  function applyThemeByIndex(index, persist) {
    var themes = boot.themes || [];
    if (themes.length === 0) return;
    themeIndex = (index % themes.length + themes.length) % themes.length;
    var theme = themes[themeIndex];
    doc.documentElement.setAttribute("data-theme", theme.id);
    if (el.themeLabel) el.themeLabel.textContent = theme.label;
    if (el.themeBtn) el.themeBtn.setAttribute("aria-label", "Theme: " + theme.label + ". Click to cycle.");
    if (persist) {
      var storage = getStorage();
      if (storage) {
        try {
          storage.setItem(THEME_STORAGE_KEY, theme.id);
        } catch {
        }
      }
    }
  }
  function initTheme() {
    var themes = boot.themes || [];
    var savedId = "";
    var storage = getStorage();
    if (storage) {
      try {
        savedId = storage.getItem(THEME_STORAGE_KEY) || "";
      } catch {
        savedId = "";
      }
    }
    var foundIdx = themes.findIndex(function(t) {
      return t.id === savedId;
    });
    if (foundIdx >= 0) {
      applyThemeByIndex(foundIdx, false);
      return;
    }
    var prefersDark = typeof win.matchMedia === "function" && win.matchMedia("(prefers-color-scheme: dark)").matches;
    var defaultIdx = themes.findIndex(function(t) {
      return t.id === (prefersDark ? "dark-midnight" : "light-teal");
    });
    applyThemeByIndex(defaultIdx >= 0 ? defaultIdx : 0, false);
  }
  function buildStateSnapshot() {
    var snapshot = H.cloneState(state);
    snapshot.collapsedSections = collapsedSections ? Object.assign({}, collapsedSections) : null;
    return snapshot;
  }
  function persistStateLocally() {
    var storage = getStorage();
    if (!storage) return;
    try {
      storage.setItem(STATE_STORAGE_KEY, JSON.stringify(buildStateSnapshot()));
    } catch {
    }
  }
  function persistHistoryLocally() {
    var storage = getStorage();
    if (!storage) return;
    try {
      storage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
    }
  }
  function applySavedSnapshot(snap) {
    if (!snap || typeof snap !== "object") return false;
    var normalized = H.normalizeSnapshot(snap);
    state = normalized.state;
    if (normalized.collapsedSections) collapsedSections = normalized.collapsedSections;
    if (el.groupExtraIn) el.groupExtraIn.value = state.groupExtraIn;
    if (el.groupExtraExc) el.groupExtraExc.value = state.groupExtraEx;
    if (el.keyword) el.keyword.value = state.searchTxt;
    if (el.exactMatch) el.exactMatch.checked = state.exactMatch;
    if (el.excludeSubtags) el.excludeSubtags.checked = state.excludeSubtags;
    return true;
  }
  function initSavedState() {
    if (applySavedSnapshot(boot.initialState)) return;
    var storage = getStorage();
    if (!storage) return;
    try {
      var raw = storage.getItem(STATE_STORAGE_KEY);
      if (raw) applySavedSnapshot(JSON.parse(raw));
    } catch {
    }
  }
  function initHistory() {
    history = H.normalizeHistory(
      Array.isArray(boot.initialHistory) ? boot.initialHistory : [],
      HISTORY_MAX,
      HISTORY_MAX_PINNED
    );
    if (history.length > 0) return;
    var storage = getStorage();
    if (!storage) return;
    try {
      var raw = storage.getItem(HISTORY_STORAGE_KEY);
      if (raw) history = H.normalizeHistory(JSON.parse(raw), HISTORY_MAX, HISTORY_MAX_PINNED);
    } catch {
    }
  }
  function recordHistory2() {
    if (!preview || !preview.baseUrl || !preview.hasModeMatch) return;
    history = H.addHistoryEntry(
      history,
      { url: preview.baseUrl, baseSearch: preview.baseSearch, taskOrnote: state.taskOrnote },
      HISTORY_MAX
    );
    persistHistoryLocally();
    syncHistoryToHost();
    renderHistoryBadge();
  }
  function syncHistoryToHost() {
    callPlugin("saveHistory", history).catch(function() {
    });
  }
  function renderHistoryBadge() {
    var count = history.length || 0;
    var pinned = history.filter(function(item) {
      return item && item.pinned;
    }).length;
    if (el.historyCount) el.historyCount.textContent = String(count);
    if (el.historyCountBadge) {
      el.historyCountBadge.textContent = count + " saved" + (pinned > 0 ? " \xB7 " + pinned + " pinned" : "");
    }
  }
  function renderHistoryModal() {
    if (!el.historyList) return;
    el.historyList.textContent = "";
    renderHistoryBadge();
    if (history.length === 0) {
      var empty = doc.createElement("div");
      empty.className = "usg-history-empty";
      empty.textContent = "No links generated yet. Build a search to populate your history.";
      el.historyList.appendChild(empty);
      return;
    }
    history.forEach(function(entry, index) {
      var row = doc.createElement("div");
      row.className = "usg-history-row";
      var meta = doc.createElement("div");
      meta.className = "usg-history-meta";
      var modeLabel = doc.createElement("span");
      modeLabel.className = "usg-history-mode";
      var caps = H.getModeCapabilities(entry.taskOrnote, config.modeCapabilities);
      modeLabel.textContent = caps.name || "Notes";
      meta.appendChild(modeLabel);
      if (entry.at) {
        var when = doc.createElement("span");
        when.className = "usg-history-when";
        when.textContent = formatHistoryTime(entry.at);
        meta.appendChild(when);
      }
      var link = doc.createElement("a");
      link.className = "usg-history-url";
      link.href = entry.url;
      link.textContent = entry.url;
      link.addEventListener("click", function(event) {
        event.preventDefault();
        openHistoryEntry(entry, index);
      });
      var query = doc.createElement("div");
      query.className = "usg-history-query";
      query.textContent = entry.baseSearch || "(no query terms)";
      var actions = doc.createElement("div");
      actions.className = "usg-history-actions";
      var pinBtn = doc.createElement("button");
      pinBtn.type = "button";
      pinBtn.className = "usg-btn usg-btn-sm" + (entry.pinned ? " is-pinned" : "");
      pinBtn.textContent = entry.pinned ? "Unpin" : "Pin";
      pinBtn.title = entry.pinned ? "Unpin this link (pinned links are kept and never evicted)" : "Pin this link so it is never evicted (up to " + HISTORY_MAX_PINNED + ")";
      pinBtn.setAttribute("aria-pressed", entry.pinned ? "true" : "false");
      pinBtn.addEventListener("click", function() {
        togglePin(entry);
      });
      var restoreBtn = doc.createElement("button");
      restoreBtn.type = "button";
      restoreBtn.className = "usg-btn usg-btn-sm";
      restoreBtn.textContent = "Open";
      restoreBtn.addEventListener("click", function() {
        openHistoryEntry(entry, index);
      });
      var copyBtn = doc.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "usg-btn usg-btn-sm";
      copyBtn.textContent = "Copy";
      copyBtn.addEventListener("click", function() {
        copyText(entry.url, "History URL", copyBtn);
      });
      var deleteBtn = doc.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "usg-btn usg-btn-sm usg-history-delete-btn";
      deleteBtn.textContent = "Delete";
      deleteBtn.title = "Remove this link from history";
      deleteBtn.setAttribute("aria-label", "Delete history entry");
      deleteBtn.addEventListener(
        "click",
        guardDestructiveButton({
          getNode: function() {
            return deleteBtn;
          },
          originalText: "Delete",
          confirmText: "Confirm delete?",
          onConfirm: function() {
            deleteHistoryItem(entry);
          }
        })
      );
      actions.appendChild(pinBtn);
      actions.appendChild(restoreBtn);
      actions.appendChild(copyBtn);
      actions.appendChild(deleteBtn);
      if (entry.pinned) row.classList.add("is-pinned");
      row.appendChild(meta);
      row.appendChild(link);
      row.appendChild(query);
      row.appendChild(actions);
      el.historyList.appendChild(row);
      void caps;
    });
  }
  function togglePin(entry) {
    if (!entry) return;
    history = H.togglePinHistoryEntry(
      history,
      entry.url,
      entry.baseSearch,
      HISTORY_MAX_PINNED
    );
    persistHistoryLocally();
    syncHistoryToHost();
    renderHistoryModal();
    updateHeight();
  }
  function deleteHistoryItem(entry) {
    if (!entry) return;
    history = H.removeHistoryEntry(history, entry.url, entry.baseSearch);
    persistHistoryLocally();
    syncHistoryToHost();
    renderHistoryModal();
    updateHeight();
    showStatus("History entry deleted.", "");
  }
  function formatHistoryTime(iso) {
    var date = new Date(iso);
    if (isNaN(date.getTime())) return "";
    return date.toLocaleString();
  }
  function openHistoryEntry(entry) {
    if (!entry || !entry.url) return;
    showStatus("Opening link from history...", "");
    callPlugin("navigate", { url: entry.url }).then(function() {
      showStatus("Navigated to search view.", "success");
      closeHistoryModal();
    }).catch(function(err) {
      showStatus(err && err.message ? err.message : String(err), "error");
    });
  }
  function openHistoryModal() {
    if (!el.historyModal) return;
    renderHistoryModal();
    el.historyModal.classList.remove("usg-hidden");
    el.historyModal.setAttribute("aria-hidden", "false");
    updateHeight();
  }
  function closeHistoryModal() {
    if (!el.historyModal) return;
    el.historyModal.classList.add("usg-hidden");
    el.historyModal.setAttribute("aria-hidden", "true");
  }
  var activeConfirmRevert = null;
  function guardDestructiveButton(spec) {
    var armed = false;
    var timer = null;
    function resolveParts() {
      var node = typeof spec.getNode === "function" ? spec.getNode() : spec.getNode;
      if (!node) return null;
      return { node, label: node.querySelector("span") || node };
    }
    function revert() {
      if (timer) {
        win.clearTimeout(timer);
        timer = null;
      }
      armed = false;
      if (activeConfirmRevert === revert) activeConfirmRevert = null;
      var parts = resolveParts();
      if (!parts) return;
      parts.label.textContent = spec.originalText;
      parts.node.classList.remove("is-armed");
      parts.node.removeAttribute("data-confirm");
    }
    return function handleClick(event) {
      var parts = resolveParts();
      if (!parts) return null;
      if (!armed) {
        if (event && typeof event.preventDefault === "function") event.preventDefault();
        if (activeConfirmRevert && activeConfirmRevert !== revert) activeConfirmRevert();
        activeConfirmRevert = revert;
        armed = true;
        parts.label.textContent = spec.confirmText || "Confirm?";
        parts.node.classList.add("is-armed");
        parts.node.setAttribute("data-confirm", spec.confirmText || "Confirm?");
        timer = win.setTimeout(revert, CONFIRM_TIMEOUT_MS);
        return null;
      }
      revert();
      return spec.onConfirm();
    };
  }
  function clearHistory() {
    history = H.clearUnpinnedHistory(history);
    persistHistoryLocally();
    syncHistoryToHost();
    renderHistoryModal();
    updateHeight();
    showStatus(
      history.length > 0 ? "Unpinned history cleared (pinned entries kept)." : "History cleared.",
      ""
    );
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
      function(node) {
        node.disabled = disabled;
      }
    );
  }
  function syncDisabledControls() {
    var meta = H.getModeCapabilities(state.taskOrnote, config.modeCapabilities);
    setCardControlsDisabled(el.groupsCard, !meta.groups);
    setCardControlsDisabled(el.tagsCard, !meta.tags);
    setCardControlsDisabled(el.notesCard, !meta.notes);
    setCardControlsDisabled(el.keywordCard, !meta.keyword);
    if (el.exactMatch) el.exactMatch.disabled = !meta.keyword;
  }
  function setAllSectionsCollapsed(collapsed) {
    if (!collapsedSections) collapsedSections = {};
    Array.prototype.forEach.call(doc.querySelectorAll(".usg-collapsible"), function(card) {
      setCardCollapsed(card, collapsed);
      if (card.id) collapsedSections[card.id] = collapsed;
    });
    persistStateLocally();
    callPlugin("saveUiState", buildStateSnapshot()).catch(function() {
    });
    updateHeight();
  }
  function showStatus(message, tone) {
    if (!el.statusBox) return;
    if (!message) {
      el.statusBox.className = "usg-status usg-hidden";
      el.statusBox.textContent = "";
      updateHeight();
      return;
    }
    el.statusBox.className = "usg-status" + (tone ? " is-" + tone : "");
    el.statusBox.textContent = message;
    updateHeight();
  }
  function renderActiveSummary() {
    var payload = H.buildCriteriaPayload(state);
    var entries = [];
    payload.groupIn.forEach(function(val) {
      entries.push({
        label: "group: " + val,
        isExclude: false,
        remove: function() {
          state = H.toggleGroupInclude(state, val);
          if (el.groupExtraIn) el.groupExtraIn.value = state.groupExtraIn;
          renderGroups();
          schedulePreview();
        }
      });
    });
    payload.groupEx.forEach(function(val) {
      entries.push({
        label: "^group: " + val,
        isExclude: true,
        remove: function() {
          state = H.toggleGroupExclude(state, val);
          if (el.groupExtraExc) el.groupExtraExc.value = state.groupExtraEx;
          renderGroups();
          schedulePreview();
        }
      });
    });
    payload.tagIn.forEach(function(val) {
      entries.push({
        label: "#" + val,
        isExclude: false,
        remove: function() {
          state = H.toggleTagInclude(state, val);
          renderTagSection();
          schedulePreview();
        }
      });
    });
    payload.tagEx.forEach(function(val) {
      entries.push({
        label: "^#" + val,
        isExclude: true,
        remove: function() {
          state = H.toggleTagExclude(state, val);
          renderTagSection();
          schedulePreview();
        }
      });
    });
    payload.noteIn.forEach(function(note) {
      entries.push({
        label: "@" + note.name,
        isExclude: false,
        remove: function() {
          state = H.toggleNote(state, note, "in");
          renderNoteSection();
          schedulePreview();
        }
      });
    });
    payload.noteEx.forEach(function(note) {
      entries.push({
        label: "^@" + note.name,
        isExclude: true,
        remove: function() {
          state = H.toggleNote(state, note, "ex");
          renderNoteSection();
          schedulePreview();
        }
      });
    });
    if (state.searchTxt && state.searchTxt.trim()) {
      entries.push({
        label: "text: " + state.searchTxt.trim(),
        isExclude: false,
        remove: function() {
          state.searchTxt = "";
          if (el.keyword) el.keyword.value = "";
          schedulePreview();
        }
      });
    }
    var count = entries.length;
    if (el.activeCount) {
      el.activeCount.textContent = count + (count === 1 ? " filter" : " filters");
      el.activeCount.className = "usg-badge" + (count > 0 ? " is-primary" : "");
    }
    if (el.stickyMeta) {
      el.stickyMeta.textContent = count === 0 ? "0 active filters" : count + (count === 1 ? " active filter" : " active filters");
    }
    var meta = H.getModeCapabilities(state.taskOrnote, config.modeCapabilities);
    var groupCount = payload.groupIn.length + payload.groupEx.length;
    var tagCount = payload.tagIn.length + payload.tagEx.length;
    if (el.groupsBadge) {
      el.groupsBadge.textContent = meta.groups ? groupCount + " selected" : "Disabled in " + meta.name;
    }
    if (el.tagsBadge) {
      el.tagsBadge.textContent = meta.tags ? tagCount + " selected" : "Disabled in " + meta.name;
    }
    if (el.notesBadge) {
      el.notesBadge.textContent = meta.notes ? "1st included note used in URL" : "Disabled in " + meta.name + " URL";
    }
    if (el.keywordBadge) {
      if (meta.keyword) {
        el.keywordBadge.classList.add("usg-hidden");
        el.keywordBadge.textContent = "";
      } else {
        el.keywordBadge.classList.remove("usg-hidden");
        el.keywordBadge.textContent = "Disabled in " + meta.name;
      }
    }
    if (!el.activeChips || !el.activeSummary) return;
    el.activeChips.textContent = "";
    if (count === 0) {
      el.activeSummary.classList.add("usg-hidden");
      return;
    }
    el.activeSummary.classList.remove("usg-hidden");
    entries.forEach(function(entry) {
      var chip = doc.createElement("span");
      chip.className = "usg-chip " + (entry.isExclude ? "is-exc" : "is-inc");
      var label = doc.createElement("span");
      label.textContent = entry.label;
      var btn = doc.createElement("button");
      btn.type = "button";
      btn.className = "usg-chip-remove";
      btn.textContent = "x";
      btn.setAttribute("aria-label", "Remove " + entry.label);
      btn.addEventListener("click", entry.remove);
      chip.appendChild(label);
      chip.appendChild(btn);
      el.activeChips.appendChild(chip);
    });
  }
  function renderModeState(autoCollapse) {
    var meta = H.getModeCapabilities(state.taskOrnote, config.modeCapabilities);
    if (el.modeBadge) el.modeBadge.textContent = meta.label;
    if (el.modeTabs) {
      Array.prototype.forEach.call(el.modeTabs.querySelectorAll(".usg-mode-btn"), function(btn) {
        var active = btn.getAttribute("data-mode") === state.taskOrnote;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });
    }
    var sectionConfigs = [
      { card: el.groupsCard, supported: meta.groups },
      { card: el.tagsCard, supported: meta.tags },
      { card: el.notesCard, supported: meta.notes },
      { card: el.keywordCard, supported: meta.keyword }
    ];
    if (autoCollapse || !collapsedSections) {
      collapsedSections = collapsedSections || {};
      sectionConfigs.forEach(function(item) {
        if (item.card && item.card.id) collapsedSections[item.card.id] = !item.supported;
      });
    }
    sectionConfigs.forEach(function(item) {
      var isCollapsed = Boolean(collapsedSections && collapsedSections[item.card && item.card.id]);
      setCardCollapsed(item.card, isCollapsed);
    });
    syncDisabledControls();
    renderActiveSummary();
  }
  function renderGroups() {
    if (!el.groupCats) return;
    el.groupCats.textContent = "";
    var categories = [];
    var byCat = {};
    (boot.groupOptions || []).forEach(function(opt) {
      var cat = opt.category || "Other";
      if (!byCat[cat]) {
        byCat[cat] = [];
        categories.push(cat);
      }
      byCat[cat].push(opt);
    });
    var merged = H.getMergedGroups(state);
    categories.forEach(function(cat) {
      var wrap = doc.createElement("div");
      wrap.className = "usg-group-cat";
      var heading = doc.createElement("div");
      heading.className = "usg-group-cat-title";
      heading.textContent = cat;
      wrap.appendChild(heading);
      var grid = doc.createElement("div");
      grid.className = "usg-group-grid";
      byCat[cat].forEach(function(opt) {
        var isInc = merged.groupIn.indexOf(opt.value) >= 0;
        var isExc = merged.groupEx.indexOf(opt.value) >= 0;
        var pill = doc.createElement("div");
        pill.className = "usg-group-pill" + (isInc ? " is-inc" : isExc ? " is-exc" : "");
        var nameEl = doc.createElement("span");
        nameEl.className = "usg-group-name";
        var colonIdx = opt.label.indexOf(": ");
        nameEl.textContent = colonIdx >= 0 ? opt.label.slice(colonIdx + 2) : opt.label;
        pill.appendChild(nameEl);
        var incBtn = doc.createElement("button");
        incBtn.type = "button";
        incBtn.className = "usg-mini-toggle" + (isInc ? " is-inc-active" : "");
        incBtn.textContent = "+";
        incBtn.title = "Include " + opt.value;
        incBtn.setAttribute("aria-pressed", isInc ? "true" : "false");
        incBtn.addEventListener("click", function() {
          state = H.toggleGroupInclude(state, opt.value);
          if (el.groupExtraIn) el.groupExtraIn.value = state.groupExtraIn;
          if (el.groupExtraExc) el.groupExtraExc.value = state.groupExtraEx;
          renderGroups();
          schedulePreview();
        });
        var excBtn = doc.createElement("button");
        excBtn.type = "button";
        excBtn.className = "usg-mini-toggle" + (isExc ? " is-exc-active" : "");
        excBtn.textContent = "-";
        excBtn.title = "Exclude " + opt.value;
        excBtn.setAttribute("aria-pressed", isExc ? "true" : "false");
        excBtn.addEventListener("click", function() {
          state = H.toggleGroupExclude(state, opt.value);
          if (el.groupExtraIn) el.groupExtraIn.value = state.groupExtraIn;
          if (el.groupExtraExc) el.groupExtraExc.value = state.groupExtraEx;
          renderGroups();
          schedulePreview();
        });
        pill.appendChild(incBtn);
        pill.appendChild(excBtn);
        grid.appendChild(pill);
      });
      wrap.appendChild(grid);
      el.groupCats.appendChild(wrap);
    });
    syncDisabledControls();
    renderActiveSummary();
  }
  function renderChips(container, items, isExclude, getLabel, onRemove) {
    if (!container) return;
    container.textContent = "";
    if (items.length === 0) {
      var empty = doc.createElement("span");
      empty.className = "usg-url-placeholder";
      empty.textContent = "None";
      container.appendChild(empty);
      return;
    }
    items.forEach(function(item) {
      var chip = doc.createElement("span");
      chip.className = "usg-chip " + (isExclude ? "is-exc" : "is-inc");
      var label = doc.createElement("span");
      label.textContent = getLabel(item);
      var btn = doc.createElement("button");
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
    if (!el.tagPicker) return;
    var filterText = el.tagSearch ? el.tagSearch.value.trim().toLowerCase() : "";
    el.tagPicker.textContent = "";
    var matches = (boot.tags || []).filter(function(tag) {
      return !filterText || tag.text.toLowerCase().indexOf(filterText) >= 0;
    }).slice(0, 40);
    if (matches.length === 0) {
      var emptyRow = doc.createElement("div");
      emptyRow.className = "usg-picker-row";
      emptyRow.textContent = (boot.tags || []).length === 0 ? "Type a tag above and press Enter (or + Inc / - Exc)." : "No matching tags. Press Enter or click + Inc / - Exc to add custom/nested tag.";
      el.tagPicker.appendChild(emptyRow);
    } else {
      matches.forEach(function(tag) {
        var row = doc.createElement("div");
        row.className = "usg-picker-row";
        var label = doc.createElement("span");
        label.className = "usg-picker-label";
        var safeColor = H.sanitizeHexColor(tag.color);
        if (safeColor) {
          var dot = doc.createElement("span");
          dot.className = "usg-color-dot";
          dot.style.backgroundColor = safeColor;
          label.appendChild(dot);
        }
        var textSpan = doc.createElement("span");
        textSpan.textContent = tag.text + (tag.noteCount ? " (" + tag.noteCount + ")" : "");
        label.appendChild(textSpan);
        var acts = doc.createElement("span");
        acts.className = "usg-picker-actions";
        var incBtn = doc.createElement("button");
        incBtn.type = "button";
        incBtn.className = "usg-btn usg-btn-sm";
        incBtn.textContent = state.tagIn.indexOf(tag.text) >= 0 ? "Included" : "+ Inc";
        incBtn.addEventListener("click", function() {
          state = H.toggleTagInclude(state, tag.text);
          renderTagSection();
          schedulePreview();
        });
        var excBtn = doc.createElement("button");
        excBtn.type = "button";
        excBtn.className = "usg-btn usg-btn-sm";
        excBtn.textContent = state.tagEx.indexOf(tag.text) >= 0 ? "Excluded" : "- Exc";
        excBtn.addEventListener("click", function() {
          state = H.toggleTagExclude(state, tag.text);
          renderTagSection();
          schedulePreview();
        });
        acts.appendChild(incBtn);
        acts.appendChild(excBtn);
        row.appendChild(label);
        row.appendChild(acts);
        el.tagPicker.appendChild(row);
      });
    }
    renderChips(el.tagInChips, state.tagIn, false, function(t) {
      return t;
    }, function(t) {
      state = H.toggleTagInclude(state, t);
      renderTagSection();
      schedulePreview();
    });
    renderChips(el.tagExcChips, state.tagEx, true, function(t) {
      return "^" + t;
    }, function(t) {
      state = H.toggleTagExclude(state, t);
      renderTagSection();
      schedulePreview();
    });
    syncDisabledControls();
    renderActiveSummary();
  }
  function renderNoteSection() {
    if (!el.notePicker) return;
    var filterText = el.noteSearch ? el.noteSearch.value.trim().toLowerCase() : "";
    el.notePicker.textContent = "";
    var matches = (boot.notes || []).filter(function(note) {
      return !filterText || note.name.toLowerCase().indexOf(filterText) >= 0;
    }).slice(0, 40);
    if (matches.length === 0) {
      var emptyRow = doc.createElement("div");
      emptyRow.className = "usg-picker-row";
      emptyRow.textContent = (boot.notes || []).length === 0 ? "No notes loaded." : "No notes match that search.";
      el.notePicker.appendChild(emptyRow);
    } else {
      matches.forEach(function(note) {
        var row = doc.createElement("div");
        row.className = "usg-picker-row";
        var label = doc.createElement("span");
        label.className = "usg-picker-label";
        label.textContent = note.name;
        label.title = note.name;
        var acts = doc.createElement("span");
        acts.className = "usg-picker-actions";
        var incActive = state.noteIn.some(function(item) {
          return item.uuid === note.uuid;
        });
        var excActive = state.noteEx.some(function(item) {
          return item.uuid === note.uuid;
        });
        var incBtn = doc.createElement("button");
        incBtn.type = "button";
        incBtn.className = "usg-btn usg-btn-sm";
        incBtn.textContent = incActive ? "Included" : "+ Inc";
        incBtn.addEventListener("click", function() {
          state = H.toggleNote(state, note, "in");
          renderNoteSection();
          schedulePreview();
        });
        var excBtn = doc.createElement("button");
        excBtn.type = "button";
        excBtn.className = "usg-btn usg-btn-sm";
        excBtn.textContent = excActive ? "Excluded" : "- Exc";
        excBtn.addEventListener("click", function() {
          state = H.toggleNote(state, note, "ex");
          renderNoteSection();
          schedulePreview();
        });
        acts.appendChild(incBtn);
        acts.appendChild(excBtn);
        row.appendChild(label);
        row.appendChild(acts);
        el.notePicker.appendChild(row);
      });
    }
    renderChips(el.noteInChips, state.noteIn, false, function(n) {
      return n.name;
    }, function(n) {
      state = H.toggleNote(state, n, "in");
      renderNoteSection();
      schedulePreview();
    });
    renderChips(el.noteExcChips, state.noteEx, true, function(n) {
      return "^" + n.name;
    }, function(n) {
      state = H.toggleNote(state, n, "ex");
      renderNoteSection();
      schedulePreview();
    });
    syncDisabledControls();
    renderActiveSummary();
  }
  function renderPreview() {
    if (!el.urlBox) return;
    el.urlBox.textContent = "";
    var canOpenUrl = Boolean(preview.hasFilters && preview.hasModeMatch && preview.baseUrl);
    el.urlBox.classList.toggle("is-ready", canOpenUrl);
    if (canOpenUrl) {
      var link = doc.createElement("a");
      link.id = "usg-generated-link";
      link.className = "usg-url-link";
      link.href = preview.baseUrl;
      link.textContent = preview.baseUrl;
      link.addEventListener("click", function(event) {
        event.preventDefault();
        handleNavigate();
      });
      el.urlBox.appendChild(link);
    } else {
      var placeholder = doc.createElement("span");
      placeholder.className = "usg-url-placeholder";
      placeholder.textContent = !preview.hasFilters ? "Select at least one filter to generate a link." : "No selected filter applies to the current Search In mode.";
      el.urlBox.appendChild(placeholder);
    }
    if (el.queryBox) {
      el.queryBox.textContent = "";
      if (preview.baseSearch) {
        el.queryBox.textContent = preview.baseSearch;
      } else {
        var qEmpty = doc.createElement("span");
        qEmpty.className = "usg-url-placeholder";
        qEmpty.textContent = "No query terms yet.";
        el.queryBox.appendChild(qEmpty);
      }
    }
    var warnings = [];
    if (preview.hasFilters && !preview.hasModeMatch) {
      warnings.push("Selected filters are not supported in this Search In mode.");
    }
    if (preview.skippedFilters && preview.skippedFilters.length > 0) {
      warnings.push("Skipped in URL: " + preview.skippedFilters.join(", "));
    }
    if (el.unknownGroupsWarn) {
      if (preview.unknownGroups && preview.unknownGroups.length > 0) {
        el.unknownGroupsWarn.classList.remove("usg-hidden");
        el.unknownGroupsWarn.textContent = "Unrecognized groups: " + preview.unknownGroups.join(", ");
      } else {
        el.unknownGroupsWarn.classList.add("usg-hidden");
        el.unknownGroupsWarn.textContent = "";
      }
    }
    if (el.warningBox) {
      if (warnings.length > 0) {
        el.warningBox.classList.remove("usg-hidden");
        el.warningBox.textContent = warnings.join(" | ");
      } else {
        el.warningBox.classList.add("usg-hidden");
        el.warningBox.textContent = "";
      }
    }
    var canSaveReport = Boolean(preview.hasFilters && preview.hasModeMatch);
    if (el.previewStateText) {
      el.previewStateText.textContent = canOpenUrl ? "Link Ready" : preview.hasFilters ? "Mode Mismatch" : "Waiting";
    }
    if (el.previewState) {
      el.previewState.className = "usg-badge" + (canOpenUrl ? " is-primary" : preview.hasFilters ? " is-warn" : "");
    }
    if (el.openBtn) el.openBtn.disabled = !canOpenUrl;
    if (el.copyUrlBtn) el.copyUrlBtn.disabled = !canOpenUrl;
    if (el.copyQueryBtn) el.copyQueryBtn.disabled = !preview.baseSearch;
    if (el.saveNoteBtn) el.saveNoteBtn.disabled = !canSaveReport;
    if (el.saveHistoryBtn) el.saveHistoryBtn.disabled = !canOpenUrl;
    if (el.stickyOpenBtn) el.stickyOpenBtn.disabled = !canOpenUrl;
    if (el.stickyCopyBtn) el.stickyCopyBtn.disabled = !canOpenUrl;
    updateHeight();
  }
  function resetPreview() {
    preview = {
      baseUrl: "",
      baseSearch: "",
      hasFilters: false,
      hasModeMatch: false,
      skippedFilters: [],
      unknownGroups: []
    };
    renderPreview();
  }
  function buildPreviewPayload() {
    var payload = H.buildCriteriaPayload(state);
    payload._state = buildStateSnapshot();
    return payload;
  }
  function refreshPreview() {
    var seq = ++previewSeq;
    callPlugin("preview", buildPreviewPayload()).then(function(res) {
      if (seq !== previewSeq || !res) return;
      preview = res;
      renderPreview();
    }).catch(function(err) {
      if (seq !== previewSeq) return;
      resetPreview();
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
      recordHistory2();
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
    if (win.navigator && win.navigator.clipboard && typeof win.navigator.clipboard.writeText === "function") {
      win.navigator.clipboard.writeText(text).then(function() {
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
    if (!el.tagSearch) return;
    var tokens = H.splitCsv(el.tagSearch.value);
    if (tokens.length === 0) return;
    tokens.forEach(function(tag) {
      state = isExclude ? H.toggleTagExclude(state, tag) : H.toggleTagInclude(state, tag);
    });
    el.tagSearch.value = "";
    renderTagSection();
    schedulePreview();
  }
  function applyPreset(preset) {
    if (!preset) return;
    state.taskOrnote = preset.taskOrnote || "";
    state.groupIn = (preset.groupIn || []).slice();
    state.groupEx = [];
    state.groupExtraIn = "";
    state.groupExtraEx = "";
    if (el.groupExtraIn) el.groupExtraIn.value = "";
    if (el.groupExtraExc) el.groupExtraExc.value = "";
    renderModeState(true);
    renderGroups();
    persistStateLocally();
    refreshPreview();
    showStatus(preset.label, "success");
  }
  function resetAll() {
    state = H.createEmptyState();
    collapsedSections = null;
    if (el.groupExtraIn) el.groupExtraIn.value = "";
    if (el.groupExtraExc) el.groupExtraExc.value = "";
    if (el.tagSearch) el.tagSearch.value = "";
    if (el.noteSearch) el.noteSearch.value = "";
    if (el.keyword) el.keyword.value = "";
    if (el.exactMatch) el.exactMatch.checked = false;
    if (el.excludeSubtags) el.excludeSubtags.checked = false;
    var storage = getStorage();
    if (storage) {
      try {
        storage.removeItem(STATE_STORAGE_KEY);
      } catch {
      }
    }
    callPlugin("resetState", {}).catch(function() {
    });
    renderModeState(true);
    renderGroups();
    renderTagSection();
    renderNoteSection();
    refreshPreview();
    showStatus("Filters reset.", "");
  }
  var listeners = [
    [el.themeBtn, "click", function() {
      applyThemeByIndex(themeIndex + 1, true);
      var theme = (boot.themes || [])[themeIndex];
      if (theme) showStatus("Theme switched to " + theme.label + ".", "");
    }],
    [el.collapseAllBtn, "click", function() {
      setAllSectionsCollapsed(true);
    }],
    [el.expandAllBtn, "click", function() {
      setAllSectionsCollapsed(false);
    }],
    [el.groupExtraIn, "input", function() {
      state.groupExtraIn = el.groupExtraIn.value;
      renderGroups();
      schedulePreview();
    }],
    [el.groupExtraExc, "input", function() {
      state.groupExtraEx = el.groupExtraExc.value;
      renderGroups();
      schedulePreview();
    }],
    [byId("usg-tag-add-inc"), "click", function() {
      addTagsFromInput(false);
    }],
    [byId("usg-tag-add-exc"), "click", function() {
      addTagsFromInput(true);
    }],
    [el.tagSearch, "input", renderTagSection],
    [el.tagSearch, "keydown", function(event) {
      if (event.key === "Enter") {
        event.preventDefault();
        addTagsFromInput(false);
      }
    }],
    [el.noteSearch, "input", renderNoteSection],
    [el.excludeSubtags, "change", function() {
      state.excludeSubtags = el.excludeSubtags.checked;
      schedulePreview();
    }],
    [el.keyword, "input", function() {
      state.searchTxt = el.keyword.value;
      schedulePreview();
    }],
    [el.exactMatch, "change", function() {
      state.exactMatch = el.exactMatch.checked;
      schedulePreview();
    }],
    [el.openBtn, "click", handleNavigate],
    [el.stickyOpenBtn, "click", handleNavigate],
    [el.copyUrlBtn, "click", function() {
      copyText(preview.baseUrl, "URL", el.copyUrlBtn);
    }],
    [el.stickyCopyBtn, "click", function() {
      copyText(preview.baseUrl, "URL", el.stickyCopyBtn);
    }],
    [el.copyQueryBtn, "click", function() {
      copyText(preview.baseSearch, "Search query", el.copyQueryBtn);
    }],
    [el.saveNoteBtn, "click", function() {
      showStatus("Saving report to new note...", "");
      callPlugin("saveToNewNote", buildPreviewPayload()).then(function(res) {
        recordHistory2();
        showStatus(res && res.message || "Saved to URL-Search Report.", "success");
      }).catch(function(err) {
        showStatus(err && err.message ? err.message : String(err), "error");
      });
    }],
    [el.saveHistoryBtn, "click", function() {
      if (!preview || !preview.baseUrl || !preview.hasModeMatch) return;
      recordHistory2();
      flashButtonText(el.saveHistoryBtn, "Saved!");
      showStatus("Saved link to history.", "success");
    }],
    [
      el.resetBtn,
      "click",
      guardDestructiveButton({
        getNode: function() {
          return el.resetBtn;
        },
        originalText: "Reset",
        confirmText: "Confirm reset?",
        onConfirm: resetAll
      })
    ],
    [el.expandBtn, "click", function() {
      persistStateLocally();
      callPlugin("saveUiState", buildStateSnapshot()).then(function() {
        return callPlugin("openFullScreen", {});
      }).catch(function(err) {
        showStatus(err && err.message ? err.message : String(err), "error");
      });
    }],
    [el.historyBtn, "click", openHistoryModal],
    [el.historyCloseBtn, "click", closeHistoryModal],
    [
      el.historyClearBtn,
      "click",
      guardDestructiveButton({
        getNode: function() {
          return el.historyClearBtn;
        },
        originalText: "Clear",
        confirmText: "Confirm clear?",
        onConfirm: clearHistory
      })
    ]
  ];
  function bindListeners() {
    listeners.forEach(function(entry) {
      var node = entry[0];
      if (!node || typeof node.addEventListener !== "function") return;
      node.addEventListener(entry[1], entry[2]);
    });
    Array.prototype.forEach.call(doc.querySelectorAll(".usg-preset-btn"), function(btn) {
      btn.addEventListener("click", function() {
        applyPreset(config.presets[btn.getAttribute("data-preset")]);
      });
    });
    Array.prototype.forEach.call(doc.querySelectorAll(".usg-collapse-btn"), function(btn) {
      btn.addEventListener("click", function() {
        var targetId = btn.getAttribute("data-collapse-target");
        var card = targetId ? doc.getElementById(targetId) : null;
        if (!card) return;
        var collapsed = card.classList.toggle("is-collapsed");
        btn.setAttribute("aria-expanded", collapsed ? "false" : "true");
        collapsedSections = collapsedSections || {};
        if (card.id) collapsedSections[card.id] = collapsed;
        persistStateLocally();
        callPlugin("saveUiState", buildStateSnapshot()).catch(function() {
        });
        updateHeight();
      });
    });
    if (el.modeTabs) {
      Array.prototype.forEach.call(el.modeTabs.querySelectorAll(".usg-mode-btn"), function(btn) {
        btn.addEventListener("click", function() {
          state.taskOrnote = btn.getAttribute("data-mode") || "";
          renderModeState(true);
          schedulePreview();
        });
      });
    }
    var opChips = byId("usg-op-chips");
    if (opChips) {
      Array.prototype.forEach.call(opChips.querySelectorAll(".usg-op-btn"), function(btn) {
        btn.addEventListener("click", function() {
          var token = btn.getAttribute("data-insert") || "";
          if (!el.keyword) return;
          el.keyword.value = (el.keyword.value || "") + token;
          state.searchTxt = el.keyword.value;
          el.keyword.focus();
          schedulePreview();
        });
      });
    }
    if (el.historyModal) {
      el.historyModal.addEventListener("click", function(event) {
        if (event.target === el.historyModal) closeHistoryModal();
      });
    }
    doc.addEventListener("keydown", function(event) {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        if (preview.hasFilters && preview.hasModeMatch && preview.baseUrl) {
          event.preventDefault();
          handleNavigate();
        }
      } else if (event.key === "Escape") {
        if (el.historyModal && !el.historyModal.classList.contains("usg-hidden")) {
          closeHistoryModal();
        } else {
          showStatus("", "");
        }
      }
    });
  }
  function init() {
    initTheme();
    initSavedState();
    initHistory();
    bindListeners();
    renderModeState(false);
    renderGroups();
    renderTagSection();
    renderNoteSection();
    renderPreview();
    renderHistoryBadge();
    var hasFilters = state.groupIn.length || state.groupEx.length || state.groupExtraIn || state.groupExtraEx || state.tagIn.length || state.tagEx.length || state.noteIn.length || state.noteEx.length || state.searchTxt && state.searchTxt.trim();
    if (!boot.initialPreview && hasFilters) {
      refreshPreview();
    }
    if (typeof win.ResizeObserver === "function") {
      win.ResizeObserver(updateHeight).observe(doc.body);
    }
  }
  return {
    init,
    // Test/inspection hooks that expose state transitions.
    _internals: {
      getState: function() {
        return H.cloneState(state);
      },
      getHistory: function() {
        return history.slice();
      },
      getPreview: function() {
        return preview;
      },
      buildSnapshot: buildStateSnapshot,
      buildPayload: function() {
        return H.buildCriteriaPayload(state);
      },
      applyPreset,
      resetAll,
      renderGroups
    }
  };
}

// anp-04-url-search-gui/lib/ui/embedState.js
function createEmptyState() {
  return {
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
}
function splitCsv(text) {
  if (typeof text !== "string") return [];
  return text.split(",").map((item) => item.trim()).filter(Boolean);
}
function mergeUnique(baseList, extraText) {
  const out = Array.isArray(baseList) ? baseList.slice() : [];
  for (const item of splitCsv(extraText)) {
    if (out.indexOf(item) === -1) out.push(item);
  }
  return out;
}
function removeValue(list, text, value) {
  const nextList = (Array.isArray(list) ? list : []).filter((item) => item !== value);
  const nextText = splitCsv(text).filter((item) => item !== value).join(", ");
  return { list: nextList, text: nextText };
}
function cloneState(state) {
  const base = createEmptyState();
  const source = state && typeof state === "object" ? state : {};
  return {
    taskOrnote: typeof source.taskOrnote === "string" ? source.taskOrnote : base.taskOrnote,
    groupIn: Array.isArray(source.groupIn) ? source.groupIn.slice() : [],
    groupEx: Array.isArray(source.groupEx) ? source.groupEx.slice() : [],
    groupExtraIn: typeof source.groupExtraIn === "string" ? source.groupExtraIn : "",
    groupExtraEx: typeof source.groupExtraEx === "string" ? source.groupExtraEx : "",
    tagIn: Array.isArray(source.tagIn) ? source.tagIn.slice() : [],
    tagEx: Array.isArray(source.tagEx) ? source.tagEx.slice() : [],
    noteIn: Array.isArray(source.noteIn) ? source.noteIn.map((item) => ({ uuid: item?.uuid, name: item?.name })) : [],
    noteEx: Array.isArray(source.noteEx) ? source.noteEx.map((item) => ({ uuid: item?.uuid, name: item?.name })) : [],
    searchTxt: typeof source.searchTxt === "string" ? source.searchTxt : "",
    exactMatch: Boolean(source.exactMatch),
    excludeSubtags: Boolean(source.excludeSubtags)
  };
}
function getMergedGroups(state) {
  return {
    groupIn: mergeUnique(state?.groupIn, state?.groupExtraIn),
    groupEx: mergeUnique(state?.groupEx, state?.groupExtraEx)
  };
}
function togglePair(state, cfg, value, side) {
  if (typeof value !== "string" || !value) return state;
  const next = cloneState(state);
  const targetListKey = side === "in" ? cfg.listIn : cfg.listEx;
  const otherListKey = side === "in" ? cfg.listEx : cfg.listIn;
  const targetExtraKey = side === "in" ? cfg.extraIn : cfg.extraEx;
  const otherExtraKey = side === "in" ? cfg.extraEx : cfg.extraIn;
  const mergedTarget = mergeUnique(next[targetListKey], targetExtraKey ? next[targetExtraKey] : "");
  const isActive = mergedTarget.indexOf(value) >= 0;
  if (isActive) {
    const target = removeValue(next[targetListKey], targetExtraKey ? next[targetExtraKey] : "", value);
    next[targetListKey] = target.list;
    if (targetExtraKey) next[targetExtraKey] = target.text;
    const other2 = removeValue(next[otherListKey], otherExtraKey ? next[otherExtraKey] : "", value);
    next[otherListKey] = other2.list;
    if (otherExtraKey) next[otherExtraKey] = other2.text;
    return next;
  }
  if (next[targetListKey].indexOf(value) === -1) next[targetListKey].push(value);
  const other = removeValue(next[otherListKey], otherExtraKey ? next[otherExtraKey] : "", value);
  next[otherListKey] = other.list;
  if (otherExtraKey) next[otherExtraKey] = other.text;
  return next;
}
var EMBED_STATE_FUNCTIONS = {
  createEmptyState,
  splitCsv,
  mergeUnique,
  removeValue,
  cloneState,
  getMergedGroups,
  togglePair,
  toggleGroupInclude,
  toggleGroupExclude,
  toggleTagInclude,
  toggleTagExclude,
  toggleNote,
  buildCriteriaPayload,
  normalizeSnapshot,
  sanitizeHexColor,
  getModeCapabilities,
  trimHistory,
  addHistoryEntry,
  togglePinHistoryEntry,
  removeHistoryEntry,
  clearUnpinnedHistory,
  normalizeHistory
};
function toggleGroupInclude(state, value) {
  return togglePair(
    state,
    { listIn: "groupIn", extraIn: "groupExtraIn", listEx: "groupEx", extraEx: "groupExtraEx" },
    value,
    "in"
  );
}
function toggleGroupExclude(state, value) {
  return togglePair(
    state,
    { listIn: "groupIn", extraIn: "groupExtraIn", listEx: "groupEx", extraEx: "groupExtraEx" },
    value,
    "ex"
  );
}
function toggleTagInclude(state, value) {
  return togglePair(
    state,
    { listIn: "tagIn", extraIn: null, listEx: "tagEx", extraEx: null },
    value,
    "in"
  );
}
function toggleTagExclude(state, value) {
  return togglePair(
    state,
    { listIn: "tagIn", extraIn: null, listEx: "tagEx", extraEx: null },
    value,
    "ex"
  );
}
function toggleNote(state, note, side) {
  if (!note || typeof note.uuid !== "string" || !note.uuid) return state;
  const next = cloneState(state);
  const inIdx = next.noteIn.findIndex((item) => item.uuid === note.uuid);
  const exIdx = next.noteEx.findIndex((item) => item.uuid === note.uuid);
  const listKey = side === "in" ? "noteIn" : "noteEx";
  const otherKey = side === "in" ? "noteEx" : "noteIn";
  if (next[listKey].some((item) => item.uuid === note.uuid)) {
    next[listKey] = next[listKey].filter((item) => item.uuid !== note.uuid);
    return next;
  }
  next[listKey] = next[listKey].concat([{ uuid: note.uuid, name: note.name }]);
  next[otherKey] = next[otherKey].filter((item) => item.uuid !== note.uuid);
  void inIdx;
  void exIdx;
  return next;
}
function buildCriteriaPayload(state) {
  const merged = getMergedGroups(state);
  const groupEx = merged.groupEx.filter((value) => merged.groupIn.indexOf(value) === -1);
  return {
    taskOrnote: state?.taskOrnote || "",
    groupIn: merged.groupIn,
    groupEx,
    groupExtraIn: state?.groupExtraIn || "",
    groupExtraEx: state?.groupExtraEx || "",
    tagIn: Array.isArray(state?.tagIn) ? state.tagIn.slice() : [],
    tagEx: Array.isArray(state?.tagEx) ? state.tagEx.slice() : [],
    noteIn: Array.isArray(state?.noteIn) ? state.noteIn.map((item) => ({ uuid: item.uuid, name: item.name })) : [],
    noteEx: Array.isArray(state?.noteEx) ? state.noteEx.map((item) => ({ uuid: item.uuid, name: item.name })) : [],
    searchTxt: state?.searchTxt || "",
    exactMatch: Boolean(state?.exactMatch),
    excludeSubtags: Boolean(state?.excludeSubtags)
  };
}
function normalizeSnapshot(snap) {
  const state = cloneState(snap && typeof snap === "object" ? snap : {});
  const merged = getMergedGroups(state);
  state.groupEx = merged.groupEx.filter((value) => merged.groupIn.indexOf(value) === -1);
  const collapsedSections = snap && typeof snap === "object" && snap.collapsedSections && typeof snap.collapsedSections === "object" ? { ...snap.collapsedSections } : null;
  return { state, collapsedSections };
}
function sanitizeHexColor(color) {
  if (typeof color !== "string") return "";
  const match = /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(color.trim());
  return match ? `#${match[1]}` : "";
}
function getModeCapabilities(taskOrnote, capabilities) {
  const map = capabilities && typeof capabilities === "object" ? capabilities : {};
  return map[taskOrnote] || map[""] || { name: "Notes", label: "", groups: true, tags: true, notes: false, keyword: true };
}
function trimHistory(list, max) {
  const limit = Math.max(1, max);
  if (list.length <= limit) return list.slice();
  const pinned = list.filter((item) => item && item.pinned);
  const unpinned = list.filter((item) => !item || !item.pinned);
  const keepUnpinned = unpinned.slice(0, Math.max(0, limit - pinned.length));
  const keep = /* @__PURE__ */ new Set([...pinned, ...keepUnpinned]);
  return list.filter((item) => keep.has(item));
}
function addHistoryEntry(history, entry, max) {
  if (!entry || typeof entry.url !== "string" || !entry.url) {
    return Array.isArray(history) ? history.slice() : [];
  }
  const existing = Array.isArray(history) ? history : [];
  const previous = existing.find(
    (item) => item && item.url === entry.url && item.baseSearch === (entry.baseSearch || "")
  );
  const record = {
    url: entry.url,
    baseSearch: typeof entry.baseSearch === "string" ? entry.baseSearch : "",
    taskOrnote: typeof entry.taskOrnote === "string" ? entry.taskOrnote : "",
    at: typeof entry.at === "string" ? entry.at : (/* @__PURE__ */ new Date()).toISOString(),
    pinned: Boolean(previous ? previous.pinned : entry.pinned)
  };
  const deduped = existing.filter(
    (item) => item && !(item.url === record.url && item.baseSearch === record.baseSearch)
  );
  return trimHistory([record, ...deduped], max);
}
function togglePinHistoryEntry(history, url, baseSearch, maxPinned) {
  const list = Array.isArray(history) ? history : [];
  const key = typeof baseSearch === "string" ? baseSearch : "";
  const target = list.find((item) => item && item.url === url && (item.baseSearch || "") === key);
  if (!target) return list.slice();
  const willPin = !target.pinned;
  let next = list.map(
    (item) => item === target ? { ...item, pinned: willPin } : item
  );
  if (willPin) {
    const pins = next.filter((item) => item && item.pinned);
    const cap = Math.max(0, maxPinned);
    while (pins.length > cap) {
      const oldest = pins.pop();
      next = next.map((item) => item === oldest ? { ...item, pinned: false } : item);
    }
  }
  return next;
}
function removeHistoryEntry(history, url, baseSearch) {
  const list = Array.isArray(history) ? history : [];
  if (typeof url !== "string" || !url) return list.slice();
  const key = typeof baseSearch === "string" ? baseSearch : "";
  return list.filter((item) => !(item && item.url === url && (item.baseSearch || "") === key));
}
function clearUnpinnedHistory(history) {
  const list = Array.isArray(history) ? history : [];
  return list.filter((item) => Boolean(item && item.pinned));
}
function normalizeHistory(raw, max, maxPinned) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const item of raw) {
    if (!item || typeof item.url !== "string" || !item.url) continue;
    if (out.some((existing) => existing.url === item.url && existing.baseSearch === item.baseSearch)) {
      continue;
    }
    out.push({
      url: item.url,
      baseSearch: typeof item.baseSearch === "string" ? item.baseSearch : "",
      taskOrnote: typeof item.taskOrnote === "string" ? item.taskOrnote : "",
      at: typeof item.at === "string" ? item.at : "",
      pinned: Boolean(item.pinned)
    });
    if (out.length >= max) break;
  }
  if (typeof maxPinned === "number") {
    let pinnedSeen = 0;
    return out.map((item) => {
      if (!item.pinned) return item;
      pinnedSeen += 1;
      return pinnedSeen > maxPinned ? { ...item, pinned: false } : item;
    });
  }
  return out;
}

// anp-04-url-search-gui/lib/ui/embedScript.js
function serializeLiteral(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}
function serializeStateHelpers() {
  return Object.keys(EMBED_STATE_FUNCTIONS).map((name) => `    var ${name} = ${EMBED_STATE_FUNCTIONS[name].toString()};`).join("\n");
}
function buildEmbedScriptBody(boot, config) {
  return `
(function() {
    var BOOT = ${serializeLiteral(boot)};
    var CONFIG = ${serializeLiteral(config)};
    var HELPERS = (function() {
${serializeStateHelpers()}
        return {
            createEmptyState,
            splitCsv,
            mergeUnique,
            cloneState,
            getMergedGroups,
            toggleGroupInclude,
            toggleGroupExclude,
            toggleTagInclude,
            toggleTagExclude,
            toggleNote,
            buildCriteriaPayload,
            normalizeSnapshot,
            sanitizeHexColor,
            getModeCapabilities,
            trimHistory,
            addHistoryEntry,
            togglePinHistoryEntry,
            removeHistoryEntry,
            clearUnpinnedHistory,
            normalizeHistory
        };
    })();
    var createController = ${createEmbedController.toString()};
    var controller = createController({
        win: window,
        doc: document,
        boot: BOOT,
        config: CONFIG,
        helpers: HELPERS
    });
    controller.init();
})();`;
}

// anp-04-url-search-gui/lib/ui/embedHtml.js
var EMBED_PRESETS = {
  "untagged-tasks": { taskOrnote: "", groupIn: ["untagged"], label: "Untagged Notes preset applied." },
  "edited-today": { taskOrnote: "", groupIn: ["today"], label: "Edited Today preset applied." },
  "shared-with-me": { taskOrnote: "", groupIn: ["shareReceived"], label: "Shared with Me preset applied." },
  "active-plugins": { taskOrnote: "", groupIn: ["plugin"], label: "Active Plugins preset applied." },
  "vault-notes": { taskOrnote: "", groupIn: ["vault"], label: "Vault Notes preset applied." }
};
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
  expand: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" x2="14" y1="3" y2="10"/><line x1="3" x2="10" y1="21" y2="14"/></svg>',
  reset: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
  chevron: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>',
  palette: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>',
  collapseAll: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" x2="21" y1="10" y2="3"/><line x1="3" x2="10" y1="21" y2="14"/></svg>',
  expandAll: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" x2="14" y1="3" y2="10"/><line x1="3" x2="10" y1="21" y2="14"/></svg>',
  history: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>',
  close: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>'
};
var EMBED_THEMES = [
  { id: "light-teal", label: "Mint Studio", mode: "light" },
  { id: "light-ocean", label: "Nordic Slate", mode: "light" },
  { id: "light-paper", label: "Warm Paper", mode: "light" },
  { id: "light-lavender", label: "Violet Mist", mode: "light" },
  { id: "dark-midnight", label: "Midnight Teal", mode: "dark" },
  { id: "dark-obsidian", label: "Obsidian Gold", mode: "dark" },
  { id: "dark-nord", label: "Arctic Aurora", mode: "dark" },
  { id: "dark-forest", label: "Emerald Night", mode: "dark" }
];
function escapeHtml(value) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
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
    initialPreview = null,
    initialHistory = []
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
    initialPreview: initialPreview && typeof initialPreview === "object" ? initialPreview : null,
    initialHistory: Array.isArray(initialHistory) ? initialHistory : []
  };
  const scriptConfig = {
    modeCapabilities: MODE_CAPABILITIES,
    historyMax: HISTORY_CONFIG.max,
    historyMaxPinned: HISTORY_CONFIG.maxPinned,
    confirmTimeoutMs: EMBED_CONFIG.confirmTimeoutMs,
    presets: EMBED_PRESETS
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
            <button type="button" class="usg-btn" id="usg-history-btn" title="View previously generated search links">${SVG_ICONS.history}<span>History</span><span class="usg-count-pill" id="usg-history-count">0</span></button>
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
                    <button type="button" class="usg-preset-btn" data-preset="untagged-tasks">Untagged Notes</button>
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
                    <button type="button" class="usg-btn" id="usg-save-history-btn" disabled title="Save this generated search link to History">${SVG_ICONS.history}<span>Save to History</span></button>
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

<div class="usg-history-modal usg-hidden" id="usg-history-modal" role="dialog" aria-modal="true" aria-label="Search link history" aria-hidden="true">
    <div class="usg-history-panel">
        <div class="usg-history-head">
            <div class="usg-card-title-group">
                <span class="usg-card-icon">${SVG_ICONS.history}</span>
                <h2 class="usg-card-title">Link History</h2>
                <span class="usg-badge" id="usg-history-count-badge">0 saved</span>
            </div>
            <div class="usg-card-controls">
                <button type="button" class="usg-btn usg-btn-sm" id="usg-history-clear-btn" title="Clear unpinned links (pinned entries are kept)">Clear</button>
                <button type="button" class="usg-btn usg-btn-sm" id="usg-history-close-btn" aria-label="Close history">${SVG_ICONS.close}<span>Close</span></button>
            </div>
        </div>
        <p class="usg-history-hint">Your last 20 generated search links, newest first. Clear keeps pinned entries.</p>
        <div class="usg-history-list" id="usg-history-list"></div>
    </div>
</div>

<script>
${buildEmbedScriptBody(bootstrap, scriptConfig)}
</script>
</body>
</html>`;
}

// anp-04-url-search-gui/url-search-gui.js
var lastGuiState = null;
var lastHistory = [];
function trimHostHistory(list) {
  const limit = HISTORY_CONFIG.max;
  if (list.length <= limit) return list;
  const pinned = list.filter((item) => item && item.pinned);
  const unpinned = list.filter((item) => !item || !item.pinned);
  const keepUnpinned = unpinned.slice(0, Math.max(0, limit - pinned.length));
  const keep = /* @__PURE__ */ new Set([...pinned, ...keepUnpinned]);
  return list.filter((item) => keep.has(item));
}
function recordHistory(baseUrl, baseSearch, taskOrnote) {
  if (!baseUrl) return;
  const query = baseSearch || "";
  const existing = lastHistory.find(
    (item) => item.url === baseUrl && (item.baseSearch || "") === query
  );
  const entry = {
    url: baseUrl,
    baseSearch: query,
    taskOrnote: taskOrnote || "",
    at: (/* @__PURE__ */ new Date()).toISOString(),
    pinned: Boolean(existing?.pinned)
  };
  const deduped = lastHistory.filter(
    (item) => !(item.url === entry.url && (item.baseSearch || "") === entry.baseSearch)
  );
  lastHistory = trimHostHistory([entry, ...deduped]);
}
function sanitizeHistoryPayload(raw) {
  if (!Array.isArray(raw)) return [];
  return normalizeHistory(raw, HISTORY_CONFIG.max, HISTORY_CONFIG.maxPinned);
}
function buildGuiStateSnapshot(payload = {}) {
  const source = payload._state && typeof payload._state === "object" ? payload._state : payload;
  return {
    taskOrnote: typeof source.taskOrnote === "string" ? source.taskOrnote : "",
    groupIn: Array.isArray(source.groupIn) ? source.groupIn.slice() : [],
    groupEx: Array.isArray(source.groupEx) ? source.groupEx.slice() : [],
    groupExtraIn: typeof source.groupExtraIn === "string" ? source.groupExtraIn : "",
    groupExtraEx: typeof source.groupExtraEx === "string" ? source.groupExtraEx : "",
    tagIn: Array.isArray(source.tagIn) ? source.tagIn.slice() : [],
    tagEx: Array.isArray(source.tagEx) ? source.tagEx.slice() : [],
    noteIn: Array.isArray(source.noteIn) ? source.noteIn.slice() : [],
    noteEx: Array.isArray(source.noteEx) ? source.noteEx.slice() : [],
    searchTxt: typeof source.searchTxt === "string" ? source.searchTxt : "",
    exactMatch: Boolean(source.exactMatch),
    excludeSubtags: Boolean(source.excludeSubtags),
    collapsedSections: source.collapsedSections && typeof source.collapsedSections === "object" ? { ...source.collapsedSections } : lastGuiState?.collapsedSections ? { ...lastGuiState.collapsedSections } : null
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
    if (!lastGuiState) {
      setEmbedLoadingHTML(
        app,
        '<div style="padding:14px;font-family:sans-serif;">Loading URL-Search GUI...</div>'
      );
    }
    const fallbackTarget = args?.[0]?.view === "fullscreen" ? "section" : "peekViewer";
    const renderTarget = app?.context?.renderEmbedTarget || fallbackTarget;
    const [[notes], tags, styleProperties] = await Promise.all([
      fetchNoteHandles(app),
      fetchTagList(app),
      getEmbedStyleProperties(app)
    ]);
    const canInsertInNote = typeof app?.context?.replaceSelection === "function";
    const initialPreview = lastGuiState ? buildGuiPreview(lastGuiState).preview : null;
    return renderSearchGuiHtml({
      styleProperties,
      renderTarget,
      notes,
      tags,
      canInsertInNote,
      initialState: lastGuiState,
      initialPreview,
      initialHistory: lastHistory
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
      lastHistory = [];
      return { ok: true };
    }
    if (action === "navigate") {
      await navigateToSearchUrl(app, payload?.url);
      recordHistory(payload?.url, payload?.baseSearch, payload?.taskOrnote);
      return { ok: true };
    }
    if (action === "recordHistory") {
      recordHistory(payload?.url, payload?.baseSearch, payload?.taskOrnote);
      return { ok: true, history: lastHistory };
    }
    if (action === "saveHistory") {
      lastHistory = sanitizeHistoryPayload(payload);
      return { ok: true, history: lastHistory };
    }
    if (action === "saveToNewNote" || action === "insertReport") {
      const { parsed, preview } = buildGuiPreview(payload);
      const { baseUrl, baseSearch, hasFilters, hasModeMatch } = preview;
      if (!hasFilters) throw new Error(MESSAGES.MISSING_FILTER);
      if (!hasModeMatch) throw new Error(MESSAGES.NO_MODE_MATCH);
      const resultText = buildReportSummary(parsed, baseSearch, baseUrl, /* @__PURE__ */ new Date());
      const actionMode = action === "saveToNewNote" ? "new_note" : "";
      await executeSearchAction(app, actionMode, baseUrl, resultText);
      recordHistory(baseUrl, baseSearch, parsed.taskOrnote);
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