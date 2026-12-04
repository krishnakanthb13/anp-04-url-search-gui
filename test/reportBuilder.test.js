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
        const sampleDate = new Date(2026, 0, 5, 4, 7, 9); // 2026-01-05 04:07:09
        expect(formatDateTime(sampleDate)).toEqual({
            currentDate: "2026-01-05",
            currentTime: "04:07:09"
        });
    });

    it("buildReportSummary produces formatted Markdown with results, selections, and timestamp", () => {
        const parsed = {
            raw: {
                groupIn: "archived",
                groupEx: "deleted",
                tagIn: "work",
                tagEx: "temp",
                searchTxt: "budget",
                taskOrnote: "tasks"
            }
        };
        const fixedDate = new Date(2026, 11, 4, 10, 30, 5);
        const url = "https://www.amplenote.com/notes/tasks?tag=work";

        const report = buildReportSummary(parsed, "in:work budget", url, fixedDate);

        expect(report).toContain("- Search Option: `in:work budget` . (Works only for Notes Search).");
        expect(report).toContain(`- URL Option: [${url}](${url})`);
        expect(report).toContain("- Groups Included: archived");
        expect(report).toContain("- Groups Excluded: deleted");
        expect(report).toContain("- Tags Included: work");
        expect(report).toContain("- Tags Excluded: temp");
        expect(report).toContain("- Search Text: budget");
        expect(report).toContain("- Search Tasks: tasks");
        expect(report).toContain("- Report Date & Time: 2026-12-04 10:30:05");
    });
});

describe("reportBuilder — Edge Cases", () => {
    it("falls back to 'None' and 'Notes' when raw fields or baseSearch are missing", () => {
        const fixedDate = new Date(2026, 5, 15, 12, 0, 0);
        const report = buildReportSummary(null, "", null, fixedDate);

        expect(report).toContain("- Search Option: None . (Works only for Notes Search).");
        expect(report).toContain("- URL Option: []()");
        expect(report).toContain("- Groups Included: None");
        expect(report).toContain("- Search Tasks: Notes");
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

        expect(report).toContain("- Search Option: `<script>alert('xss')</script>` .");
        expect(report).not.toContain("- Search Option: <<script>");
    });
});
