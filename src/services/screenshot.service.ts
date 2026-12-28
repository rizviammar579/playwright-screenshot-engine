import type {
    ScreenshotRequest,
    ScreenshotResponse,
    GeneratedScreenshot,
    ScreenshotType
} from "../types/screenshot.types.js";

import {
    generateCodeHTML,
    generateOutputHTML
} from "./html.service.js";

import { captureScreenshot } from "./browser.service.js";
import { paginateCode } from "../utils/pagination.utils.js";

export const generateScreenshots = async (
    request: ScreenshotRequest
): Promise<ScreenshotResponse> => {
    const screenshots: GeneratedScreenshot[] = [];

    const codePages = paginateCode(request.code);

    const sections: {
        type: ScreenshotType;
        html: string;
        filename: string;
        page: number;
    }[] = [
        ...codePages.map((code, index) => ({
            type: "code" as const,
            html: generateCodeHTML(code, request.language),
            filename: `code-page-${index + 1}.png`,
            page: index + 1
        })),
        {
            type: "output" as const,
            html: generateOutputHTML(
                request.executionResult,
                request.stdin
            ),
            filename: "output.png",
            page: 1
        }
    ];

    for (const section of sections) {
        const imageBuffer = await captureScreenshot(section.html);

        screenshots.push({
            filename: section.filename,
            type: section.type,
            page: section.page,
            data: imageBuffer.toString("base64")
        });
    }

    return {
        success: true,
        screenshots,
        totalScreenshots: screenshots.length
    };
};