import { describe, it, expect } from "vitest";
import { generateScreenshots } from "../src/services/screenshot.service.js";
import { mkdir, writeFile } from "node:fs/promises";
import type { GeneratedScreenshot } from "../src/types/screenshot.types.js";

const saveScreenshots = async (
    screenshots: GeneratedScreenshot[],
    testFolder: string
): Promise<void> => {
    const outputDir = `tests/output/functional/${testFolder}`;

    await mkdir(outputDir, { recursive: true });

    for (const screenshot of screenshots) {
        await writeFile(
            `${outputDir}/${screenshot.filename}`,
            Buffer.from(screenshot.data, "base64")
        );
    }
};


describe("Screenshot Generation", () => {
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

        await saveScreenshots(result.screenshots, "test1");

        expect(result.success).toBe(true);
        expect(result.totalScreenshots).toBe(2);
        expect(result.screenshots).toHaveLength(2);
        expect(result.screenshots.map(s => s.type)).toEqual([
            "code",
            "output"
        ]);
    });


    it("should generate valid Base64-encoded PNG images", async () => {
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

        await saveScreenshots(result.screenshots, "test2");

        for (const screenshot of result.screenshots) {
            const buffer = Buffer.from(screenshot.data, "base64");

            expect(buffer.length).toBeGreaterThan(0);

            // PNG signature
            expect(buffer.subarray(0, 8)).toEqual(
                Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
            );

            // Verify Base64 round-trip
            expect(buffer.toString("base64")).toBe(screenshot.data);
        }
    });


    it("should paginate code exceeding 40 lines", async () => {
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
                stdout: "",
                stderr: "",
                exitCode: 0,
                executionTime: 5
            }
        });

        await saveScreenshots(result.screenshots, "test3");

        const codeScreenshots = result.screenshots.filter(
            screenshot => screenshot.type === "code"
        );

        expect(codeScreenshots).toHaveLength(3);
        expect(result.totalScreenshots).toBe(4);

        expect(codeScreenshots.map(s => s.page)).toEqual([1, 2, 3]);
    });


    it("should generate only one code screenshot for code within 40 lines", async () => {
        const code = Array.from(
            { length: 20 },
            (_, index) => `// Line ${index + 1}`
        ).join("\n");

        const result = await generateScreenshots({
            language: "cpp",
            code,
            stdin: "",
            executionResult: {
                status: "success",
                stdout: "",
                stderr: "",
                exitCode: 0,
                executionTime: 5
            }
        });

        await saveScreenshots(result.screenshots, "test4");

        const codeScreenshots = result.screenshots.filter(
            screenshot => screenshot.type === "code"
        );

        expect(codeScreenshots).toHaveLength(1);
        expect(codeScreenshots[0]!.page).toBe(1);
        expect(result.totalScreenshots).toBe(2);
    });


    it("should handle empty stdin, stdout and stderr", async () => {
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

        await saveScreenshots(result.screenshots, "test5");

        expect(result.success).toBe(true);
        expect(result.totalScreenshots).toBe(2);
        expect(result.screenshots.map(s => s.type)).toEqual([
            "code",
            "output"
        ]);
    });


    it("should generate screenshots for extremely long code lines", async () => {
        const code = `// ${"A".repeat(500)}`;

        const result = await generateScreenshots({
            language: "cpp",
            code,
            stdin: "",
            executionResult: {
                status: "success",
                stdout: "",
                stderr: "",
                exitCode: 0,
                executionTime: 5
            }
        });

        await saveScreenshots(result.screenshots, "test6");

        expect(result.success).toBe(true);
        expect(result.totalScreenshots).toBe(2);

        const codeScreenshot = result.screenshots.find(
            screenshot => screenshot.type === "code"
        );

        expect(codeScreenshot).toBeDefined();
        expect(codeScreenshot!.data.length).toBeGreaterThan(0);
    });


    it("should generate output screenshots for all execution statuses", async () => {
        const statuses = [
            "success",
            "compilation_error",
            "runtime_error",
            "timeout",
            "compilation_timeout",
            "output_limit_exceeded"
        ] as const;

        for (const [index, status] of statuses.entries()) {
            const result = await generateScreenshots({
                language: "cpp",
                code: "int main() { return 0; }",
                stdin: "",
                executionResult: {
                    status,
                    stdout: "",
                    stderr: status === "success" ? "" : "Test error",
                    exitCode: status === "success" ? 0 : null,
                    executionTime: 5
                }
            });

            await saveScreenshots(result.screenshots, `test7/test7.${index + 1}`);

            expect(result.success).toBe(true);
            expect(result.totalScreenshots).toBe(2);
            expect(result.screenshots[1]!.type).toBe("output");
        }
    }, 30000);


    it("should correctly generate screenshots with multiline stdin", async () => {
        const result = await generateScreenshots({
            language: "cpp",
            code: `#include <iostream>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;
    cout << a + b;
    return 0;
}`,
            stdin: "10\n20",
            executionResult: {
                status: "success",
                stdout: "30",
                stderr: "",
                exitCode: 0,
                executionTime: 5
            }
        });

        await saveScreenshots(result.screenshots, "test8");

        expect(result.success).toBe(true);
        expect(result.totalScreenshots).toBe(2);
        expect(result.screenshots[1]!.type).toBe("output");
    });


    it("should safely render special HTML characters", async () => {
        const result = await generateScreenshots({
            language: "cpp",
            code: `#include <iostream>
using namespace std;

int main() {
    cout << "<script>alert('test')</script>";
    return 0;
}`,
            stdin: "",
            executionResult: {
                status: "success",
                stdout: "<script>alert('test')</script>",
                stderr: "",
                exitCode: 0,
                executionTime: 5
            }
        });

        await saveScreenshots(result.screenshots, "test9");

        expect(result.success).toBe(true);
        expect(result.totalScreenshots).toBe(2);

        for (const screenshot of result.screenshots) {
            expect(screenshot.data).toBeTruthy();
        }
    });


    it("should generate screenshots for large stdout and stderr", async () => {
        const result = await generateScreenshots({
            language: "cpp",
            code: "int main() { return 0; }",
            stdin: "",
            executionResult: {
                status: "runtime_error",
                stdout: "A".repeat(5000),
                stderr: "Error: " + "B".repeat(5000),
                exitCode: 1,
                executionTime: 5
            }
        });

        await saveScreenshots(result.screenshots, "test10");

        expect(result.success).toBe(true);
        expect(result.totalScreenshots).toBe(2);
        expect(result.screenshots[1]!.type).toBe("output");
        expect(result.screenshots[1]!.data.length).toBeGreaterThan(0);
    });



});
