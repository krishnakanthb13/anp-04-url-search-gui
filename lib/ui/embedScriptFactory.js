/**
 * Browser-side controller for the URL-Search GUI embed.
 *
 * Authored as a dependency-injected factory so the function body can be serialized
 * verbatim into the embed page (see embedScript.js) while tests import the same
 * factory and drive it against a jsdom document.
 * @param {object} deps - Injected browser/bootstrap dependencies (`{ win, doc, boot, config, helpers }`).
 * @returns {object} Controller API (`{ init, _internals }`).
 */
export function createEmbedController(deps) {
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
    var CONFIRM_TIMEOUT_MS = config.confirmTimeoutMs || 4000;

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

    /* ---------------------------------------------------------------- Theme */

    function applyThemeByIndex(index, persist) {
        var themes = boot.themes || [];
        if (themes.length === 0) return;
        themeIndex = ((index % themes.length) + themes.length) % themes.length;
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
                    /* ignore storage restrictions */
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
        var prefersDark =
            typeof win.matchMedia === "function" &&
            win.matchMedia("(prefers-color-scheme: dark)").matches;
        var defaultIdx = themes.findIndex(function(t) {
            return t.id === (prefersDark ? "dark-midnight" : "light-teal");
        });
        applyThemeByIndex(defaultIdx >= 0 ? defaultIdx : 0, false);
    }

    /* ------------------------------------------------ Persistence & history */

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
            /* ignore storage restrictions */
        }
    }

    function persistHistoryLocally() {
        var storage = getStorage();
        if (!storage) return;
        try {
            storage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
        } catch {
            /* ignore storage restrictions */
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
            /* ignore invalid or restricted storage */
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
            /* ignore invalid or restricted storage */
        }
    }

    function recordHistory() {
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

    /**
     * Mirrors the current history (including pin state) to the host so pins survive
     * even when `localStorage` is unavailable or restricted.
     */
    function syncHistoryToHost() {
        callPlugin("saveHistory", history).catch(function() {});
    }

    function renderHistoryBadge() {
        var count = history.length || 0;
        var pinned = history.filter(function(item) {
            return item && item.pinned;
        }).length;
        if (el.historyCount) el.historyCount.textContent = String(count);
        if (el.historyCountBadge) {
            el.historyCountBadge.textContent =
                count + " saved" + (pinned > 0 ? " · " + pinned + " pinned" : "");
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
            pinBtn.title = entry.pinned
                ? "Unpin this link (pinned links are kept and never evicted)"
                : "Pin this link so it is never evicted (up to " + HISTORY_MAX_PINNED + ")";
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
        callPlugin("navigate", { url: entry.url })
            .then(function() {
                showStatus("Navigated to search view.", "success");
                closeHistoryModal();
            })
            .catch(function(err) {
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

    /* ------------------------------------------------- Destructive-action guards */

    /** Reverts the currently armed destructive control (only one may be armed). */
    var activeConfirmRevert = null;

    /**
     * Wires a two-step "click again to confirm" guard onto a button.
     *
     * First click arms the button (label becomes `confirmText`, `is-armed` is set),
     * does NOT run the action, and starts a revert timer. A second click before the
     * timer fires runs the action and disarms. If no second click arrives within
     * `CONFIRM_TIMEOUT_MS`, the button reverts to its original label.
     *
     * Buttons rebuilt by dynamic renderers (history rows) pass `getNode()` so the
     * current element and its label span are re-resolved on every click.
     *
     * @param {object} spec - `{ getNode, originalText, confirmText, onConfirm }`.
     * @returns {function} Click handler (also usable directly in tests).
     */
    function guardDestructiveButton(spec) {
        var armed = false;
        var timer = null;

        function resolveParts() {
            var node = typeof spec.getNode === "function" ? spec.getNode() : spec.getNode;
            if (!node) return null;
            return { node: node, label: node.querySelector("span") || node };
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
                // Only one destructive control may be armed at a time.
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

    /* ----------------------------------------------------------- Accordions */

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
        callPlugin("saveUiState", buildStateSnapshot()).catch(function() {});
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

    /* ------------------------------------------------------- Active summary */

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
            el.stickyMeta.textContent =
                count === 0 ? "0 active filters" : count + (count === 1 ? " active filter" : " active filters");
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
            el.notesBadge.textContent = meta.notes
                ? "1st included note used in URL"
                : "Disabled in " + meta.name + " URL";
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

    /* ---------------------------------------------------------- Mode state */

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

    /* ------------------------------------------------------------- Renderers */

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
            emptyRow.textContent =
                (boot.tags || []).length === 0
                    ? "Type a tag above and press Enter (or + Inc / - Exc)."
                    : "No matching tags. Press Enter or click + Inc / - Exc to add custom/nested tag.";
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
            emptyRow.textContent =
                (boot.notes || []).length === 0 ? "No notes loaded." : "No notes match that search.";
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
            placeholder.textContent = !preview.hasFilters
                ? "Select at least one filter to generate a link."
                : "No selected filter applies to the current Search In mode.";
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
                el.unknownGroupsWarn.textContent =
                    "Unrecognized groups: " + preview.unknownGroups.join(", ");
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
            el.previewStateText.textContent = canOpenUrl
                ? "Link Ready"
                : preview.hasFilters
                  ? "Mode Mismatch"
                  : "Waiting";
        }
        if (el.previewState) {
            el.previewState.className =
                "usg-badge" + (canOpenUrl ? " is-primary" : preview.hasFilters ? " is-warn" : "");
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
        // Ship the raw snapshot alongside so the host persists extras without
        // absorbing them into the arrays (see F3 in ds.md).
        payload._state = buildStateSnapshot();
        return payload;
    }

    function refreshPreview() {
        var seq = ++previewSeq;
        callPlugin("preview", buildPreviewPayload())
            .then(function(res) {
                if (seq !== previewSeq || !res) return;
                preview = res;
                renderPreview();
            })
            .catch(function(err) {
                if (seq !== previewSeq) return;
                // Never leave stale actionable UI after a failed preview.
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
        callPlugin("navigate", { url: preview.baseUrl })
            .then(function() {
                recordHistory();
                showStatus("Navigated to search view.", "success");
            })
            .catch(function(err) {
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
            win.navigator.clipboard
                .writeText(text)
                .then(function() {
                    showStatus(label + " copied to clipboard.", "success");
                    flashButtonText(buttonEl, "Copied!");
                })
                .catch(function() {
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

    /* ------------------------------------------------------------ Exit path */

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
                /* ignore storage restrictions */
            }
        }
        callPlugin("resetState", {}).catch(function() {});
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
            callPlugin("saveToNewNote", buildPreviewPayload())
                .then(function(res) {
                    recordHistory();
                    showStatus((res && res.message) || "Saved to URL-Search Report.", "success");
                })
                .catch(function(err) {
                    showStatus(err && err.message ? err.message : String(err), "error");
                });
        }],
        [el.saveHistoryBtn, "click", function() {
            if (!preview || !preview.baseUrl || !preview.hasModeMatch) return;
            recordHistory();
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
            callPlugin("saveUiState", buildStateSnapshot())
                .then(function() {
                    return callPlugin("openFullScreen", {});
                })
                .catch(function(err) {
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
                callPlugin("saveUiState", buildStateSnapshot()).catch(function() {});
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
        var hasFilters =
            state.groupIn.length ||
            state.groupEx.length ||
            state.groupExtraIn ||
            state.groupExtraEx ||
            state.tagIn.length ||
            state.tagEx.length ||
            state.noteIn.length ||
            state.noteEx.length ||
            (state.searchTxt && state.searchTxt.trim());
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
            applyPreset: applyPreset,
            resetAll: resetAll,
            renderGroups: renderGroups
        }
    };
}
