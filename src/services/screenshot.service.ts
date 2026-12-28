import type {
    ScreenshotRequest,
    ScreenshotResponse,
    GeneratedScreenshot,
    ScreenshotType
} from "../types/screenshot.types.js";

import {
    generateCodeHTML,
    generateInputHTML,
    generateOutputHTML
} from "./html.service.js";

import { captureScreenshot } from "./browser.service.js";

export const generateScreenshots = async (
    request: ScreenshotRequest
): Promise<ScreenshotResponse> => {
    const screenshots: GeneratedScreenshot[] = [];

    const sections = [
        {
            type: "code" as const,
            html: generateCodeHTML(request.code, request.language),
            filename: "code.png"
        },
        {
            type: "input" as const,
            html: generateInputHTML(request.stdin),
            filename: "input.png"
        },
        {
            type: "output" as const,
            html: generateOutputHTML(request.executionResult),
            filename: "output.png"
        }
    ];

    for (const section of sections) {
        const imageBuffer = await captureScreenshot(section.html);

        screenshots.push({
            filename: section.filename,
            type: section.type,
            page: 1,
            data: imageBuffer.toString("base64")
        });
    }

    return {
        success: true,
        screenshots,
        totalScreenshots: screenshots.length
    };
};