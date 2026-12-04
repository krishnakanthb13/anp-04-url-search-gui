import { buildEmbedStyles, sanitizeStyleProperties } from "../lib/ui/embedStyles.js";
import {
    EMBED_THEMES,
    escapeHtml,
    renderSearchGuiHtml,
    serializeJsonForScript
} from "../lib/ui/embedHtml.js";

describe("embedStyles — Happy Path & Security", () => {
    it("sanitizeStyleProperties strips </style breakouts and handles non-strings", () => {
        expect(sanitizeStyleProperties("--a: 1;</style><script>alert(1)</script>")).not.toContain(
            "</style"
        );
        expect(sanitizeStyleProperties(null)).toBe("");
    });

    it("buildEmbedStyles includes Amplenote theme variables, dark mode, responsive breakpoints, and a11y rules", () => {
        const css = buildEmbedStyles("--color-accent: #10b981;");
        expect(css).toContain("--color-accent: #10b981;");
        expect(css).toContain("@media (prefers-color-scheme: dark)");
        expect(css).toContain("container-type: inline-size");
        expect(css).toContain("@container (max-width: 600px)");
        expect(css).toContain("@container (max-width: 460px)");
        expect(css).toContain("@media (min-width: 900px)");
        expect(css).toContain("@media (max-width: 640px)");
        expect(css).toContain(":focus-visible");
        expect(css).toContain("@media (prefers-reduced-motion: reduce)");
        expect(css).toContain('[data-theme="light-teal"]');
        expect(css).toContain('[data-theme="light-ocean"]');
        expect(css).toContain('[data-theme="light-paper"]');
        expect(css).toContain('[data-theme="light-lavender"]');
        expect(css).toContain('[data-theme="dark-midnight"]');
        expect(css).toContain('[data-theme="dark-obsidian"]');
        expect(css).toContain('[data-theme="dark-nord"]');
        expect(css).toContain('[data-theme="dark-forest"]');
        expect(css).toContain(".usg-toolbar");
        expect(css).toContain(".usg-preset-btn");
        expect(css).toContain(".usg-card.is-disabled");
    });
});

describe("embedHtml — Happy Path & UI/UX", () => {
    it("escapeHtml and serializeJsonForScript neutralize markup and script breakouts", () => {
        expect(escapeHtml('<script>"test"</script>')).toBe(
            "&lt;script&gt;&quot;test&quot;&lt;/script&gt;"
        );
        expect(serializeJsonForScript({ name: "</script><img onerror=alert(1)>" })).not.toContain(
            "</script>"
        );
    });

    it("renders Peek Viewer HTML with SVG icons, active summary, accordions, sticky bar, and navigate bridge", () => {
        const html = renderSearchGuiHtml({
            renderTarget: "peekViewer",
            notes: [{ uuid: "n1", name: "Daily </script> Note" }],
            tags: [{ text: "work", color: "2563eb", noteCount: 5 }],
            canInsertInNote: true
        });

        expect(html).toContain('data-view="peek"');
        expect(html).toContain('id="usg-expand-btn"');
        expect(html).toContain('id="usg-active-summary"');
        expect(html).toContain('id="usg-active-count"');
        expect(html).toContain('id="usg-sticky-bar"');
        expect(html).toContain('id="usg-sticky-open-btn"');
        expect(html).toContain('data-collapse-target="usg-groups-card"');
        expect(html).toContain('role="tablist"');
        expect(html).toContain("<svg ");
        expect(html).toContain('callPlugin("navigate"');
        expect(html).not.toContain("Daily </script> Note");
    });

    it("renders Full Screen HTML without the expand button", () => {
        const html = renderSearchGuiHtml({
            renderTarget: "section",
            notes: [],
            tags: [],
            canInsertInNote: false
        });

        expect(html).toContain('data-view="fullscreen"');
        expect(html).not.toContain('id="usg-expand-btn"');
    });

    it("includes 4 light and 4 dark cycling themes, collapse/expand all, presets, and keyboard shortcuts", () => {
        expect(Array.isArray(EMBED_THEMES)).toBe(true);
        expect(EMBED_THEMES).toHaveLength(8);
        expect(EMBED_THEMES.filter((t) => t.mode === "light")).toHaveLength(4);
        expect(EMBED_THEMES.filter((t) => t.mode === "dark")).toHaveLength(4);

        const html = renderSearchGuiHtml({
            renderTarget: "section",
            notes: [],
            tags: [],
            canInsertInNote: false
        });

        expect(html).toContain('id="usg-theme-btn"');
        expect(html).toContain('id="usg-theme-label"');
        expect(html).toContain('id="usg-collapse-all-btn"');
        expect(html).toContain('id="usg-expand-all-btn"');
        expect(html).toContain('id="usg-presets-row"');
        expect(html).toContain("usg-collapsible");
        expect(html).toContain("initTheme");
        expect(html).toContain("setAllSectionsCollapsed");
        expect(html).toContain("flashButtonText");
        expect(html).toContain("Escape");
        expect(html).toContain("ctrlKey");
        expect(html).toContain('id="usg-keyword-badge"');
        expect(html).toContain("setCardControlsDisabled");
        expect(html).toContain("syncDisabledControls");
        expect(html).toContain("initSavedState");
        expect(html).toContain("usg_embed_state");
    });

    it("embeds restored initialState and initialPreview safely without script breakouts", () => {
        const html = renderSearchGuiHtml({
            renderTarget: "peekViewer",
            initialState: {
                taskOrnote: "calendar",
                noteIn: [{ uuid: "u1", name: "Note </script>" }],
                collapsedSections: { "usg-groups-card": true }
            },
            initialPreview: {
                baseUrl: "https://www.amplenote.com/notes/calendar?references=u1",
                baseSearch: '"Note </script>"',
                hasFilters: true,
                hasModeMatch: true,
                skippedFilters: [],
                unknownGroups: []
            }
        });

        expect(html).toContain('"taskOrnote":"calendar"');
        expect(html).toContain("https://www.amplenote.com/notes/calendar?references=u1");
        expect(html).not.toContain("Note </script>");
    });
});
