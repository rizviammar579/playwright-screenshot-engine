

# Setup Guide

<br>

## Prerequisites

- A compatible Node.js installation
- npm
- Git, to clone the repository

<br>

## 1. Clone the Repository

<br>

```bash
git clone https://github.com/rizviammar579/playwright-screenshot-engine
cd playwright-screenshot-engine
```

<br>

## 2. Install Dependencies

<br>

```bash
npm install
```

<br>

## 3. Install Chromium

<br>

Playwright needs its browser binary to capture screenshots:

```bash
npx playwright install chromium
```

<br>

## 4. Configure the Environment

<br>

Create a `.env` file in the project root:

```env
PORT=4000
API_KEY=your_secure_api_key
```

<br>

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `PORT` | No | `4000` | Port the HTTP server listens on |
| `API_KEY` | Yes | None | Secret that protects `POST /api/screenshots`. The server needs it in order to start |

<br>

Clients such as Auto-Complete must send the same value in the `x-api-key` header.

> Never commit `.env` or a real API key. Make sure `.env` is listed in `.gitignore`.

<br>

## 5. Run the Development Server

<br>

```bash
npm run dev
```

<br>

This runs the server with `tsx watch`, which restarts it when source files change.

<br>

Check availability (no API key needed):

```bash
curl -i http://localhost:4000/health
```

<br>

## 6. Build and Run for Production

<br>

```bash
npm run build   # Compile TypeScript
npm start       # Start the compiled server
```

On the production host, install Chromium and provide `API_KEY` (and `PORT` if needed). Rebuild after every source change.

<br>

## 7. Port Configuration

<br>

To use another port, change `PORT` in `.env` and restart the server:

```env
PORT=5000
```

Update the client's service URL to match.

<br>

## 8. Run Tests

<br>

Install Chromium first, since screenshot generation depends on it.

| Command | Purpose |
|---|---|
| `npm test` | Run all Vitest tests |
| `npm run test:functional` | Run functional tests |
| `npm run test:language` | Run language tests |
| `npm run test:validation` | Run request validation tests |
| `npm run test:rate-limiter` | Run token bucket logic tests |
| `npm run test:middleware/rate-limiter` | Run rate limiter middleware tests |
| `npm run test:middleware/auth` | Run authentication tests |

<br>

## Rate Limiting

<br>

The `POST /api/screenshots` endpoint uses an in-memory token bucket rate limiter.

| Setting | Value |
|---|---|
| Initial bucket capacity | 5 tokens |
| Maximum tokens | 5 |
| Refill rate | 1 token per second |
| Cost per request | 1 token |

Each authenticated request consumes one token. Tokens refill at one token per second, up to the maximum capacity of five.

When no tokens are available, the server responds with `429 Too Many Requests`.

The API-key authentication middleware runs before the rate limiter, so requests with missing or invalid API keys do not consume rate-limit tokens.

**Important implementation details:**

- Rate limits are tracked separately for each client IP.
- Rate-limit state is stored in memory and resets when the server restarts.
- Rate-limit state is not shared across multiple server instances.
- `GET /health` is not rate limited.

<br>

## Troubleshooting

<br>

### Chromium executable is missing

An error saying the browser executable does not exist means it has not been installed for the current Playwright version. Run this again, especially after upgrading Playwright:

```bash
npx playwright install chromium
```

<br>

### Chromium fails to launch on Linux

Missing system libraries are a common cause. This installs Chromium with its dependencies and may require administrator rights:

```bash
npx playwright install --with-deps chromium
```

<br>

### The server does not start

Check that `.env` is in the project root, that `API_KEY` is set and not empty, and that you run commands from the project root.

<br>

### Port already in use

An `EADDRINUSE` error means another process holds the port. Stop that process or change `PORT`.

```bash
lsof -i :4000                  # macOS / Linux
netstat -ano | findstr :4000   # Windows
```

<br>

### `401` responses

The `x-api-key` header must be present and exactly match `API_KEY`. Restart the server after editing `.env`.

<br>

### `429` responses

The rate limiter has no available tokens. Wait for tokens to refill before sending more requests. Tokens refill at one token per second, up to a maximum of five.

<br>

### `npm start` fails after cloning

Run `npm run build` first. The production command runs compiled output.

<br>

### Screenshots show missing characters

On minimal Linux images, fonts for some scripts or emoji may be absent. Install the fonts your content needs.

<br>

## Important Configuration Details

<br>

| Setting | Value |
|---|---|
| Express JSON body limit | 250 KB |
| Maximum `code` size | 100 KB |
| Maximum `stdin` size | 100 KB |
| Code lines per screenshot | 40 |
| Rate limiter capacity | 5 tokens |
| Rate limiter refill rate | 1 token/second |
| Public endpoint | `GET /health` |
| Protected endpoint | `POST /api/screenshots` |

<br>

These limits are not environment variables.

Refer to [API Reference](API.md)

---

