

<div align="center">

# Playwright Screenshot Engine

<br>

**Turn source code and execution results into polished PNG screenshots for assignment documents.**

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=for-the-badge&logo=express&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=for-the-badge)
![Chromium](https://img.shields.io/badge/Chromium-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)

<br>



[Overview](#overview) · [Architecture](#architecture) · [Screenshots](#preview) · [Project Structure](#project-structure) · [Tech Stack](#tech-stack) · [Setup Guide](docs/SETUP.md) · [API Reference](docs/API.md)

</div>

<br>

<a id="overview"></a>
## Overview

Playwright Screenshot Engine is a microservice that renders source code and execution results as formatted HTML, then captures them as PNG images with headless Chromium. It is built to be consumed by the **Auto-Complete** application, which places the screenshots in assignment documents.

> **This service does not execute code.** It only renders what the client sends. Execution is handled separately by the Docker Code Execution Engine, and Auto-Complete coordinates the two.

<br>

## Features

<br>

| | Feature | Details |
|---|---|---|
| 🎨 | **Syntax highlighting** | GitHub Dark styling powered by highlight.js |
| 📄 | **Automatic pagination** | Up to 40 source lines per code screenshot |
| 🖥️ | **Output screenshot** | Stdin, stdout, stderr, status, exit code and execution time |
| 🖼️ | **PNG over JSON** | Images returned as Base64 strings |
| 🔐 | **API-key authentication** | `x-api-key` header, compared with `timingSafeEqual` |
| 🛡️ | **Request validation** | Type checks and payload size limits |
| 🚦 | **Rate limiting** | In-memory token bucket to control request frequency |

<br>

<a id="architecture"></a>
## Architecture

<br>
<br>

```mermaid
flowchart TD
    Client(["Client"]) -->|"POST /api/screenshots"| Auth["Authentication Middleware"]

    subgraph Engine["Playwright Screenshot Engine"]
        Auth --> RateLimiter["Rate Limiter Middleware"]
        RateLimiter --> Controller["Screenshot Controller"]
        Controller --> Service["Screenshot Service"]

        Service --> HTML["HTML Service"]
        HTML -->|"Generated HTML"| Service

        Service --> Browser["Browser Service"]
        Browser --> Chromium["Playwright / Chromium"]
        Chromium --> PNG["PNG Screenshots"]
        PNG --> B64["Base64 Encoding"]
    end

    B64 --> Response(["JSON Response"])
```

<br>
<br>

## Request Flow

Auto-Complete orchestrates the workflow. The screenshot engine and the execution engine never communicate directly.

<br>
<br>

```mermaid
sequenceDiagram
    autonumber
    participant AC as Auto-Complete
    participant DE as Docker Code Execution Engine
    participant SE as Playwright Screenshot Engine

    AC->>DE: Source code, language, stdin
    DE->>DE: Execute program
    DE-->>AC: Execution result
    AC->>SE: Source code, language, stdin, execution result
    SE->>SE: Authenticate request
    SE->>SE: Check rate limit
    SE->>SE: Render HTML and capture screenshots
    SE-->>AC: Base64 PNG images (JSON)
    AC->>AC: Generate DOCX assignment
```

<br>
<br>

<a id="screenshot-generation"></a>
## Screenshot Generation

<br>
<br>

```mermaid
flowchart LR
    Request["Validated request"] --> Split["Split code into 40-line pages"]
    Split --> CodeHTML["Highlighted code HTML"]
    Request --> OutputHTML["Execution output HTML"]
    CodeHTML --> CodePNG["code-page-N.png"]
    OutputHTML --> OutputPNG["output.png"]
```

<br>
<br>
<br>

| Type | Files | Content |
|---|---|---|
| `code` | `code-page-1.png`, `code-page-2.png`, … | Highlighted source code, 40 lines per page at most |
| `output` | `output.png` | Execution details, always a single image |

<br>
<br>

The output screenshot uses color to make results easy to scan:

| Element | Color |
|---|---|
| Input (stdin) | 🔵 Blue |
| Output (stdout) | 🟣 Purple |
| Error (stderr) | 🔴 Red |
| Status: `success` | 🟢 Green |
| Status: `timeout`, `compilation_timeout` | 🟠 Orange |
| Status: `compilation_error`, `runtime_error`, `output_limit_exceeded` | 🔴 Red |

<br>

<a id="preview"></a>
## Preview

The engine generates two types of screenshots, each designed for clear presentation in assignment documents.

<div align="center">

<br>

### Code Screenshot

Syntax-highlighted source code with GitHub Dark styling and automatic pagination.

<img src="docs/assets/code-preview.png" alt="Code Screenshot Preview" width="85%"/>

<br>

### Output Screenshot

A formatted execution summary displaying standard input, standard output, errors, execution status, exit code and execution time.

<img src="docs/assets/output-preview.png" alt="Output Screenshot Preview" width="85%"/>

</div>

<br>
<br>

## Supported Languages

| Language | Request value |
|---|---|
| C++ | `cpp` |
| C | `c` |
| Python | `python` |
| JavaScript | `javascript` |
| Java | `java` |

<br>
<br>

## API Overview

| Method | Endpoint | Auth | Rate limited | Description |
|---|---|---|---|---|
| `GET` | `/health` | Public | No | Check service availability |
| `POST` | `/api/screenshots` | `x-api-key` | Yes | Generate code and output screenshots |

<br>

See the [API Reference](docs/API.md) for schemas, limits and errors.

<br>
<br>

<a id="project-structure"></a>
## 📁 Project Structure

<br>

```text
.
├── LICENSE
├── package-lock.json
├── package.json
├── .env.example
├── src
│   ├── app.ts
│   ├── server.ts
│   ├── config
│   │   └── browser.ts
│   ├── controllers
│   │   └── screenshot.controller.ts
│   ├── middleware
│   │   ├── auth.middleware.ts
│   │   ├── rate-limiter.middleware.ts
│   │   └── error.middleware.ts
│   ├── routes
│   │   └── screenshot.routes.ts
│   ├── services
│   │   ├── rate-limiter.service.ts
│   │   ├── browser.service.ts
│   │   ├── html.service.ts
│   │   └── screenshot.service.ts
│   ├── types
│   │   ├── execution.types.ts
│   │   └── screenshot.types.ts
│   └── utils
│       └── pagination.utils.ts
├── tests
│   ├── auth-middleware.test.ts
│   ├── functional.test.ts
│   ├── language.test.ts
│   ├── rate-limiter.test.ts
│   ├── rate-limiter-middleware.test.ts
│   ├── request-validation.test.ts
│   └── tsconfig.json
├── tsconfig.json
└── tsconfig.test.json
```

<br>

Documentation lives in `docs/` ([setup](docs/SETUP.md), [API](docs/API.md)), with preview images in `docs/assets/`.

<br>

<a id="tech-stack"></a>
## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | Runtime |
| TypeScript | Primary language (strict, ES modules, NodeNext, ES2022) |
| Express 5 | REST API |
| Playwright | Browser automation and screenshot capture |
| Chromium | Headless browser |
| highlight.js | Syntax highlighting |
| dotenv | Environment configuration |
| Vitest | Testing |
| Supertest | API testing |

<br>

## Key Design Decisions

<br>

| Decision | Why |
|---|---|
| 🎭 **Playwright for screenshots** | A real browser engine renders the HTML, giving consistent PNG output |
| 📄 **40-line code pagination** | Keeps code images organized and readable in assignment documents |
| 📦 **Base64 PNG responses** | Auto-Complete receives image data in the JSON response, with no separate image hosting |
| ✂️ **Execution separate from rendering** | Docker Code Execution Engine runs programs, this service only renders, and Auto-Complete coordinates both |
| 🔐 **API-key authentication** | Restricts screenshot generation to clients with a valid API key |
| 🚦 **Token bucket rate limiter** | Limits request frequency and protects the screenshot generation endpoint from excessive requests |

<br>

## Rate Limiting

The screenshot generation endpoint uses an in-memory token bucket rate limiter.

| Setting | Value |
|---|---|
| Initial bucket capacity | 5 tokens |
| Maximum tokens | 5 |
| Refill rate | 1 token per second |
| Cost per request | 1 token |
| Protected endpoint | `POST /api/screenshots` |
| Health endpoint | Not rate limited |

Each authenticated request consumes one token. Tokens refill at one token per second, up to the maximum capacity of five.

When no tokens are available, the server responds with **HTTP 429 Too Many Requests**.

API-key authentication runs before the rate limiter. Requests with missing or invalid API keys are rejected before consuming rate-limit tokens.

The rate limiter maintains separate in-memory buckets based on client IP. Its state is reset when the server restarts and is not shared between multiple server instances.

<br>

## Quick Start

From the project root:

```bash
npm install
npx playwright install chromium
```

Create a `.env` file:

```env
PORT=4000
API_KEY=your_secure_api_key
```

Start the development server and check that it is up:

```bash
npm run dev
```

```bash
curl http://localhost:4000/health
```

<br>

For configuration, production builds and troubleshooting, see the [Setup Guide](docs/SETUP.md).

<br>
<br>

## Testing

Tests use Vitest and Supertest.

<br>

| Test Suite | Coverage |
|---|---|
| Authentication | API-key authentication |
| Functional | Screenshot generation workflow |
| Language | Supported programming languages |
| Validation | Request body and input validation |
| Rate Limiter | Token bucket logic and token refill |
| Rate Limiter Middleware | Middleware behaviour and HTTP 429 responses |

<br>

```bash
npm test                              # All tests
npm run test:functional               # Screenshot generation
npm run test:language                 # Programming languages
npm run test:validation               # Request validation
npm run test:rate-limiter             # Token bucket logic
npm run test:middleware/rate-limiter  # Rate limiter middleware
npm run test:middleware/auth          # Authentication
```

<br>
<br>

## Future Scope

Possible future improvements, **not currently implemented**:

- Refined screenshot layouts and visual customization
- Better handling of large execution outputs
- Additional screenshot presentation options

<br>

## License

See [LICENSE](LICENSE) for the terms that apply to this project.

