# API Reference

Default local base URL: `http://localhost:4000`

<br>

| Method | Endpoint                                   | Auth    | Rate limited |
| ------ | ------------------------------------------ | ------- | ------------ |
| `GET`  | [`/health`](#get-health)                   | Public  | No           |
| `POST` | [`/api/screenshots`](#post-apiscreenshots) | API key | Yes          |

<br>

> The service does not execute code. The client supplies the code, language, stdin and execution result.

<br>

## GET /health

Checks whether the service is available. No authentication is required.

<br>

```bash
curl -i http://localhost:4000/health
```

<br>

A successful HTTP response indicates that the service is reachable.

<br>

## POST /api/screenshots

Generates highlighted and paginated code screenshots and one execution-output screenshot.

<br>

### Authentication

Send your API key in the `x-api-key` header. A missing or invalid key returns `401` Unauthorized.

```http
x-api-key: YOUR_API_KEY
Content-Type: application/json
```

<br>

### Rate Limiting

The screenshot generation endpoint is protected by an in-memory token bucket rate limiter.

<br>

| Setting                 | Value                   |
| ----------------------- | ----------------------- |
| Initial bucket capacity | 5 tokens                |
| Maximum tokens          | 5                       |
| Refill rate             | 1 token per second      |
| Cost per request        | 1 token                 |
| Protected endpoint      | `POST /api/screenshots` |
| Health endpoint         | Not rate limited        |

<br>

Each authenticated request consumes one token. Tokens refill at a rate of one token per second, up to the maximum capacity of five.

When the bucket has no available tokens, additional requests are rejected with `429 Too Many Requests`.

<br>
<br>

**Middleware execution order:**

1. API-key authentication validates the request.
2. Rate limiter checks and consumes a token.
3. Screenshot controller validates the request and generates screenshots.

Requests with missing or invalid API keys are rejected before reaching the rate limiter and therefore do not consume tokens.

<br>
<br>

**Implementation notes:**

- Rate-limit buckets are maintained in memory and tracked per client IP.
- Rate-limit state resets when the server restarts.
- The limiter is local to the running process and is not shared between multiple server instances.

<br>

### Request Body

<br>

| Field                           | Type            | Description                                            |
| ------------------------------- | --------------- | ------------------------------------------------------ |
| `language`                      | string          | One of the [supported languages](#supported-languages) |
| `code`                          | string          | Source code. Non-empty, at most 100 KB                 |
| `stdin`                         | string          | Program input. May be empty, at most 100 KB            |
| `executionResult`               | object          | Result of an execution performed elsewhere             |
| `executionResult.status`        | string          | One of the [supported statuses](#supported-statuses)   |
| `executionResult.stdout`        | string          | Standard output                                        |
| `executionResult.stderr`        | string          | Standard error                                         |
| `executionResult.exitCode`      | integer or null | Process exit code                                      |
| `executionResult.executionTime` | number          | Finite number greater than or equal to 0               |

<br>

### Supported Languages

The service supports the following programming languages:

- `cpp`
- `c`
- `python`
- `javascript`
- `java`

### Supported Statuses

| Status                  | Color in screenshot |
| ----------------------- | ------------------- |
| `success`               | Green               |
| `compilation_error`     | Red                 |
| `runtime_error`         | Red                 |
| `timeout`               | Orange              |
| `compilation_timeout`   | Orange              |
| `output_limit_exceeded` | Red                 |

<br>

### ✅ Validation Rules

- The body must be a JSON object.
- `language` must be supported.
- `code` must be a non-empty string of at most 100 KB.
- `stdin` must be a string of at most 100 KB.
- `executionResult` must be a valid object with the field types above.
- The whole JSON body must fit within **250 KB**. This includes `code`, `stdin`, `stdout`, `stderr` and JSON escaping, so two fields near their 100 KB limits leave little room for the rest.

<br>

### Example Request

```bash
curl -X POST http://localhost:4000/api/screenshots \
  -H "Content-Type: application/json" \
  -H "x-api-key: YOUR_API_KEY" \
  -d '{
    "language": "cpp",
    "code": "#include <iostream>\nusing namespace std;\nint main() {\n    cout << \"Hello World\";\n    return 0;\n}",
    "stdin": "",
    "executionResult": {
      "status": "success",
      "stdout": "Hello World",
      "stderr": "",
      "exitCode": 0,
      "executionTime": 12.5
    }
  }'
```

<br>

A failed execution is still a valid request, and its result is rendered in the output screenshot:

```json
{
  "language": "python",
  "code": "n = int(input())\nprint(10 / n)",
  "stdin": "0",
  "executionResult": {
    "status": "runtime_error",
    "stdout": "",
    "stderr": "ZeroDivisionError: division by zero",
    "exitCode": 1,
    "executionTime": 18
  }
}
```

<br>

### Successful Response: `200 OK`

```json
{
  "success": true,
  "screenshots": [
    {
      "filename": "code-page-1.png",
      "type": "code",
      "page": 1,
      "data": "BASE64_ENCODED_PNG_DATA"
    },
    {
      "filename": "output.png",
      "type": "output",
      "page": 1,
      "data": "BASE64_ENCODED_PNG_DATA"
    }
  ],
  "totalScreenshots": 2
}
```

<br>

| Field                    | Type    | Description                                |
| ------------------------ | ------- | ------------------------------------------ |
| `success`                | boolean | `true` when generation succeeds            |
| `screenshots`            | array   | Generated images                           |
| `screenshots[].filename` | string  | `code-page-N.png` or `output.png`          |
| `screenshots[].type`     | string  | `code` or `output`                         |
| `screenshots[].page`     | number  | Page number within its type, starting at 1 |
| `screenshots[].data`     | string  | Base64-encoded PNG                         |
| `totalScreenshots`       | number  | Total images, code and output combined     |

<br>

### Response Behaviour

- Each generated code page produces one screenshot.
- Exactly one output screenshot is generated per successful request.
- Screenshot images are returned as Base64-encoded PNG strings.
- `totalScreenshots` includes both code and output screenshots.
- The output screenshot always has `type: "output"` and `page: 1`.

<br>

## 📄 Pagination and Page Numbering

Source code is split into pages of at most 40 lines. The output screenshot is never paginated and has `page: 1`.

For example, a 95-line program produces four screenshots:

<br>

| Filename          | Type     | Page | Content          |
| ----------------- | -------- | ---- | ---------------- |
| `code-page-1.png` | `code`   | 1    | Lines 1–40       |
| `code-page-2.png` | `code`   | 2    | Lines 41–80      |
| `code-page-3.png` | `code`   | 3    | Lines 81–95      |
| `output.png`      | `output` | 1    | Execution result |

<br>

## 🧩 Decoding the Images

The Screenshot Engine returns generated PNG screenshots as Base64-encoded strings in its JSON response.

The service does not save screenshots to the client's filesystem. Clients are responsible for decoding and handling the returned image data.

<br>

Base64 represents binary PNG data as text so it can travel inside JSON. Decode each `data` string to get the image bytes.

This Node.js example (ES module, with built-in `fetch`) saves the response of a request as files:

```js
import { writeFile } from "node:fs/promises";
import { mkdir } from "node:fs/promises";
import { basename, join } from "node:path";

const apiKey = process.env.API_KEY;

if (!apiKey) {
  throw new Error("API_KEY environment variable is required");
}

const response = await fetch("http://localhost:4000/api/screenshots", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": apiKey,
  },
  body: JSON.stringify({
    language: "python",
    code: 'print("Hello World")',
    stdin: "",
    executionResult: {
      status: "success",
      stdout: "Hello World\n",
      stderr: "",
      exitCode: 0,
      executionTime: 15,
    },
  }),
});

if (!response.ok) {
  throw new Error(`Request failed with HTTP ${response.status}`);
}

const result = await response.json();

if (!result.success) {
  throw new Error("Screenshot generation failed");
}

await mkdir("screenshots", { recursive: true });

for (const { filename, data } of result.screenshots) {
  await writeFile(
    join("screenshots", basename(filename)),
    Buffer.from(data, "base64")
  );
}
```

\<br>

## ⚠️ Error Responses

The API uses standard HTTP status codes to indicate request failures.

| Status | Meaning                                                     |
| :----- | :---------------------------------------------------------- |
| `400`  | Invalid request body, malformed JSON, or validation failure |
| `401`  | Missing or invalid API key                                  |
| `413`  | Request payload too large                                   |
| `429`  | Rate limit exceeded; no tokens available                    |
| `500`  | Screenshot generation or unexpected server error            |

<br> <br>

All error responses follow this JSON structure:

```json
{
    "success": false,
    "message": "Error description"
}
```

<br>

The following examples illustrate possible error responses.

<br>

**400 Bad Request**

```json
{
    "success": false,
    "message": "Unsupported language"
}
```

**401 Unauthorized**

```json
{
    "success": false,
    "message": "Unauthorized"
}
```

**413 Payload Too Large**

```json
{
    "success": false,
    "message": "Request payload too large"
}
```

**429 Too Many Requests**

```json
{
    "success": false,
    "message": "Rate limit exceeded"
}
```

**500 Internal Server Error**

```json
{
    "success": false,
    "message": "Screenshot generation failed"
}
```

<br>

**Note:** Clients should primarily use the HTTP status code to identify the type of failure. The `message` field provides additional information for logging or displaying errors.

<br>

---

