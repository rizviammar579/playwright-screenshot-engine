import type { Request, Response } from "express";
import type { ScreenshotRequest } from "../types/screenshot.types.js";
import { generateScreenshots as generateScreenshotsService } from "../services/screenshot.service.js";

const MAX_CODE_SIZE = 100 * 1024; // 100KB
const MAX_STDIN_SIZE = 100 * 1024; // 100KB

const supportedLanguages = [
    "cpp",
    "c",
    "python",
    "javascript",
    "java"
];

const supportedStatuses = [
    "success",
    "compilation_error",
    "runtime_error",
    "timeout",
    "compilation_timeout",
    "output_limit_exceeded"
];

export const generateScreenshotsController = async (
    req: Request,
    res: Response
): Promise<void> => {

    const body = req.body;

    if (!body || typeof body !== "object" || Array.isArray(body)) {
        res.status(400).json({
            success: false,
            message: "Invalid request body"
        });
        return;
    }

    const { language, code, stdin, executionResult } = body;

    if (!supportedLanguages.includes(language)) {
        res.status(400).json({
            success: false,
            message: "Unsupported programming language"
        });
        return;
    }

    if (
        typeof code !== "string" ||
        code.trim().length === 0 ||
        Buffer.byteLength(code, "utf8") > MAX_CODE_SIZE
    ) {
        res.status(400).json({
            success: false,
            message: "Invalid code or code size exceeds 100 KB"
        });
        return;
    }

    if (
        typeof stdin !== "string" ||
        Buffer.byteLength(stdin, "utf8") > MAX_STDIN_SIZE
    ) {
        res.status(400).json({
            success: false,
            message: "Invalid stdin or stdin size exceeds 100 KB"
        });
        return;
    }

    if (
        !executionResult ||
        typeof executionResult !== "object" ||
        Array.isArray(executionResult)
    ) {
        res.status(400).json({
            success: false,
            message: "Invalid execution result"
        });
        return;
    }

    const { status, stdout, stderr, exitCode, executionTime } = executionResult;

    if (!supportedStatuses.includes(status)) {
        res.status(400).json({
            success: false,
            message: "Invalid execution status"
        });
        return;
    }

    if (typeof stdout !== "string" || typeof stderr !== "string") {
        res.status(400).json({
            success: false,
            message: "stdout and stderr must be strings"
        });
        return;
    }

    if (
        exitCode !== null &&
        (!Number.isInteger(exitCode))
    ) {
        res.status(400).json({
            success: false,
            message: "exitCode must be an integer or null"
        });
        return;
    }

    if (
        typeof executionTime !== "number" ||
        !Number.isFinite(executionTime) ||
        executionTime < 0
    ) {
        res.status(400).json({
            success: false,
            message: "Invalid execution time"
        });
        return;
    }

    const request: ScreenshotRequest = {
        language,
        code,
        stdin,
        executionResult: {
            status,
            stdout,
            stderr,
            exitCode,
            executionTime
        }
    };

    try {
        const result = await generateScreenshotsService(request);

        res.status(200).json(result);
    } catch (error) {
        console.error("Screenshot generation failed:", error);

        res.status(500).json({
            success: false,
            message: "Screenshot generation failed"
        });
    }
};
