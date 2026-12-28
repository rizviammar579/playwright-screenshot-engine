import type {
    ExecutionResult,
    ProgrammingLanguage
} from "./execution.types.js";

export interface ScreenshotRequest {
    language: ProgrammingLanguage;
    code: string;
    stdin: string;
    executionResult: ExecutionResult;
}

export type ScreenshotType = "code" | "input" | "output";

export interface GeneratedScreenshot {
    filename: string;
    type: ScreenshotType;
    page: number;
    data: string;
}

export interface ScreenshotResponse {
    success: boolean;
    screenshots: GeneratedScreenshot[];
    totalScreenshots: number;
}
