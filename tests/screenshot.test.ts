
import { describe, it, expect } from "vitest";
import { generateScreenshots } from "../src/services/screenshot.service.js";
import { writeFile, mkdir } from "node:fs/promises";

describe("Screenshot Service", () => {
    it("should generate code and output screenshots", async () => {
        const result = await generateScreenshots({
            language: "cpp",
            code: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello World";
    return 0;
}`,
            stdin: "",
            executionResult: {
                status: "success",
                stdout: "Hello World",
                stderr: "",
                exitCode: 0,
                executionTime: 12
            }
        });

        const outputDir = "tests/output";

        await mkdir(outputDir, { recursive: true });

        for (const screenshot of result.screenshots) {
            await writeFile(
                `${outputDir}/${screenshot.filename}`,
                Buffer.from(screenshot.data, "base64")
            );
        }

        expect(result.success).toBe(true);
        expect(result.totalScreenshots).toBe(2);
        expect(result.screenshots).toHaveLength(2);

        expect(
            result.screenshots.some(s => s.type === "code")
        ).toBe(true);

        expect(
            result.screenshots.some(s => s.type === "output")
        ).toBe(true);

        for (const screenshot of result.screenshots) {
            expect(screenshot.data).toBeTruthy();
            expect(screenshot.data).toMatch(/^[A-Za-z0-9+/]+=*$/);
        }
    });

    it("should generate multiple code screenshots for code exceeding 40 lines", async () => {
        const code = Array.from(
            { length: 100 },
            (_, index) => `// Line ${index + 1}`
        ).join("\n");

        const result = await generateScreenshots({
            language: "cpp",
            code,
            stdin: "",
            executionResult: {
                status: "success",
                stdout: "Done",
                stderr: "",
                exitCode: 0,
                executionTime: 10
            }
        });

        const codeScreenshots = result.screenshots.filter(
            screenshot => screenshot.type === "code"
        );

        expect(codeScreenshots).toHaveLength(3);
        expect(result.totalScreenshots).toBe(4);

        expect(codeScreenshots[0]!.page).toBe(1);
        expect(codeScreenshots[1]!.page).toBe(2);
        expect(codeScreenshots[2]!.page).toBe(3);
    });

    it("should generate only code and output screenshots when stdin is empty", async () => {
        const result = await generateScreenshots({
            language: "cpp",
            code: "int main() { return 0; }",
            stdin: "",
            executionResult: {
                status: "success",
                stdout: "",
                stderr: "",
                exitCode: 0,
                executionTime: 5
            }
        });

        expect(result.totalScreenshots).toBe(2);
        expect(result.screenshots.map(s => s.type)).toEqual([
            "code",
            "output"
        ]);
    });

    it("should include stdin in the output screenshot", async () => {
        const result = await generateScreenshots({
            language: "cpp",
            code: "int main() { return 0; }",
            stdin: "5\n10",
            executionResult: {
                status: "success",
                stdout: "15",
                stderr: "",
                exitCode: 0,
                executionTime: 5
            }
        });

        expect(result.totalScreenshots).toBe(2);

        const outputScreenshot = result.screenshots.find(
            screenshot => screenshot.type === "output"
        );

        expect(outputScreenshot).toBeDefined();
        expect(outputScreenshot!.data).toBeTruthy();
    });

    it("should generate a screenshot for long code lines", async () => {
        const longLine = `// ${"A".repeat(500)}`;

        const result = await generateScreenshots({
            language: "cpp",
            code: longLine,
            stdin: "",
            executionResult: {
                status: "success",
                stdout: "",
                stderr: "",
                exitCode: 0,
                executionTime: 5
            }
        });

        const codeScreenshot = result.screenshots.find(
            screenshot => screenshot.type === "code"
        );

        expect(codeScreenshot).toBeDefined();
        expect(codeScreenshot!.data.length).toBeGreaterThan(0);
    });
});
