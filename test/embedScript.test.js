/**
 * @jest-environment jsdom
 */
import { jest } from "@jest/globals";
import { EMBED_PRESETS, renderSearchGuiHtml } from "../lib/ui/embedHtml.js";
import {
    addHistoryEntry,
    buildCriteriaPayload,
    clearUnpinnedHistory,
    createEmptyState,
    getMergedGroups,
    normalizeHistory,
    normalizeSnapshot,
    removeHistoryEntry,
    sanitizeHexColor,
    toggleGroupExclude,
    toggleGroupInclude,
    toggleNote,
    togglePinHistoryEntry,
    toggleTagExclude,
    toggleTagInclude
} from "../lib/ui/embedState.js";
import { EMBED_CONFIG, HISTORY_CONFIG, MODE_CAPABILITIES } from "../lib/constants.js";

/** Flushes pending timers and promise microtasks. */
const flush = async (ms = 60) => {
    await new Promise(resolve => setTimeout(resolve, ms));
};

describe("embedState — pure helpers", () => {
    it("createEmptyState returns independent empty filter state", () => {
        const a = createEmptyState();
        const b = createEmptyState();
        a.groupIn.push("archived");
        expect(b.groupIn).toEqual([]);
        expect(a.taskOrnote).toBe("");
    });

    it("toggleGroupInclude/Exclude keep a value out of both lists (F1)", () => {
        let state = createEmptyState();
        state.groupExtraIn = "archived";
        // Excluding a value typed into the include CSV must remove it from the CSV.
        state = toggleGroupExclude(state, "archived");
        expect(state.groupExtraIn).toBe("");
        expect(state.groupIn).toEqual([]);
        expect(state.groupEx).toEqual(["archived"]);

        // Including it again flips sides cleanly.
        state = toggleGroupInclude(state, "archived");
        expect(state.groupEx).toEqual([]);
        expect(state.groupIn).toEqual(["archived"]);
    });

    it("getMergedGroups merges CSV extras and buildCriteriaPayload never double-lists a group", () => {
        const state = createEmptyState();
        state.groupIn = ["archived"];
        state.groupExtraIn = "vault, archived";
        state.groupExtraEx = "archived";
        expect(getMergedGroups(state).groupIn).toEqual(["archived", "vault"]);

        const payload = buildCriteriaPayload(state);
        expect(payload.groupIn).toEqual(["archived", "vault"]);
        expect(payload.groupEx).toEqual([]);
    });

    it("toggleTagInclude/Exclude and toggleNote flip between sides", () => {
        let state = createEmptyState();
        state = toggleTagInclude(state, "work");
        state = toggleTagInclude(state, "work");
        expect(state.tagIn).toEqual([]);

        state = toggleTagExclude(state, "temp");
        expect(state.tagEx).toEqual(["temp"]);

        state = toggleNote(state, { uuid: "u1", name: "Note" }, "in");
        state = toggleNote(state, { uuid: "u1", name: "Note" }, "ex");
        expect(state.noteIn).toEqual([]);
        expect(state.noteEx).toEqual([{ uuid: "u1", name: "Note" }]);
    });

    it("normalizeSnapshot strips group duplicates across include/exclude", () => {
        const { state, collapsedSections } = normalizeSnapshot({
            groupIn: ["archived"],
            groupEx: ["archived"],
            collapsedSections: { "usg-groups-card": true }
        });
        expect(state.groupEx).toEqual([]);
        expect(state.groupIn).toEqual(["archived"]);
        expect(collapsedSections).toEqual({ "usg-groups-card": true });
    });

    it("sanitizeHexColor accepts #rgb/#rrggbb and rejects other input", () => {
        expect(sanitizeHexColor("2563eb")).toBe("#2563eb");
        expect(sanitizeHexColor("#fff")).toBe("#fff");
        expect(sanitizeHexColor("red; background:url(x)")).toBe("");
        expect(sanitizeHexColor(null)).toBe("");
    });

    it("addHistoryEntry dedupes, prepends, and caps the ring buffer", () => {
        let history = [];
        history = addHistoryEntry(history, { url: "https://a", baseSearch: "q" }, 3);
        history = addHistoryEntry(history, { url: "https://b", baseSearch: "q" }, 3);
        history = addHistoryEntry(history, { url: "https://a", baseSearch: "q" }, 3);
        expect(history.map(item => item.url)).toEqual(["https://a", "https://b"]);

        history = addHistoryEntry(history, { url: "https://c", baseSearch: "" }, 3);
        history = addHistoryEntry(history, { url: "https://d", baseSearch: "" }, 3);
        expect(history).toHaveLength(3);
        expect(history[0].url).toBe("https://d");
    });

    it("theme labels do not include cycle counts like 1/4", () => {
        const labels = renderSearchGuiHtml({ renderTarget: "section" })
            .match(/"label":"[^"]+"/g)
            .join(" ");
        expect(labels).not.toMatch(/\d\s*\/\s*4/);
        expect(labels).not.toMatch(/Light \d|Dark \d/);
    });

    it("togglePinHistoryEntry pins/unpins and enforces the pinned cap", () => {
        let history = [];
        history = addHistoryEntry(history, { url: "https://a", baseSearch: "q" }, 20);
        history = addHistoryEntry(history, { url: "https://b", baseSearch: "q" }, 20);
        history = addHistoryEntry(history, { url: "https://c", baseSearch: "q" }, 20);
        history = addHistoryEntry(history, { url: "https://d", baseSearch: "q" }, 20);

        history = togglePinHistoryEntry(history, "https://a", "q", 3);
        expect(history.find(item => item.url === "https://a").pinned).toBe(true);

        history = togglePinHistoryEntry(history, "https://a", "q", 3);
        expect(history.find(item => item.url === "https://a").pinned).toBe(false);

        // Pin 4 with a cap of 3: the oldest pin is dropped.
        history = togglePinHistoryEntry(history, "https://a", "q", 3);
        history = togglePinHistoryEntry(history, "https://b", "q", 3);
        history = togglePinHistoryEntry(history, "https://c", "q", 3);
        history = togglePinHistoryEntry(history, "https://d", "q", 3);
        expect(history.filter(item => item.pinned)).toHaveLength(3);
        // Newest pins survive; the oldest (a) is unpinned.
        expect(history.find(item => item.url === "https://a").pinned).toBe(false);
        expect(history.find(item => item.url === "https://d").pinned).toBe(true);
    });

    it("addHistoryEntry never evicts a pinned entry when the buffer is full", () => {
        let history = [];
        for (let i = 0; i < 3; i += 1) {
            history = addHistoryEntry(history, { url: `https://keep${i}`, baseSearch: "" }, 3);
        }
        history = togglePinHistoryEntry(history, "https://keep1", "", 3);
        // Add two more; without pinning keep1 would be evicted.
        history = addHistoryEntry(history, { url: "https://new1", baseSearch: "" }, 3);
        history = addHistoryEntry(history, { url: "https://new2", baseSearch: "" }, 3);

        expect(history).toHaveLength(3);
        expect(history.some(item => item.url === "https://keep1" && item.pinned)).toBe(true);
        expect(history.map(item => item.url)).toEqual(
            expect.arrayContaining(["https://keep1", "https://new1", "https://new2"])
        );
    });

    it("addHistoryEntry preserves an existing pin for the same URL + query", () => {
        let history = addHistoryEntry([], { url: "https://a", baseSearch: "q" }, 20);
        history = togglePinHistoryEntry(history, "https://a", "q", 3);
        history = addHistoryEntry(history, { url: "https://b", baseSearch: "" }, 20);
        history = addHistoryEntry(history, { url: "https://a", baseSearch: "q" }, 20);
        expect(history.find(item => item.url === "https://a").pinned).toBe(true);
    });

    it("normalizeHistory preserves and caps pins", () => {
        const normalized = normalizeHistory(
            [
                { url: "https://a", baseSearch: "", pinned: true },
                { url: "https://b", baseSearch: "", pinned: true },
                { url: "https://c", baseSearch: "", pinned: true },
                { url: "https://d", baseSearch: "", pinned: true }
            ],
            20,
            3
        );
        expect(normalized.filter(item => item.pinned)).toHaveLength(3);
    });

    it("normalizeHistory drops invalid entries and caps length", () => {
        const normalized = normalizeHistory(
            [
                { url: "https://a", baseSearch: "q" },
                { nope: true },
                { url: "https://a", baseSearch: "q" },
                "junk",
                { url: "https://b" }
            ],
            20
        );
        expect(normalized.map(item => item.url)).toEqual(["https://a", "https://b"]);
        expect(normalizeHistory("not-array", 20)).toEqual([]);
    });

    it("MODE_CAPABILITIES derives mode support flags from the URL param sets", () => {
        expect(MODE_CAPABILITIES.calendar).toEqual(
            expect.objectContaining({ groups: false, tags: false, notes: true, keyword: false })
        );
        expect(MODE_CAPABILITIES[""]).toEqual(
            expect.objectContaining({ groups: true, tags: true, notes: false, keyword: true })
        );
    });

    it("removeHistoryEntry deletes only the targeted entry and clearUnpinnedHistory preserves pinned entries", () => {
        let history = [
            { url: "https://a", baseSearch: "q1", pinned: true },
            { url: "https://b", baseSearch: "q2", pinned: false },
            { url: "https://a", baseSearch: "q3", pinned: false }
        ];
        history = removeHistoryEntry(history, "https://b", "q2");
        expect(history.map(item => `${item.url}:${item.baseSearch}`)).toEqual([
            "https://a:q1",
            "https://a:q3"
        ]);

        const remaining = clearUnpinnedHistory(history);
        expect(remaining).toEqual([{ url: "https://a", baseSearch: "q1", pinned: true }]);
    });
});

