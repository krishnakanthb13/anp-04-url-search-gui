/**
 * Pure, DOM-free state helpers for the interactive URL-Search GUI embed.
 * All functions operate on plain objects so they can be unit-tested without a browser.
 */

/**
 * Creates a fresh, empty filter state object.
 * @returns {object} Empty state.
 */
export function createEmptyState() {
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

/**
 * Splits a comma-separated string into trimmed, non-empty tokens.
 * @param {string|null|undefined} text - CSV string.
 * @returns {string[]} Tokens.
 */
export function splitCsv(text) {
    if (typeof text !== "string") return [];
    return text
        .split(",")
        .map(item => item.trim())
        .filter(Boolean);
}

/**
 * Merges a base array with tokens from a CSV string, deduplicating in order.
 * @param {string[]} baseList - Primary array values.
 * @param {string} extraText - Additional CSV tokens.
 * @returns {string[]} Deduplicated merged list.
 */
export function mergeUnique(baseList, extraText) {
    const out = Array.isArray(baseList) ? baseList.slice() : [];
    for (const item of splitCsv(extraText)) {
        if (out.indexOf(item) === -1) out.push(item);
    }
    return out;
}

/**
 * Removes a value from an array and from a paired CSV string.
 * @param {string[]} list - Array source.
 * @param {string} text - Paired CSV text.
 * @param {string} value - Value to remove.
 * @returns {{ list: string[], text: string }} Cleaned pair.
 */
function removeValue(list, text, value) {
    const nextList = (Array.isArray(list) ? list : []).filter(item => item !== value);
    const nextText = splitCsv(text)
        .filter(item => item !== value)
        .join(", ");
    return { list: nextList, text: nextText };
}

/**
 * Shallow clones a state object, copying all array fields.
 * @param {object} state - State to clone.
 * @returns {object} Independent clone.
 */
export function cloneState(state) {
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
        noteIn: Array.isArray(source.noteIn)
            ? source.noteIn.map(item => ({ uuid: item?.uuid, name: item?.name }))
            : [],
        noteEx: Array.isArray(source.noteEx)
            ? source.noteEx.map(item => ({ uuid: item?.uuid, name: item?.name }))
            : [],
        searchTxt: typeof source.searchTxt === "string" ? source.searchTxt : "",
        exactMatch: Boolean(source.exactMatch),
        excludeSubtags: Boolean(source.excludeSubtags)
    };
}

/**
 * Returns the merged (array + extra CSV) include/exclude group lists for a state.
 * @param {object} state - Filter state.
 * @returns {{ groupIn: string[], groupEx: string[] }} Merged lists.
 */
export function getMergedGroups(state) {
    return {
        groupIn: mergeUnique(state?.groupIn, state?.groupExtraIn),
        groupEx: mergeUnique(state?.groupEx, state?.groupExtraEx)
    };
}

/**
 * Generic include/exclude toggle across a list pair, honoring paired CSV extras.
 * A value can never remain in both lists.
 * @param {object} state - Current state (cloned internally).
 * @param {object} cfg - Field names `{ listIn, extraIn, listEx, extraEx }`.
 * @param {string} value - Value to toggle.
 * @param {"in"|"ex"} side - Which side the click targets.
 * @returns {object} New state.
 */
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
        // Remove from both sides so a value can never linger anywhere.
        const target = removeValue(next[targetListKey], targetExtraKey ? next[targetExtraKey] : "", value);
        next[targetListKey] = target.list;
        if (targetExtraKey) next[targetExtraKey] = target.text;
        const other = removeValue(next[otherListKey], otherExtraKey ? next[otherExtraKey] : "", value);
        next[otherListKey] = other.list;
        if (otherExtraKey) next[otherExtraKey] = other.text;
        return next;
    }

    // Add to target side and strip from the other side.
    if (next[targetListKey].indexOf(value) === -1) next[targetListKey].push(value);
    const other = removeValue(next[otherListKey], otherExtraKey ? next[otherExtraKey] : "", value);
    next[otherListKey] = other.list;
    if (otherExtraKey) next[otherExtraKey] = other.text;
    return next;
}

