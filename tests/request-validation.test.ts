import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { generateScreenshots } from "../src/services/screenshot.service.js";

vi.mock("../src/services/screenshot.service.js", () => ({
    generateScreenshots: vi.fn()
}));

vi.mock("../src/middleware/rate-limiter.middleware.js", () => ({
    rateLimiter: (_req: any, _res: any, next: any) => next()
}));

const mockedGenerateScreenshots = vi.mocked(generateScreenshots);

beforeEach(() => {
    vi.clearAllMocks();

    mockedGenerateScreenshots.mockResolvedValue({
        success: true,
        screenshots: [],
        totalScreenshots: 0
    });
});


const validPayload = {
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
};

beforeEach(() => {
    process.env.API_KEY = "test-api-key";

    vi.clearAllMocks();

    mockedGenerateScreenshots.mockResolvedValue({
        success: true,
        screenshots: [],
        totalScreenshots: 0
    });
});

afterEach(() => {
    delete process.env.API_KEY;
});


describe("Request Body Validation", () => {
    it("should reject an empty request body", async () => {
        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send();

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(mockedGenerateScreenshots).not.toHaveBeenCalled();
    });

    it("should reject an array as request body", async () => {
        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send([]);

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(mockedGenerateScreenshots).not.toHaveBeenCalled();
    });

    it("should return 400 for malformed JSON", async () => {
        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .set("Content-Type", "application/json")
            .send('{"language": "cpp", "code":');

        expect(response.status).toBe(400);
        expect(response.body).toEqual({
            success: false,
            message: "Invalid JSON request body"
        });
    });

    it("should return 413 for oversized JSON payload", async () => {
        const largePayload = {
            ...validPayload,
            code: "a".repeat(300 * 1024)
        }

        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send(largePayload);

        expect(response.status).toBe(413);
        expect(response.body).toEqual({
            success: false,
            message: "Request payload too large"
        });
    });
});


describe("Language Validation", () => {
    it("should reject a missing language", async () => {
        const { language, ...payload } = validPayload;

        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send(payload);

        expect(response.status).toBe(400);
        expect(mockedGenerateScreenshots).not.toHaveBeenCalled();
    });

    it("should reject an unsupported language", async () => {
        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send({
                ...validPayload,
                language: "ruby"
            });

        expect(response.status).toBe(400);
        expect(mockedGenerateScreenshots).not.toHaveBeenCalled();
    });
});


describe("Code Validation", () => {
    it("should reject missing code", async () => {
        const { code, ...payload } = validPayload;

        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send(payload);

        expect(response.status).toBe(400);
    });

    it("should reject non-string code", async () => {
        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send({
                ...validPayload,
                code: 123
            });

        expect(response.status).toBe(400);
    });

    it("should reject empty code", async () => {
        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send({
                ...validPayload,
                code: ""
            });

        expect(response.status).toBe(400);
    });

    it("should reject whitespace-only code", async () => {
        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send({
                ...validPayload,
                code: "   \n\t"
            });

        expect(response.status).toBe(400);
    });

    it("should reject code exceeding 100 KB", async () => {
        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send({
                ...validPayload,
                code: "a".repeat(100 * 1024 + 1)
            });

        expect(response.status).toBe(400);
    });
});


describe("Stdin Validation", () => {
    it("should reject missing stdin", async () => {
        const { stdin, ...payload } = validPayload;

        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send(payload);

        expect(response.status).toBe(400);
    });

    it("should reject non-string stdin", async () => {
        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send({
                ...validPayload,
                stdin: 123
            });

        expect(response.status).toBe(400);
    });

    it("should reject stdin exceeding 100 KB", async () => {
        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send({
                ...validPayload,
                stdin: "a".repeat(100 * 1024 + 1)
            });

        expect(response.status).toBe(400);
    });
});


describe("Execution Result Object Validation", () => {
    it("should reject missing executionResult", async () => {
        const { executionResult, ...payload } = validPayload;

        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send(payload);

        expect(response.status).toBe(400);
    });

    it("should reject null executionResult", async () => {
        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send({
                ...validPayload,
                executionResult: null
            });

        expect(response.status).toBe(400);
    });

    it("should reject an array as executionResult", async () => {
        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send({
                ...validPayload,
                executionResult: []
            });

        expect(response.status).toBe(400);
    });
});


describe("Execution Status Validation", () => {
    it("should reject missing status", async () => {
        const { status, ...executionResult } = validPayload.executionResult;

        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send({
                ...validPayload,
                executionResult
            });

        expect(response.status).toBe(400);
    });

    it("should reject unsupported status", async () => {
        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send({
                ...validPayload,
                executionResult: {
                    ...validPayload.executionResult,
                    status: "unknown"
                }
            });

        expect(response.status).toBe(400);
    });
});


describe("Stdout and Stderr Validation", () => {
    it("should reject non-string stdout", async () => {
        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send({
                ...validPayload,
                executionResult: {
                    ...validPayload.executionResult,
                    stdout: 123
                }
            });

        expect(response.status).toBe(400);
    });

    it("should reject non-string stderr", async () => {
        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send({
                ...validPayload,
                executionResult: {
                    ...validPayload.executionResult,
                    stderr: null
                }
            });

        expect(response.status).toBe(400);
    });
});



describe("Exit Code Validation", () => {
    it("should reject missing exitCode", async () => {
        const { exitCode, ...executionResult } = validPayload.executionResult;

        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send({
                ...validPayload,
                executionResult
            });

        expect(response.status).toBe(400);
    });

    it("should reject non-integer exitCode", async () => {
        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send({
                ...validPayload,
                executionResult: {
                    ...validPayload.executionResult,
                    exitCode: 1.5
                }
            });

        expect(response.status).toBe(400);
    });

    it("should reject string exitCode", async () => {
        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send({
                ...validPayload,
                executionResult: {
                    ...validPayload.executionResult,
                    exitCode: "0"
                }
            });

        expect(response.status).toBe(400);
    });


    it("should accept null exitCode", async () => {
        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send({
                ...validPayload,
                executionResult: {
                    ...validPayload.executionResult,
                    exitCode: null
                }
            });

        expect(response.status).toBe(200);
        expect(mockedGenerateScreenshots).toHaveBeenCalled();
    });

});


describe("Execution Time Validation", () => {
    it("should reject missing executionTime", async () => {
        const { executionTime, ...executionResult } = validPayload.executionResult;

        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send({
                ...validPayload,
                executionResult
            });

        expect(response.status).toBe(400);
    });

    it("should reject non-number executionTime", async () => {
        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send({
                ...validPayload,
                executionResult: {
                    ...validPayload.executionResult,
                    executionTime: "5"
                }
            });

        expect(response.status).toBe(400);
    });

    it("should reject negative executionTime", async () => {
        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send({
                ...validPayload,
                executionResult: {
                    ...validPayload.executionResult,
                    executionTime: -1
                }
            });

        expect(response.status).toBe(400);
    });
});


describe("Valid Request", () => {
    it("should accept a valid request and call the screenshot service", async () => {
        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "test-api-key")
            .send(validPayload);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);

        expect(mockedGenerateScreenshots).toHaveBeenCalledWith(
            validPayload
        );
    });
});