describe("embedHtml — markup", () => {
    it("renders the history button, modal, count badge, and Save to History action button", () => {
        const html = renderSearchGuiHtml({ renderTarget: "peekViewer" });
        expect(html).toContain('id="usg-history-btn"');
        expect(html).toContain('id="usg-save-history-btn"');
        expect(html).toContain(">Save to History<");
        expect(html).not.toContain('id="usg-insert-btn"');
        expect(html).toContain('id="usg-history-modal"');
        expect(html).toContain('id="usg-history-list"');
        expect(html).toContain('id="usg-history-count"');
        expect(html).toContain('id="usg-history-count-badge"');
    });

    it("embeds initial history and preserves script-breakout safety", () => {
        const html = renderSearchGuiHtml({
            renderTarget: "section",
            initialHistory: [{ url: "https://www.amplenote.com/notes?tag=</script>", baseSearch: "q" }]
        });
        expect(html).toContain('"initialHistory"');
        expect(html).not.toContain("tag=</script>");
    });

    it("builds the controller script inline (no module imports) and stays escaped", () => {
        const html = renderSearchGuiHtml({ renderTarget: "section" });
        expect(html).toContain("createController");
        expect(html).toContain("var toggleGroupInclude");
        expect(html).toContain("var buildCriteriaPayload");
        // The serialized functions must not leak ES-module import statements.
        expect(html).not.toContain("import {");
    });

    it("presets are semantically labeled and untagged preset only targets untagged", () => {
        expect(EMBED_PRESETS["untagged-tasks"].groupIn).toEqual(["untagged"]);
        expect(EMBED_PRESETS["untagged-tasks"].label).toContain("Untagged Notes");
        expect(renderSearchGuiHtml({ renderTarget: "section" })).toContain(">Untagged Notes<");
    });
});