/**
 * Complete set of state helpers, exported so `embedScript.js` can serialize them
 * into the browser `<script>` tag (where ES-module imports are unavailable).
 * Every helper which references another helper expects it to exist as a sibling
 * local binding, which `buildEmbedScriptTag` recreates in the generated prelude.
 */
export const EMBED_STATE_FUNCTIONS = {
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

/**
 * Toggles a group in the include list.
 * @param {object} state - Filter state.
 * @param {string} value - Group value.
 * @returns {object} New state.
 */
export function toggleGroupInclude(state, value) {
    return togglePair(
        state,
        { listIn: "groupIn", extraIn: "groupExtraIn", listEx: "groupEx", extraEx: "groupExtraEx" },
        value,
        "in"
    );
}

/**
 * Toggles a group in the exclude list.
 * @param {object} state - Filter state.
 * @param {string} value - Group value.
 * @returns {object} New state.
 */
export function toggleGroupExclude(state, value) {
    return togglePair(
        state,
        { listIn: "groupIn", extraIn: "groupExtraIn", listEx: "groupEx", extraEx: "groupExtraEx" },
        value,
        "ex"
    );
}

/**
 * Toggles a tag in the include list.
 * @param {object} state - Filter state.
 * @param {string} value - Tag text.
 * @returns {object} New state.
 */
export function toggleTagInclude(state, value) {
    return togglePair(
        state,
        { listIn: "tagIn", extraIn: null, listEx: "tagEx", extraEx: null },
        value,
        "in"
    );
}

/**
 * Toggles a tag in the exclude list.
 * @param {object} state - Filter state.
 * @param {string} value - Tag text.
 * @returns {object} New state.
 */
export function toggleTagExclude(state, value) {
    return togglePair(
        state,
        { listIn: "tagIn", extraIn: null, listEx: "tagEx", extraEx: null },
        value,
        "ex"
    );
}

/**
 * Toggles a note reference across the include/exclude note lists (matched by uuid).
 * @param {object} state - Filter state.
 * @param {{uuid: string, name: string}} note - Note reference.
 * @param {"in"|"ex"} side - Which side the click targets.
 * @returns {object} New state.
 */
export function toggleNote(state, note, side) {
    if (!note || typeof note.uuid !== "string" || !note.uuid) return state;
    const next = cloneState(state);
    const inIdx = next.noteIn.findIndex(item => item.uuid === note.uuid);
    const exIdx = next.noteEx.findIndex(item => item.uuid === note.uuid);
    const listKey = side === "in" ? "noteIn" : "noteEx";
    const otherKey = side === "in" ? "noteEx" : "noteIn";

    if (next[listKey].some(item => item.uuid === note.uuid)) {
        next[listKey] = next[listKey].filter(item => item.uuid !== note.uuid);
        return next;
    }
    next[listKey] = next[listKey].concat([{ uuid: note.uuid, name: note.name }]);
    next[otherKey] = next[otherKey].filter(item => item.uuid !== note.uuid);
    void inIdx;
    void exIdx;
    return next;
}

/**
 * Builds the merged criteria payload sent to the host `preview`/action handlers.
 * Merges CSV extras into the arrays and guarantees a value never appears on both sides.
 * @param {object} state - Filter state.
 * @returns {object} Merged payload (no UI-only fields).
 */
export function buildCriteriaPayload(state) {
    const merged = getMergedGroups(state);
    const groupEx = merged.groupEx.filter(value => merged.groupIn.indexOf(value) === -1);
    return {
        taskOrnote: state?.taskOrnote || "",
        groupIn: merged.groupIn,
        groupEx,
        groupExtraIn: state?.groupExtraIn || "",
        groupExtraEx: state?.groupExtraEx || "",
        tagIn: Array.isArray(state?.tagIn) ? state.tagIn.slice() : [],
        tagEx: Array.isArray(state?.tagEx) ? state.tagEx.slice() : [],
        noteIn: Array.isArray(state?.noteIn)
            ? state.noteIn.map(item => ({ uuid: item.uuid, name: item.name }))
            : [],
        noteEx: Array.isArray(state?.noteEx)
            ? state.noteEx.map(item => ({ uuid: item.uuid, name: item.name }))
            : [],
        searchTxt: state?.searchTxt || "",
        exactMatch: Boolean(state?.exactMatch),
        excludeSubtags: Boolean(state?.excludeSubtags)
    };
}

/**
 * Normalizes an untrusted snapshot (host `initialState` or `localStorage`) into a
 * well-typed state plus collapsed-section map.
 * @param {unknown} snap - Untrusted snapshot.
 * @returns {{ state: object, collapsedSections: object|null }} Normalized snapshot.
 */
export function normalizeSnapshot(snap) {
    const state = cloneState(snap && typeof snap === "object" ? snap : {});
    const merged = getMergedGroups(state);
    state.groupEx = merged.groupEx.filter(value => merged.groupIn.indexOf(value) === -1);
    const collapsedSections =
        snap && typeof snap === "object" && snap.collapsedSections && typeof snap.collapsedSections === "object"
            ? { ...snap.collapsedSections }
            : null;
    return { state, collapsedSections };
}

/**
 * Validates and normalizes a hex color, returning "" for anything unsafe.
 * @param {string} color - Raw color (with or without leading `#`).
 * @returns {string} Safe `#rrggbb`/`#rgb` value or "".
 */
export function sanitizeHexColor(color) {
    if (typeof color !== "string") return "";
    const match = /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(color.trim());
    return match ? `#${match[1]}` : "";
}

/**
 * Returns the capability flags for a mode, falling back to Notes.
 * `capabilities` is injected so this function stays self-contained when serialized.
 * @param {string} taskOrnote - Mode value.
 * @param {object} capabilities - Capability map (`MODE_CAPABILITIES`).
 * @returns {object} Capability flags.
 */
export function getModeCapabilities(taskOrnote, capabilities) {
    const map = capabilities && typeof capabilities === "object" ? capabilities : {};
    return map[taskOrnote] || map[""] || { name: "Notes", label: "", groups: true, tags: true, notes: false, keyword: true };
}

/**
 * Trims a history list to a maximum length without ever dropping pinned entries.
 * Pinned entries are preserved in place; the remaining slots are filled with the
 * newest unpinned entries. The result keeps relative ordering.
 * @param {Array<object>} list - History entries (newest first).
 * @param {number} max - Maximum retained entries.
 * @returns {Array<object>} Trimmed list.
 */
function trimHistory(list, max) {
    const limit = Math.max(1, max);
    if (list.length <= limit) return list.slice();
    const pinned = list.filter(item => item && item.pinned);
    const unpinned = list.filter(item => !item || !item.pinned);
    const keepUnpinned = unpinned.slice(0, Math.max(0, limit - pinned.length));
    const keep = new Set([...pinned, ...keepUnpinned]);
    return list.filter(item => keep.has(item));
}

/**
 * Adds an entry to the search-link history ring buffer (newest first).
 * Pinned entries are never evicted by the buffer cap.
 * @param {Array<object>} history - Existing history entries.
 * @param {object} entry - Entry to add (`{ url, baseSearch, taskOrnote }`).
 * @param {number} max - Maximum retained entries.
 * @returns {Array<object>} New history list.
 */
export function addHistoryEntry(history, entry, max) {
    if (!entry || typeof entry.url !== "string" || !entry.url) {
        return Array.isArray(history) ? history.slice() : [];
    }
    const existing = Array.isArray(history) ? history : [];
    // Preserve an existing pin state for the same URL + query.
    const previous = existing.find(
        item => item && item.url === entry.url && item.baseSearch === (entry.baseSearch || "")
    );
    const record = {
        url: entry.url,
        baseSearch: typeof entry.baseSearch === "string" ? entry.baseSearch : "",
        taskOrnote: typeof entry.taskOrnote === "string" ? entry.taskOrnote : "",
        at: typeof entry.at === "string" ? entry.at : new Date().toISOString(),
        pinned: Boolean(previous ? previous.pinned : entry.pinned)
    };
    const deduped = existing.filter(
        item => item && !(item.url === record.url && item.baseSearch === record.baseSearch)
    );
    return trimHistory([record, ...deduped], max);
}

/**
 * Toggles the pinned state of a history entry. Pinning past `maxPinned` unpins the
 * oldest pinned entry so the cap is always respected.
 * @param {Array<object>} history - History entries.
 * @param {string} url - Entry URL.
 * @param {string} baseSearch - Entry query (part of the dedupe key).
 * @param {number} maxPinned - Maximum number of pinned entries.
 * @returns {Array<object>} New history list.
 */
export function togglePinHistoryEntry(history, url, baseSearch, maxPinned) {
    const list = Array.isArray(history) ? history : [];
    const key = typeof baseSearch === "string" ? baseSearch : "";
    const target = list.find(item => item && item.url === url && (item.baseSearch || "") === key);
    if (!target) return list.slice();

    const willPin = !target.pinned;
    let next = list.map(item =>
        item === target ? { ...item, pinned: willPin } : item
    );

    if (willPin) {
        const pins = next.filter(item => item && item.pinned);
        const cap = Math.max(0, maxPinned);
        // Unpin the oldest pinned entries beyond the cap (list is newest-first,
        // so the last pinned entry is the oldest).
        while (pins.length > cap) {
            const oldest = pins.pop();
            next = next.map(item => (item === oldest ? { ...item, pinned: false } : item));
        }
    }
    return next;
}

/**
 * Removes a single history entry identified by `(url, baseSearch)`.
 * Explicitly deleting an entry removes it even if it is pinned.
 * @param {Array<object>} history - History entries.
 * @param {string} url - Entry URL.
 * @param {string} baseSearch - Entry query (part of the dedupe key).
 * @returns {Array<object>} New history list without the matched entry.
 */
export function removeHistoryEntry(history, url, baseSearch) {
    const list = Array.isArray(history) ? history : [];
    if (typeof url !== "string" || !url) return list.slice();
    const key = typeof baseSearch === "string" ? baseSearch : "";
    return list.filter(item => !(item && item.url === url && (item.baseSearch || "") === key));
}

/**
 * Clears all unpinned entries from history while keeping pinned entries intact.
 * @param {Array<object>} history - History entries.
 * @returns {Array<object>} History list containing only pinned entries.
 */
export function clearUnpinnedHistory(history) {
    const list = Array.isArray(history) ? history : [];
    return list.filter(item => Boolean(item && item.pinned));
}

/**
 * Normalizes an untrusted history array.
 * @param {unknown} raw - Raw history value.
 * @param {number} max - Maximum retained entries.
 * @param {number} [maxPinned] - Maximum pinned entries to retain.
 * @returns {Array<object>} Clean history list.
 */
export function normalizeHistory(raw, max, maxPinned) {
    if (!Array.isArray(raw)) return [];
    const out = [];
    for (const item of raw) {
        if (!item || typeof item.url !== "string" || !item.url) continue;
        if (out.some(existing => existing.url === item.url && existing.baseSearch === item.baseSearch)) {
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
        return out.map(item => {
            if (!item.pinned) return item;
            pinnedSeen += 1;
            return pinnedSeen > maxPinned ? { ...item, pinned: false } : item;
        });
    }
    return out;
}
