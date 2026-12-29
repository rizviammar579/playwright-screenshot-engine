import { describe, it, expect } from "vitest";
import { mkdir, writeFile } from "node:fs/promises";
import { generateScreenshots } from "../src/services/screenshot.service.js";
import type { GeneratedScreenshot } from "../src/types/screenshot.types.js";

const saveScreenshots = async (
    screenshots: GeneratedScreenshot[],
    folder: string
) => {
    const outputDir = `tests/output/language/${folder}`;

    await mkdir(outputDir, { recursive: true });

    for (const screenshot of screenshots) {
        await writeFile(
            `${outputDir}/${screenshot.filename}`,
            Buffer.from(screenshot.data, "base64")
        );
    }
};

const executionResult = {
    status: "success" as const,
    stdout: "Maximum: 95\nMinimum: 72\nAverage: 84.5",
    stderr: "",
    exitCode: 0,
    executionTime: 12
};

describe("Language Tests", () => {
    it("should generate screenshots for C++", async () => {
        const result = await generateScreenshots({
            language: "cpp",
            code: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<int> marks = {85, 72, 95, 80, 91};

    int maximum = *max_element(marks.begin(), marks.end());
    int minimum = *min_element(marks.begin(), marks.end());

    double sum = 0;
    for (int mark : marks) {
        sum += mark;
    }

    double average = sum / marks.size();

    cout << "Maximum: " << maximum << endl;
    cout << "Minimum: " << minimum << endl;
    cout << "Average: " << average << endl;

    return 0;
}`,
            stdin: "",
            executionResult
        });

        await saveScreenshots(result.screenshots, "cpp");

        expect(result.success).toBe(true);
        expect(result.totalScreenshots).toBe(2);
    });

    it("should generate screenshots for C", async () => {
        const result = await generateScreenshots({
            language: "c",
            code: `#include <stdio.h>

int main() {
    int marks[] = {85, 72, 95, 80, 91};
    int size = sizeof(marks) / sizeof(marks[0]);

    int maximum = marks[0];
    int minimum = marks[0];
    int sum = 0;

    for (int i = 0; i < size; i++) {
        if (marks[i] > maximum) {
            maximum = marks[i];
        }

        if (marks[i] < minimum) {
            minimum = marks[i];
        }

        sum += marks[i];
    }

    double average = (double)sum / size;

    printf("Maximum: %d\\n", maximum);
    printf("Minimum: %d\\n", minimum);
    printf("Average: %.1f\\n", average);

    return 0;
}`,
            stdin: "",
            executionResult
        });

        await saveScreenshots(result.screenshots, "c");

        expect(result.success).toBe(true);
        expect(result.totalScreenshots).toBe(2);
    });

    it("should generate screenshots for Python", async () => {
        const result = await generateScreenshots({
            language: "python",
            code: `def calculate_statistics(marks):
    maximum = max(marks)
    minimum = min(marks)
    average = sum(marks) / len(marks)

    return maximum, minimum, average


def main():
    marks = [85, 72, 95, 80, 91]

    maximum, minimum, average = calculate_statistics(marks)

    print(f"Maximum: {maximum}")
    print(f"Minimum: {minimum}")
    print(f"Average: {average}")


if __name__ == "__main__":
    main()`,
            stdin: "",
            executionResult
        });

        await saveScreenshots(result.screenshots, "python");

        expect(result.success).toBe(true);
        expect(result.totalScreenshots).toBe(2);
    });

    it("should generate screenshots for JavaScript", async () => {
        const result = await generateScreenshots({
            language: "javascript",
            code: `function calculateStatistics(marks) {
    const maximum = Math.max(...marks);
    const minimum = Math.min(...marks);

    const sum = marks.reduce((total, mark) => {
        return total + mark;
    }, 0);

    const average = sum / marks.length;

    return { maximum, minimum, average };
}

function main() {
    const marks = [85, 72, 95, 80, 91];

    const result = calculateStatistics(marks);

    console.log("Maximum:", result.maximum);
    console.log("Minimum:", result.minimum);
    console.log("Average:", result.average);
}

main();`,
            stdin: "",
            executionResult
        });

        await saveScreenshots(result.screenshots, "javascript");

        expect(result.success).toBe(true);
        expect(result.totalScreenshots).toBe(2);
    });

    it("should generate screenshots for Java", async () => {
        const result = await generateScreenshots({
            language: "java",
            code: `import java.util.Arrays;

public class Main {

    public static int[] calculateStatistics(int[] marks) {
        int maximum = marks[0];
        int minimum = marks[0];
        int sum = 0;

        for (int mark : marks) {
            maximum = Math.max(maximum, mark);
            minimum = Math.min(minimum, mark);
            sum += mark;
        }

        int average = sum / marks.length;

        return new int[]{maximum, minimum, average};
    }

    public static void main(String[] args) {
        int[] marks = {85, 72, 95, 80, 91};

        int[] result = calculateStatistics(marks);

        System.out.println("Maximum: " + result[0]);
        System.out.println("Minimum: " + result[1]);
        System.out.println("Average: " + result[2]);
    }
}`,
            stdin: "",
            executionResult
        });

        await saveScreenshots(result.screenshots, "java");

        expect(result.success).toBe(true);
        expect(result.totalScreenshots).toBe(2);
    });
});