/**
 * Builds a jsdom-backed harness that loads the real rendered HTML and wires a
 * mock host bridge, so the controller runs exactly as it does in Amplenote.
 */
function loadController(overrides = {}) {
    const html = renderSearchGuiHtml({
        renderTarget: overrides.renderTarget || "section",
        notes: [{ uuid: "n1", name: "Daily" }],
        tags: [{ text: "work", color: "2563eb", noteCount: 5 }],
        canInsertInNote: true,
        initialState: overrides.initialState || null,
        initialPreview: overrides.initialPreview || null,
        initialHistory: overrides.initialHistory || []
    });

    // Extract the inline controller script and evaluate it against this DOM.
    const scriptMatch = html.match(/<script>([\s\S]*)<\/script>/);
    const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<script>/);
    document.body.innerHTML = bodyMatch ? bodyMatch[1] : "";

    const bridgeCalls = [];
    const callAmplenotePlugin = jest.fn((action, payload) => {
        bridgeCalls.push({ action, payload });
        if (action === "preview") {
            if (typeof overrides.onPreview === "function") return Promise.resolve(overrides.onPreview(payload));
            return Promise.resolve({
                baseUrl: "https://www.amplenote.com/notes?tag=work",
                baseSearch: "in:work",
                hasFilters: true,
                hasModeMatch: true,
                skippedFilters: [],
                unknownGroups: []
            });
        }
        if (action === "navigate") return Promise.resolve(undefined);
        if (action === "saveToNewNote") return Promise.resolve({ ok: true, message: "Saved." });
        if (action === "insertReport") return Promise.resolve({ ok: true, message: "Inserted." });
        return Promise.resolve({ ok: true });
    });

    const win = window;
    win.callAmplenotePlugin = callAmplenotePlugin;

    // Execute the serialized controller (matches the browser IIFE).
    new Function(scriptMatch[1])();

    return { html, bridgeCalls, callAmplenotePlugin };
}

