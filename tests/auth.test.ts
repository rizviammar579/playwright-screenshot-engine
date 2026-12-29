import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { generateScreenshots } from "../src/services/screenshot.service.js";

vi.mock("../src/services/screenshot.service.js", () => ({
    generateScreenshots: vi.fn()
}));

const mockedGenerateScreenshots = vi.mocked(generateScreenshots);

const validPayload = {
    language: "cpp",
    code: "int main() { return 0; }",
    stdin: "",
    executionResult: {
        status: "success",
        stdout: "Hello World",
        stderr: "",
        exitCode: 0,
        executionTime: 5
    }
};

const API_KEY = "test-api-key";

beforeEach(() => {
    process.env.API_KEY = API_KEY;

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


describe("API Authentication Tests", () => {
    
    it("should reject requests without an API key", async () => {
        const response = await request(app)
            .post("/api/screenshots")
            .send(validPayload);

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
    });

    it("should reject requests with an incorrect API key", async () => {
        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "wrong-api-key")
            .send(validPayload);

        expect(response.status).toBe(401);
    });

    it("should reject requests with an empty API key", async () => {
        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", "")
            .send(validPayload);

        expect(response.status).toBe(401);
    });

    it("should accept requests with a valid API key", async () => {
        const response = await request(app)
            .post("/api/screenshots")
            .set("x-api-key", API_KEY)
            .send(validPayload);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(mockedGenerateScreenshots).toHaveBeenCalledOnce();
    });


});