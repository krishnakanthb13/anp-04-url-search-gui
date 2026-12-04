import { buildReportSummary, formatDateTime } from "../lib/builders/reportBuilder.js";
import {
    buildReportSummary as barrelBuildReportSummary,
    formatDateTime as barrelFormatDateTime
} from "../lib/builders/index.js";

describe("reportBuilder — Happy Path", () => {
    it("re-exports formatDateTime and buildReportSummary from builders barrel", () => {
        expect(barrelFormatDateTime).toBe(formatDateTime);
        expect(barrelBuildReportSummary).toBe(buildReportSummary);
    });

    it("formatDateTime formats single-digit date and time fields with zero padding", () => {
        const sampleDate = new Date(2026, 0, 5, 4, 7, 9);
        expect(formatDateTime(sampleDate)).toEqual({
            currentDate: "2026-01-05",
            currentTime: "04:07:09"
        });
    });

    it("buildReportSummary formats Markdown with selections, notes, modifiers, and timestamp", () => {
        const parsed = {
            taskOrnote: "tasks",
            tagsArrayIn: ["work"],
            groupArrayIn: ["archived"],
            raw: {
                groupIn: "archived",
                groupEx: "deleted",
                tagIn: "work",
                tagEx: "temp",
                noteIn: { uuid: "u1", name: "Roadmap" },
                noteEx: { uuid: "u2", name: "Archive" },
                searchTxt: "budget",
                taskOrnote: "tasks",
                exactMatch: true,
                excludeSubtags: true
            }
        };
        const fixedDate = new Date(2026, 11, 4, 10, 30, 5);
        const url = "https://www.amplenote.com/notes/tasks?tag=work";

        const report = buildReportSummary(parsed, 'in:work,^work/ "budget"', url, fixedDate);

        expect(report).toContain(
            '- Search Option: `in:work,^work/ "budget"` (In-app search query for Tasks Search)'
        );
        expect(report).toContain(`- URL Option: [${url}](${url})`);
        expect(report).toContain("- Groups Included: archived");
        expect(report).toContain("- Groups Excluded: deleted");
        expect(report).toContain("- Tags Included: work");
        expect(report).toContain("- Tags Excluded: temp");
        expect(report).toContain("- Notes Included: Roadmap");
        expect(report).toContain("- Notes Excluded: Archive");
        expect(report).toContain("- Search Text: budget");
        expect(report).toContain("- Exact Keyword Match: Yes");
        expect(report).toContain("- Exclude Child Subtags: Yes");
        expect(report).toContain("- Search In: Tasks");
        expect(report).toContain("- Skipped Filters (Unsupported in Tasks): Groups");
        expect(report).toContain("- Report Date & Time: 2026-12-04 10:30:05");
    });
});

describe("reportBuilder — Edge Cases", () => {
    it("falls back to 'None', 'No', and 'Notes' when raw fields or baseSearch are missing", () => {
        const fixedDate = new Date(2026, 5, 15, 12, 0, 0);
        const report = buildReportSummary(null, "", null, fixedDate);

        expect(report).toContain("- Search Option: None (In-app search query for Notes Search)");
        expect(report).toContain("- URL Option: None");
        expect(report).toContain("- Groups Included: None");
        expect(report).toContain("- Notes Included: None");
        expect(report).toContain("- Exact Keyword Match: No");
        expect(report).toContain("- Exclude Child Subtags: No");
        expect(report).toContain("- Search In: Notes");
        expect(report).not.toContain("Skipped Filters");
    });
});

describe("reportBuilder — Error Handling", () => {
    it("formatDateTime throws TypeError on non-Date or invalid Date values", () => {
        expect(() => formatDateTime("2026-12-04")).toThrow("A valid Date instance is required.");
        expect(() => formatDateTime(new Date("invalid"))).toThrow(
            "A valid Date instance is required."
        );
    });
});

describe("reportBuilder — Regression", () => {
    it("wraps baseSearch in backticks instead of angle brackets and neutralizes embedded backticks", () => {
        const fixedDate = new Date(2026, 11, 4, 9, 0, 0);
        const report = buildReportSummary(
            { raw: {} },
            "<script>alert(`xss`)</script>",
            "https://www.amplenote.com/notes?",
            fixedDate
        );

        expect(report).toContain("- Search Option: `<script>alert('xss')</script>`");
        expect(report).not.toContain("- Search Option: <<script>");
    });

    it("escapes parentheses in the URL so the Markdown link is not truncated", () => {
        const fixedDate = new Date(2026, 11, 4, 9, 0, 0);
        const url = "https://www.amplenote.com/notes?query=budget%20(Q4)";
        const report = buildReportSummary({ raw: {} }, "", url, fixedDate);

        expect(report).toContain(
            "- URL Option: [https://www.amplenote.com/notes?query=budget%20%28Q4%29]"
        );
        expect(report).not.toContain("%20(Q4)");
    });

    it("neutralizes newlines and pipes injected through raw report fields", () => {
        const fixedDate = new Date(2026, 11, 4, 9, 0, 0);
        const report = buildReportSummary(
            {
                raw: {
                    searchTxt: "line1\n- injected",
                    noteIn: { name: "A|B`C" },
                    tagIn: ["work", "q4"]
                }
            },
            "",
            "https://www.amplenote.com/notes?",
            fixedDate
        );

        expect(report).toContain("- Search Text: line1 - injected");
        expect(report).toContain("- Notes Included: A\\|B'C");
        expect(report).toContain("- Tags Included: work, q4");
        expect(report).not.toContain("\n- injected");
    });

    it("escapes angle brackets so raw HTML cannot be injected into the report (F6)", () => {
        const fixedDate = new Date(2026, 11, 4, 9, 0, 0);
        const report = buildReportSummary(
            {
                raw: {
                    groupIn: "<img src=x onerror=alert(1)>",
                    noteIn: { name: "<b>bold</b>" },
                    tagIn: ["<script>alert(1)</script>"]
                }
            },
            "",
            "https://www.amplenote.com/notes?",
            fixedDate
        );

        expect(report).not.toContain("<img src=x");
        expect(report).not.toContain("<b>bold</b>");
        expect(report).not.toContain("<script>");
        expect(report).toContain("&lt;img src=x onerror=alert(1)&gt;");
        expect(report).toContain("&lt;b&gt;bold&lt;/b&gt;");
    });

    it("reports unrecognized groups from parsed input", () => {
        const fixedDate = new Date(2026, 11, 4, 9, 0, 0);
        const report = buildReportSummary(
            { raw: { groupIn: "archived, bogusGroup" }, unknownGroups: ["bogusGroup"] },
            "",
            "https://www.amplenote.com/notes?group=archived",
            fixedDate
        );

        expect(report).toContain("- Unrecognized Groups (may not match): bogusGroup");
    });
});