describe("embedScript (jsdom) — controller behavior", () => {
    beforeEach(() => {
        window.localStorage.clear();
    });

    it("boots, renders group pills, and enables actions after a preview", async () => {
        loadController();
        await flush();
        const pills = document.querySelectorAll("#usg-group-cats .usg-group-pill");
        expect(pills.length).toBeGreaterThan(0);
        expect(document.getElementById("usg-active-count").textContent).toMatch(/filter/);
    });

    it("session toggles a group through the pill buttons without include/exclude overlap (F1)", async () => {
        loadController();
        await flush();
        const findArchivedPill = () =>
            Array.from(document.querySelectorAll("#usg-group-cats .usg-group-pill")).find(pill =>
                pill.textContent.includes("Archived")
            );

        let archivedPill = findArchivedPill();
        expect(archivedPill).toBeTruthy();
        archivedPill.querySelectorAll(".usg-mini-toggle")[0].click();
        await flush();
        // renderGroups rebuilds the pills, so re-query after each click.
        archivedPill = findArchivedPill();
        expect(archivedPill.classList.contains("is-inc")).toBe(true);

        archivedPill.querySelectorAll(".usg-mini-toggle")[1].click();
        await flush();
        archivedPill = findArchivedPill();
        expect(archivedPill.classList.contains("is-exc")).toBe(true);
        expect(archivedPill.classList.contains("is-inc")).toBe(false);

        // The payload sent to the host must never carry the value on both sides.
        const previewCall = window.callAmplenotePlugin.mock.calls
            .filter(([action]) => action === "preview")
            .pop();
        expect(previewCall[1].groupIn).not.toContain("archived");
        expect(previewCall[1].groupEx).toContain("archived");
    });

    it("a failed preview clears the URL and disables Open/Copy (F4)", async () => {
        loadController({
            onPreview: () => Promise.reject(new Error("preview boom"))
        });
        await flush();
        expect(document.getElementById("usg-open-btn").disabled).toBe(true);
        expect(document.getElementById("usg-copy-url-btn").disabled).toBe(true);
        expect(document.getElementById("usg-url-box").textContent).toContain("Select at least one filter");
    });

    it("records history when a link is opened and renders it in the modal", async () => {
        loadController({ initialPreview: {
            baseUrl: "https://www.amplenote.com/notes?tag=work",
            baseSearch: "in:work",
            hasFilters: true,
            hasModeMatch: true,
            skippedFilters: [],
            unknownGroups: []
        } });
        await flush();

        document.getElementById("usg-open-btn").click();
        await flush();

        document.getElementById("usg-history-btn").click();
        await flush();

        const rows = document.querySelectorAll("#usg-history-list .usg-history-row");
        expect(rows.length).toBe(1);
        expect(rows[0].textContent).toContain("https://www.amplenote.com/notes?tag=work");
        expect(document.getElementById("usg-history-modal").classList.contains("usg-hidden")).toBe(false);
    });

    it("pins a history entry from the modal and shows the pinned count", async () => {
        loadController({
            initialHistory: [
                { url: "https://www.amplenote.com/notes?tag=work", baseSearch: "in:work" }
            ]
        });
        await flush();
        document.getElementById("usg-history-btn").click();
        await flush();

        const row = document.querySelector("#usg-history-list .usg-history-row");
        const pinBtn = Array.from(row.querySelectorAll(".usg-history-actions .usg-btn")).find(btn =>
            btn.textContent === "Pin"
        );
        expect(pinBtn).toBeTruthy();
        pinBtn.click();
        await flush();

        const pinnedRow = document.querySelector("#usg-history-list .usg-history-row");
        expect(pinnedRow.classList.contains("is-pinned")).toBe(true);
        expect(document.getElementById("usg-history-count-badge").textContent).toContain("1 pinned");

        // The pin must be mirrored to the host for persistence.
        const saveHistoryCall = window.callAmplenotePlugin.mock.calls
            .filter(([action]) => action === "saveHistory")
            .pop();
        expect(saveHistoryCall[1][0].pinned).toBe(true);
        expect(HISTORY_CONFIG.maxPinned).toBe(3);
    });

    it("clears unpinned history from the modal while preserving pinned entries", async () => {
        loadController({
            initialHistory: [
                { url: "https://www.amplenote.com/notes?tag=pinned", baseSearch: "in:pinned", pinned: true },
                { url: "https://www.amplenote.com/notes?tag=work", baseSearch: "in:work", pinned: false }
            ]
        });
        await flush();
        document.getElementById("usg-history-btn").click();
        await flush();
        expect(document.querySelectorAll("#usg-history-list .usg-history-row")).toHaveLength(2);

        const clearBtn = document.getElementById("usg-history-clear-btn");
        clearBtn.click();
        await flush();
        // First click only arms the confirm; nothing is deleted yet.
        expect(clearBtn.textContent).toBe("Confirm clear?");
        expect(document.querySelectorAll("#usg-history-list .usg-history-row")).toHaveLength(2);

        clearBtn.click();
        await flush();
        const remainingRows = document.querySelectorAll("#usg-history-list .usg-history-row");
        expect(remainingRows).toHaveLength(1);
        expect(remainingRows[0].textContent).toContain("tag=pinned");
        expect(document.getElementById("usg-history-count-badge").textContent).toContain("1 pinned");

        const lastSave = window.callAmplenotePlugin.mock.calls
            .filter(([action]) => action === "saveHistory")
            .pop();
        expect(lastSave[1]).toEqual([
            expect.objectContaining({ url: "https://www.amplenote.com/notes?tag=pinned", pinned: true })
        ]);
    });

    it("deletes a single history entry from its row Delete button", async () => {
        loadController({
            initialHistory: [
                { url: "https://www.amplenote.com/notes?tag=one", baseSearch: "in:one" },
                { url: "https://www.amplenote.com/notes?tag=two", baseSearch: "in:two" }
            ]
        });
        await flush();
        document.getElementById("usg-history-btn").click();
        await flush();

        const rows = document.querySelectorAll("#usg-history-list .usg-history-row");
        expect(rows).toHaveLength(2);
        const deleteBtn = rows[0].querySelector(".usg-history-delete-btn");
        deleteBtn.click();
        await flush();
        // First click only arms the confirm; the row is still present.
        expect(deleteBtn.textContent).toBe("Confirm delete?");
        expect(document.querySelectorAll("#usg-history-list .usg-history-row")).toHaveLength(2);

        document.querySelector("#usg-history-list .usg-history-row .usg-history-delete-btn").click();
        await flush();

        const remainingRows = document.querySelectorAll("#usg-history-list .usg-history-row");
        expect(remainingRows).toHaveLength(1);
        expect(remainingRows[0].textContent).toContain("tag=two");
        expect(document.getElementById("usg-history-count-badge").textContent).toBe("1 saved");
    });

    it("reset button clears filters and notifies the host", async () => {
        loadController();
        await flush();
        const findArchivedPill = () =>
            Array.from(document.querySelectorAll("#usg-group-cats .usg-group-pill")).find(pill =>
                pill.textContent.includes("Archived")
            );
        findArchivedPill().querySelector(".usg-mini-toggle").click();
        await flush();
        expect(findArchivedPill().classList.contains("is-inc")).toBe(true);

        const resetBtn = document.getElementById("usg-reset-btn");
        resetBtn.click();
        await flush();
        // First click only arms the confirm; reset must not have run yet.
        expect(resetBtn.textContent).toBe("Confirm reset?");
        expect(window.callAmplenotePlugin.mock.calls.some(([action]) => action === "resetState")).toBe(
            false
        );
        expect(findArchivedPill().classList.contains("is-inc")).toBe(true);

        resetBtn.click();
        await flush();
        expect(window.callAmplenotePlugin.mock.calls.some(([action]) => action === "resetState")).toBe(true);
        expect(findArchivedPill().classList.contains("is-inc")).toBe(false);
        expect(document.getElementById("usg-group-extra-in").value).toBe("");
        expect(resetBtn.textContent).toBe("Reset");
    });

    it("auto-reverts an armed destructive button if it is not confirmed in time", async () => {
        jest.useFakeTimers();
        try {
            loadController();
            jest.advanceTimersByTime(100);
            const resetBtn = document.getElementById("usg-reset-btn");

            resetBtn.click();
            expect(resetBtn.textContent).toBe("Confirm reset?");
            expect(resetBtn.classList.contains("is-armed")).toBe(true);

            // Let the guard timeout elapse without a second click.
            jest.advanceTimersByTime(EMBED_CONFIG.confirmTimeoutMs + 500);
            expect(resetBtn.textContent).toBe("Reset");
            expect(resetBtn.classList.contains("is-armed")).toBe(false);
            expect(
                window.callAmplenotePlugin.mock.calls.some(([action]) => action === "resetState")
            ).toBe(false);
        } finally {
            jest.useRealTimers();
        }
    });

    it("keeps only one destructive control armed at a time", async () => {
        loadController({
            initialHistory: [{ url: "https://www.amplenote.com/notes?tag=one", baseSearch: "in:one" }]
        });
        await flush();
        const resetBtn = document.getElementById("usg-reset-btn");
        resetBtn.click();
        expect(resetBtn.textContent).toBe("Confirm reset?");

        document.getElementById("usg-history-btn").click();
        await flush();
        const deleteBtn = document.querySelector(
            "#usg-history-list .usg-history-row .usg-history-delete-btn"
        );
        deleteBtn.click();
        expect(deleteBtn.textContent).toBe("Confirm delete?");
        // Arming Delete reverts the previously armed Reset button.
        expect(resetBtn.textContent).toBe("Reset");
        expect(resetBtn.classList.contains("is-armed")).toBe(false);
    });

    it("applies a preset through the preset buttons", async () => {
        loadController();
        await flush();
        const presetBtn = document.querySelector('[data-preset="vault-notes"]');
        presetBtn.click();
        await flush();
        const vaultPill = Array.from(
            document.querySelectorAll("#usg-group-cats .usg-group-pill")
        ).find(pill => pill.textContent.includes("Vault"));
        expect(vaultPill.classList.contains("is-inc")).toBe(true);
    });

    it("saves the ready link to history without navigating when clicking Save to History", async () => {
        loadController();
        await flush();

        const saveHistoryBtn = document.getElementById("usg-save-history-btn");
        expect(saveHistoryBtn.disabled).toBe(true);

        const archivedPill = Array.from(
            document.querySelectorAll("#usg-group-cats .usg-group-pill")
        ).find(pill => pill.textContent.includes("Archived"));
        archivedPill.querySelector(".usg-mini-toggle").click();
        await flush();

        expect(saveHistoryBtn.disabled).toBe(false);
        saveHistoryBtn.click();
        await flush();

        expect(
            window.callAmplenotePlugin.mock.calls.some(([action]) => action === "navigate")
        ).toBe(false);
        expect(document.getElementById("usg-history-count").textContent).toBe("1");
        expect(document.getElementById("usg-status-box").textContent).toBe(
            "Saved link to history."
        );
    });
});
