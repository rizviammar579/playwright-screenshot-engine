# Test Documentation

## Overview

The Playwright Screenshot Engine uses Vitest and Supertest for automated testing.

The test suite covers controller validation, screenshot generation, supported programming languages, and API-key authentication.

## Test Structure

```text
tests/
├── validation.test.ts
├── functional.test.ts
├── language.test.ts
├── auth.test.ts
└── output/
    ├── functional/
    └── language/
```

Generated screenshots are saved locally under `tests/output/`.

## 1. Controller Validation Tests

**File:** `validation.test.ts`

Tests request validation performed by the screenshot controller.

Coverage:
- Empty and invalid request bodies.
- Missing or unsupported programming languages.
- Missing, invalid, empty, and oversized source code.
- Missing, invalid, and oversized stdin.
- Invalid execution result objects.
- Missing or unsupported execution statuses.
- Invalid stdout and stderr types.
- Invalid exit codes, including acceptance of `null`.
- Invalid execution times.
- Successful request validation and service invocation.

The screenshot service is mocked in these tests.

## 2. Functional Tests

**File:** `functional.test.ts`

Tests actual screenshot generation using Playwright.

Coverage:
- Successful code and output screenshot generation.
- PNG signature and Base64 validation.
- Code pagination for long source files.
- Single-page rendering for shorter source files.
- Empty stdin, stdout, and stderr.
- Long source-code lines.
- All supported execution statuses:
  - success
  - compilation_error
  - runtime_error
  - timeout
  - compilation_timeout
  - output_limit_exceeded
- Multiline stdin.
- HTML-sensitive characters in source code and output.
- Large stdout and stderr.

Generated screenshots are saved under `tests/output/functional/`.

## 3. Language Tests

**File:** `language.test.ts`

Tests screenshot generation and syntax highlighting for all supported programming languages.

Languages covered:
- C++
- C
- Python
- JavaScript
- Java

Each test uses a representative code sample and verifies successful generation of code and output screenshots.

Generated screenshots are saved under `tests/output/language/`.

## 4. API Authentication Tests

**File:** `auth.test.ts`

Tests API-key authentication for the screenshot endpoint.

Coverage:
- Requests without an API key are rejected.
- Requests with an incorrect API key are rejected.
- Requests with an empty API key are rejected.
- Requests with a valid API key are accepted.
- The screenshot service is invoked only for authenticated requests.

The screenshot service is mocked in these tests.

## Running Tests

Run all tests:

```bash
npx vitest run
```

Run individual test suites:

```bash
npm run test:validation
npm run test:functional
npm run test:language
npm run test:auth
```

Run TypeScript type checking for tests:

```bash
npx tsc --noEmit -p tsconfig.test.json
```

## Test Status

All four test suites have passed successfully.

| Test Suite | Status |
|---|---|
| Controller Validation | Passed |
| Functional | Passed |
| Language | Passed |
| API Authentication | Passed |