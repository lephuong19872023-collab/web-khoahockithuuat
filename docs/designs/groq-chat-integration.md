# Portable Groq AI Chat Integration (`/api/chat` for Vercel & Netlify)

*   **Author:** Admin
*   **Status:** Proposed
*   **Date:** 2026-12-15

--------------------------------------------------------------------------------

## Overview

This document specifies the server-side integration of Groq's LLM inference API into the existing AI chat widget (`#aiChatWidget` in `index.html` and `chatbot-api.js`) inside `C:\Users\Admin\.gemini\antigravity\scratch\phuong-ai-redesign\`. The chat assistant supports Vietnamese middle and high school students asking questions about healthy school-age relationships, emotional boundaries, and respectful communication.

To keep the Groq API key (`GROQ_API_KEY`) completely hidden from browser source code while allowing the project to migrate smoothly between hosting providers, the backend is designed as a portable **Serverless Function endpoint (`/api/chat`)** supporting both **Vercel** and **Netlify** from one shared handler logic, with configurable CORS and fallback endpoint override in `chatbot-api.js` so the frontend can even call a hosted `/api/chat` URL if the static HTML files move to another host later.

## The Problem

The current `chatbot-api.js` implementation in `C:\Users\Admin\.gemini\antigravity\scratch\phuong-ai-redesign\chatbot-api.js` is non-functional and insecure for public deployment:

1. **Broken syntax and wrong endpoint value:** Line 9 places a raw Groq API key string into `API_ENDPOINT` (which `fetch()` treats as a URL and fails immediately), and line 20 contains a syntax typo (`yload.re ... paply`) that throws a `SyntaxError` on script load and prevents `window.ChatbotApi` from registering.
2. **Exposed secret in public client files:** Storing a Groq API key inside browser-delivered JavaScript exposes the credential to anyone opening DevTools or viewing page source, enabling quota abuse and triggering automated key revocation by Groq or GitHub secret scanning. The previously exposed key must be revoked and replaced with a new key stored strictly in server environment variables (`GROQ_API_KEY`).
3. **Host portability constraint:** Hard-coding a host-specific path or proprietary server framework breaks chat functionality whenever the site is redeployed from Vercel to Netlify (or when static files are mirrored to another static host).
4. **Student safety and misuse controls:** Calling an unrestricted raw LLM completion endpoint without a server-enforced Vietnamese safety system prompt, message-length cap, history truncation, and basic abuse protection exposes minor users to off-topic or unsafe responses and exposes the Groq free tier to rapid quota exhaustion.

**Proposed Solution:** Repair `chatbot-api.js` to speak cleanly to `/api/chat` (with an optional override URL for cross-host usage), remove any hardcoded secret from frontend files, and add a thin, zero-dependency shared Groq chat handler wired to both Vercel (`api/chat.js`) and Netlify (`netlify/functions/chat.js` + `netlify.toml` rewrite `/api/chat -> /.netlify/functions/chat`). The server reads `GROQ_API_KEY` from environment variables, validates inputs, injects a Vietnamese age-appropriate safety system prompt (referencing Vietnam National Child Protection Hotline 111 for distress/safety cases), calls Groq's OpenAI-compatible Chat Completions endpoint, and returns `{ "reply": "..." }` matching the existing UI contract in `index.html`.

## Goals

*   **Zero Secret Exposure in Client Code:** Remove the raw Groq key from `chatbot-api.js` and read `GROQ_API_KEY` strictly from server-side environment variables on Vercel or Netlify.
*   **Drop-In Compatibility With Existing Chat UI:** Preserve `window.ChatbotApi.isConfigured()` and `window.ChatbotApi.ask(message, history)` returning a string reply from `{ "reply": "..." }` so `index.html:3701–3786` requires minimal or zero breaking changes.
*   **Host Portability Across Vercel, Netlify, and External Static Mirrors:** Support relative `/api/chat` automatically when deployed on Vercel or Netlify, plus optional external `API_ENDPOINT` configuration and CORS headers so static copies hosted elsewhere (or opened locally over `file://` with internet) can still connect to one deployed serverless endpoint.
*   **Age-Appropriate Safety & Quota Protection:** Enforce server-side message/history bounds (max 1,200 chars per user message, max 12 recent turns), request timeout handling, and a fixed Vietnamese educational system prompt tailored for school-age emotional safety.
*   **Actionable Failure States:** Surface clear Vietnamese error messages in `#aiChatStatus` and `#aiChatMessages` when offline (`file://` without remote endpoint), rate-limited (`429`), misconfigured (`500` missing `GROQ_API_KEY`), or unreachable.

## Non-Goals

*   Persisting chat transcripts to a database or user accounts (conversations remain ephemeral in browser memory, matching the existing `conversation = []` array in `index.html`).
*   Streaming Server-Sent Events (SSE) token-by-token responses in v1 (standard JSON `{ "reply": "..." }` fits the existing chat UI contract cleanly).
*   Modifying `C:\Users\Admin\Downloads\web thật\index.html` or introducing a heavy frontend build step (Vite/Next.js) for the static site.
*   Providing clinical mental health diagnosis or emergency counseling (assistant acts strictly as an educational companion and directs urgent safety issues to trusted adults and Hotline 111).

## Open Questions

None remaining for the Technical Plan. Previously open items resolved:
*   **Default Groq Model (Author Decision):** `llama-3.3-70b-versatile` as default, overridable via server environment variable `GROQ_MODEL`.
*   **Cross-Host & `file://` CORS Policy (Author Decision):** Open CORS (`Access-Control-Allow-Origin: *`) by default so migrating static HTML files to any host or testing locally over `file://` (with internet and `REMOTE_ENDPOINT` configured) works without extra configuration, with optional origin restriction via `ALLOWED_ORIGINS` environment variable.

## Critical User Journeys (CUJs)

### CUJ 1: Student Chats on Vercel or Netlify Deployment

*   **Given**: The project is deployed to Vercel (or Netlify) with a newly rotated `GROQ_API_KEY` set in the platform's Environment Variables, and no API key exists anywhere in `chatbot-api.js`.
*   **When**: A student opens `#aiChatWidget`, types a Vietnamese question about school-age relationships (e.g., *"Làm sao để nói không khi bạn ấy muốn kiểm tra điện thoại của mình?"*), and presses Enter.
*   **Then**: `chatbot-api.js` sends `POST /api/chat` with `{ message, history }`, the serverless function injects the Vietnamese educational system prompt and calls Groq securely on the server, and the assistant renders a clear, supportive Vietnamese reply inside `#aiChatMessages` within a few seconds while `#aiChatStatus` updates to `"Đã nhận câu trả lời"`.

### CUJ 2: Migrating the Website to Another Host

*   **Given**: The owner moves the project folder from Vercel to Netlify (or mirrors the static files to GitHub Pages / another host).
*   **When**: On Netlify, the owner sets `GROQ_API_KEY` in Netlify Environment Variables (no code changes needed); OR on a pure static host, the owner sets `REMOTE_ENDPOINT` in `chatbot-api.js` to their existing deployed `https://<site>.vercel.app/api/chat` URL.
*   **Then**: The chat widget detects a configured endpoint, sends requests cleanly with valid CORS headers, and continues answering without exposing `GROQ_API_KEY` or breaking the frontend UI.

### CUJ 3: Graceful Handling of Offline, Missing Key, or Rate-Limit Failures

*   **Given**: A user opens `index.html` locally over `file://` without a configured `REMOTE_ENDPOINT`, OR the server is missing `GROQ_API_KEY`, OR Groq returns HTTP `429` (rate limit) / timeout.
*   **When**: The user submits a chat message.
*   **Then**: No uncaught JS exception crashes the page; `window.ChatbotApi` remains valid; `#aiChatMessages` displays a clear, non-technical Vietnamese explanation (offline/unconfigured notice or retry guidance) and re-enables the input box cleanly.

## Technical Plan (Architecture)

### 1. Portable Dual-Host Architecture & Request Flow

To keep frontend UI code identical across hosting providers while running zero npm dependencies (using Node 18+ built-in `fetch`), all Groq validation, safety prompting, CORS policy, and API translation live in a single shared CommonJS module (`lib/groq-chat.js`). Thin platform adapters expose that logic at the unified path `/api/chat` on both Vercel and Netlify.

```text
+-------------------------------------------------------------------------+
|  Browser (#aiChatWidget in index.html + chatbot-api.js)                 |
|                                                                         |
|  Endpoint resolution order:                                             |
|   1. Non-empty REMOTE_ENDPOINT (for GitHub Pages / shared host / file://)|
|   2. Same-origin "/api/chat" (when served over http:// or https://)     |
|   3. Unconfigured (over file:// with empty REMOTE_ENDPOINT)             |
+------------------------------------+------------------------------------+
                                     | POST { message, history }
                                     v
       +-----------------------------+-----------------------------+
       | Host is Vercel                               Host is Netlify
       v                                                           v
+-----------------------+                        +----------------------------+
| api/chat.js           |                        | netlify.toml rewrite:      |
| (Vercel Serverless)   |                        | /api/chat ->               |
+-----------+-----------+                        |  /.netlify/functions/chat  |
            |                                    | netlify/functions/chat.js  |
            +-----------------+------------------+-------------+--------------+
                              |                                |
                              v                                v
                     +------------------------------------------+
                     | Shared Handler: lib/groq-chat.js         |
                     | 1. Handle OPTIONS CORS preflight         |
                     | 2. Resolve origin (ALLOWED_ORIGINS || *) |
                     | 3. Validate message (<=1200 chars) &     |
                     |    sanitize history (<=12 recent turns)  |
                     | 4. Inject Vietnamese school-safety prompt|
                     | 5. Read process.env.GROQ_API_KEY &       |
                     |    process.env.GROQ_MODEL                |
                     | 6. POST w/ 8.5s AbortController timeout  |
                     +--------------------+---------------------+
                                          |
                                          v
                     https://api.groq.com/openai/v1/chat/completions
                     Authorization: Bearer <GROQ_API_KEY>
                     Model: llama-3.3-70b-versatile (default)
```

### 2. Frontend Contract & Endpoint Resolution (`chatbot-api.js` & `index.html`)

*   **`chatbot-api.js` Public API (Compatible With `index.html:3757–3769`):**
    *   `REMOTE_ENDPOINT`: Optional string (defaults to `""`). When populated with a deployed `https://<app>.vercel.app/api/chat` (or Netlify URL), any mirrored static copy on GitHub Pages, shared hosting, or local `file://` (with internet) routes requests to that remote backend.
    *   `resolveEndpoint()`: Returns `REMOTE_ENDPOINT.trim()` if non-empty; otherwise returns `"/api/chat"` when `window.location.protocol` is `"http:"` or `"https:"`; otherwise returns `""` (local `file://` without `REMOTE_ENDPOINT`).
    *   `ChatbotApi.isConfigured()`: Returns `Boolean(resolveEndpoint())`.
    *   `ChatbotApi.ask(message, history)`: Sends `POST` JSON `{ message, history }` with a `12s` browser `AbortController` timeout, parses JSON response, and returns `payload.reply.trim()`. If the server returns an HTTP error with a JSON `{ error: "..." }` message, throws an `Error` carrying that server message (while non-JSON `502/504` responses map to clear Vietnamese network status errors).
*   **Minor `index.html` Status Enhancement (`#aiChatStatus` at line `1571` & error catch at `3774–3778`):**
    *   Update initial status text dynamically on boot using `window.ChatbotApi && window.ChatbotApi.isConfigured()`: show `"Trợ lý AI sẵn sàng lắng nghe"` when configured, vs. `"Chưa kết nối máy chủ AI · xem hướng dẫn khi nhắn"` when running locally over `file://` without `REMOTE_ENDPOINT`.
    *   When `ask()` rejects because `error.message` contains a specific Vietnamese status (such as `429` rate limit or missing `GROQ_API_KEY`), show that concise hint cleanly in `#aiChatMessages` instead of printing generic endpoint instructions to student visitors.

### 3. Shared Backend API Schema & Validation (`lib/groq-chat.js`)

*   **Supported Methods:** `OPTIONS` (returns `204` with CORS headers) and `POST` (rejects all other methods with `405`).
*   **CORS Policy:**
    *   Read `ALLOWED_ORIGINS` from environment variables (comma-separated list).
    *   If `ALLOWED_ORIGINS` is unset or empty, emit `Access-Control-Allow-Origin: *` (per author's cross-host & `file://` portability choice).
    *   If `ALLOWED_ORIGINS` is set, validate the incoming `Origin` header against the normalized allowlist and return `403 Forbidden` on disallowed origins.
    *   Always allow `POST, OPTIONS` methods and `Content-Type, Accept` headers.
*   **Request Validation & Sanitization:**
    *   Accept JSON body `{ message: string, history?: Array<{ role: "user"|"assistant", content: string }> }`.
    *   Trim `message`; reject empty or non-string inputs with `400`. Truncate or reject messages exceeding `1,200` characters (`400`) to match `#aiChatInput` `maxlength="1200"`.
    *   Filter `history` strictly to valid `"user"` and `"assistant"` roles with string `content`, slice to the last `12` entries, and cap each historical turn to `1,200` characters (preventing system-prompt injection or oversized payloads).
*   **Server-Enforced System Prompt & Inference Parameters:**
    *   Prepend an immutable `system` message instructing the model to act as the `"Phượng ơi"` companion in warm, age-appropriate Vietnamese: support middle/high school students on emotional awareness, respectful boundaries, and healthy friendships/relationships; refuse harmful, explicit, or non-educational manipulation; and explicitly advise seeking trusted adults and calling Vietnam's free National Child Protection Hotline `111` when the user describes coercion, abuse, violence, or severe distress.
    *   Configure inference parameters: `model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile"`, `temperature: 0.6`, `max_tokens: 600`.
    *   Enforce an `8,500ms` timeout on the upstream Groq `fetch()` call so the function cleanly returns a Vietnamese `504` JSON response before Vercel Hobby or Netlify Starter platform limits (`10s`) terminate the process with an unformatted `502`.
*   **Response & Error Contract:**
    *   Success (`200`): `{ "reply": "<trimmed assistant response>" }`.
    *   Error (`400`, `403`, `405`, `429`, `500`, `502`, `504`): `{ "error": "<actionable non-secret Vietnamese message>" }`. Never echo `GROQ_API_KEY` or raw upstream authorization headers in logs or HTTP responses.

### 4. Hosting Adapters & Deployment Configuration

*   **Vercel (`api/chat.js`):** Standard Node Serverless Function (`module.exports = async (req, res) => ...`) delegating directly to `lib/groq-chat.js`. Uses Vercel's default static root serving for `index.html`, `css/`, `vendor/`, and `images/`.
*   **Netlify (`netlify/functions/chat.js` + `netlify.toml`):** Standard Netlify Function `exports.handler = async (event) => ...` delegating to the same `lib/groq-chat.js`, paired with `netlify.toml` setting `publish = "."`, `functions = "netlify/functions"`, and a `status = 200` rewrite rule mapping `/api/chat` -> `/.netlify/functions/chat` plus `[functions."chat"]` bundling `included_files = ["lib/groq-chat.js"]`.
*   **Root `.gitignore` & `.env.example`:** Ensure local secret files (`.env`, `.env.local`, `.vercel`, `.netlify`) are ignored before git/host uploads, while `.env.example` documents `GROQ_API_KEY`, optional `GROQ_MODEL`, and optional `ALLOWED_ORIGINS`.

## Alternatives Considered

### Alternative A: Standalone Cloudflare Worker Proxy

*   **Pros**: Completely decouples the Groq backend from wherever the static frontend files are hosted (`*.workers.dev`), scales cleanly on Cloudflare's free edge tier, and hides `GROQ_API_KEY` even if the frontend moves among static hosts or `file://`.
*   **Cons**: Requires creating and maintaining a separate Cloudflare account and Wrangler Worker deployment outside the website folder rather than deploying the site folder directly to one host.
*   **Reason for Rejection**: Rejected by author: selected same-repo Serverless Functions (`/api/chat` on Vercel and Netlify) so hosting and backend deploy from one project directory, while keeping an optional `REMOTE_ENDPOINT` override in `chatbot-api.js` for portability.

### Alternative B: Direct Browser Calls to Groq API (Hardcoded Key or User-Entered Key)

*   **Pros**: Runs purely on static hosts (GitHub Pages, shared PHP/HTML hosting) and `file://` without serverless functions or environment variables.
*   **Cons**: Embedding the Groq key in `chatbot-api.js` leaks the credential publicly to every visitor (risking immediate key revocation and quota exhaustion), whereas asking high-school students or competition judges to supply their own Groq API key breaks usability on a public educational site.
*   **Reason for Rejection**: Rejected on security and usability grounds: a public student-facing assistant cannot ship secrets in client JavaScript or ask end users to register API keys.

### Alternative C: Strict `ALLOWED_ORIGINS` Lock-Down by Default

*   **Pros**: Prevents arbitrary external websites or scripts from calling the deployed `/api/chat` URL and consuming Groq free-tier rate limits.
*   **Cons**: Requires updating server environment variables whenever migrating the frontend to a preview domain or secondary static host, and blocks `Origin: null` requests when testing `index.html` locally over `file://`.
*   **Reason for Rejection**: Rejected by author: prioritized frictionless host portability (`Access-Control-Allow-Origin: *` by default), keeping `ALLOWED_ORIGINS` supported as an optional environment variable if abuse protection becomes necessary.

### Alternative D: Defaulting to `llama-3.1-8b-instant`

*   **Pros**: Lower latency and higher daily/per-minute free-tier allowance on Groq under concurrent classroom testing.
*   **Cons**: Shorter, more formulaic Vietnamese responses when students ask nuanced emotional or boundary-related questions compared to 70B models.
*   **Reason for Rejection**: Rejected by author: prioritized Vietnamese emotional and educational nuance via `llama-3.3-70b-versatile`, while exposing `GROQ_MODEL` as an environment variable to switch models instantly if rate limits (`429`) occur.

### Alternative E: Dedicated Long-Running Node/Express Server (VPS / Render)

*   **Pros**: Supports custom process-level in-memory rate limiting, WebSocket streaming, and unified static + API serving without platform-specific adapter files.
*   **Cons**: Free tiers on long-running containers sleep after inactivity (30–50s cold starts) or require paid hosting and server maintenance compared to static+serverless Vercel/Netlify deployments.
*   **Reason for Rejection**: Rejected due to maintenance and cold-start overhead relative to stateless `/api/chat` adapters.

--------------------------------------------------------------------------------

## Non-Functional Requirements

*   **Credential Security:** Zero API keys stored in `chatbot-api.js`, `index.html`, or `.env.example`. The previously shared Groq key must be revoked on the Groq Console and rotated into a server-only environment variable (`GROQ_API_KEY`) on Vercel/Netlify before public launch.
*   **Latency & Platform Timeout Safety:** Keep upstream Groq inference timeout at `8.5s` so the serverless adapter responds cleanly inside the `10s` default execution limit of Vercel Hobby and Netlify Starter plans without triggering raw gateway timeouts.
*   **Abuse & Quota Controls:** Enforce strict message (`1,200` chars), history (`12` turns), and completion (`max_tokens: 600`) caps on the server, plus optional `ALLOWED_ORIGINS` restriction if third-party traffic threatens free-tier rate limits (`429`).
*   **Zero Runtime Dependencies:** Implement shared backend and adapters strictly with Node 18+ built-in APIs (`fetch`, `AbortController`) so neither Vercel nor Netlify requires `npm install` or `node_modules` bloat when uploading the static project folder.

--------------------------------------------------------------------------------

## Detailed Implementation Plan

### Target Files to Create/Modify

#### 1. `C:\Users\Admin\.gemini\antigravity\scratch\phuong-ai-redesign\lib\groq-chat.js` (Create)

*   **Type / Scope**: Shared Zero-Dependency Node 18+ CommonJS Chat Request Processor.
*   **Rationale & Changes**:
    *   Centralizes request parsing, CORS enforcement, payload sanitization, safety prompting, and Groq API error translation in one module reused by both Vercel and Netlify adapters.
    *   **Public Function Contract (`processChatRequest({ method, headers, body, env }) -> Promise<{ status, headers, body }>`):**
        *   Resolve CORS headers via `ALLOWED_ORIGINS`: if unset/empty, set `Access-Control-Allow-Origin: *`; if set, match incoming `Origin` case-insensitively against the comma-separated allowlist and reject mismatches with `403` JSON `{ error: "..." }`. Always allow `POST, OPTIONS` and `Content-Type, Accept`.
        *   Return `204` immediately on `OPTIONS` preflight, and `405` on methods other than `POST`.
        *   Read `GROQ_API_KEY` from `env`; if missing/empty, return `500` `{ error: "Máy chủ chưa cấu hình biến môi trường GROQ_API_KEY." }`.
        *   Parse JSON body safely (if stringified, `JSON.parse`; reject invalid JSON with `400`). Validate `message` as a trimmed non-empty string `<= 1,200` characters (`400` otherwise).
        *   Sanitize `history`: accept array only, retain entries where `role` is `"user"` or `"assistant"` and `content` is a trimmed non-empty string (`<= 1,200` chars), and take the last `12` items.
        *   Construct `messages` array: fixed Vietnamese educational `system` prompt (tone: warm, respectful peer mentor for secondary/high-school students; topics: healthy school-age relationships, emotional boundaries, consent, balancing study; refusal of unsafe/explicit/manipulation requests; explicit referral to trusted adults and Vietnam Child Protection Hotline `111` for abuse/coercion/crisis), followed by sanitized `history` and `{ role: "user", content: message }`.
        *   Call `https://api.groq.com/openai/v1/chat/completions` via built-in `fetch` with `Authorization: Bearer <GROQ_API_KEY>`, `model: env.GROQ_MODEL || "llama-3.3-70b-versatile"`, `temperature: 0.6`, `max_tokens: 600`, and an `8,500ms` `AbortController` timeout.
        *   Map Groq responses cleanly: `200` returns `{ reply: choices[0].message.content.trim() }`; empty completion returns `502`; upstream `429` returns `429` with Vietnamese rate-limit wait guidance; `AbortError` returns `504`; never log or reflect `GROQ_API_KEY`.

#### 2. `C:\Users\Admin\.gemini\antigravity\scratch\phuong-ai-redesign\api\chat.js` (Create)

*   **Type / Scope**: Vercel Node Serverless Function Adapter (`POST /api/chat` and `OPTIONS /api/chat`).
*   **Rationale & Changes**:
    *   Exposes `../lib/groq-chat.js` on Vercel without extra framework dependencies.
    *   Reads `req.method`, `req.headers`, and `req.body` (falling back to reading raw UTF-8 request stream chunks up to `64KB` if `req.body` is undefined), passes `process.env` to `processChatRequest`, writes response status + headers, and sends JSON (or empty body on `204`).

#### 3. `C:\Users\Admin\.gemini\antigravity\scratch\phuong-ai-redesign\netlify\functions\chat.js` (Create)

*   **Type / Scope**: Netlify Serverless Function Adapter (`exports.handler`).
*   **Rationale & Changes**:
    *   Exposes `../../lib/groq-chat.js` on Netlify using the standard `exports.handler(event)` interface.
    *   Reads `event.httpMethod`, `event.headers`, decodes `event.body` when `event.isBase64Encoded` is true, invokes `processChatRequest(..., env: process.env)`, and returns `{ statusCode, headers, body: status === 204 ? "" : JSON.stringify(body) }`.

#### 4. `C:\Users\Admin\.gemini\antigravity\scratch\phuong-ai-redesign\netlify.toml` (Create)

*   **Type / Scope**: Netlify Static Publish & `/api/chat` Rewrite Configuration.
*   **Rationale & Changes**:
    *   Configures `[build]` (`publish = "."`, `functions = "netlify/functions"`), `[functions]` (`node_bundler = "esbuild"`, `included_files = ["lib/groq-chat.js"]`), and `[[redirects]]` mapping `/api/chat` -> `/.netlify/functions/chat` with `status = 200` and `force = true` so client calls to `/api/chat` resolve identically on both Vercel and Netlify.

#### 5. `C:\Users\Admin\.gemini\antigravity\scratch\phuong-ai-redesign\chatbot-api.js` (Modify)

*   **Type / Scope**: Frontend Browser Chat API Client.
*   **Rationale & Changes**:
    *   Removes the exposed Groq API key from line 9 and fixes the broken syntax typo on line 20 (`yload.re ... paply`).
    *   Defines `REMOTE_ENDPOINT = ""` (documented comment explaining how to set `https://<deployed-host>/api/chat` when mirroring static files to GitHub Pages, shared hosting, or running locally via `file://` with internet).
    *   Implements `resolveEndpoint()`: uses `REMOTE_ENDPOINT.trim()` when non-empty; otherwise returns `"/api/chat"` when `window.location.protocol` is `"http:"` or `"https:"`; otherwise returns `""` on `file://`.
    *   Preserves `window.ChatbotApi = { isConfigured, ask }`. In `ask(message, history)`, applies a `12,000ms` browser `AbortController` timeout, checks `response.ok`, extracts `payload.reply` on success, or throws `new Error(payload.error || ...)` on server errors (`429`, `500`, `504`, etc.).

#### 6. `C:\Users\Admin\.gemini\antigravity\scratch\phuong-ai-redesign\index.html` (Modify)

*   **Type / Scope**: Inline Chat Widget Status Initialization & Error Messaging (`#aiChatStatus` near line `1571`, inline IIFE near lines `3702–3786`).
*   **Rationale & Changes**:
    *   Updates `#aiChatStatus` on startup based on `window.ChatbotApi && window.ChatbotApi.isConfigured()` (`"Trợ lý AI sẵn sàng lắng nghe"` when ready, vs. `"Chưa kết nối máy chủ · xem hướng dẫn khi nhắn"` when running via `file://` without `REMOTE_ENDPOINT`).
    *   Updates the `catch (error)` block (`lines 3774–3778`) to display actionable `error.message` text when returned from `ChatbotApi.ask()` (such as timeout, rate-limit `429`, or missing server `GROQ_API_KEY`) while keeping the fallback hint if the network fails completely.
    *   Keep `C:\Users\Admin\Downloads\web thật\index.html` untouched.

#### 7. `C:\Users\Admin\.gemini\antigravity\scratch\phuong-ai-redesign\.env.example` & `.gitignore` (Create)

*   **Type / Scope**: Local Secret Hygiene & Environment Documentation.
*   **Rationale & Changes**:
    *   `.env.example` documents `GROQ_API_KEY=your_new_groq_key_here`, optional `GROQ_MODEL=llama-3.3-70b-versatile`, and optional `ALLOWED_ORIGINS=` (empty = allow all `*`).
    *   `.gitignore` ignores `.env`, `.env.*` (with exception `!.env.example`), `.vercel`, `.netlify`, and `node_modules` so secrets are never accidentally committed or uploaded.

### Verification Plan

*   **Static & Security Hygiene Verification:**
    *   Run `node --check` on `./chatbot-api.js`, `./lib/groq-chat.js`, `./api/chat.js`, `./netlify/functions/chat.js`, plus `vm.Script` validation on inline `<script>` blocks in `./index.html`.
    *   Grep the entire `phuong-ai-redesign` tree for `gsk_` to confirm **zero** Groq API key literals remain in any tracked or client-facing file.
*   **Unit & Contract Simulation (Node Test Harness Against Mocked `fetch` & Both Adapters):**
    *   Run a local Node verification script importing `lib/groq-chat.js`, `api/chat.js`, and `netlify/functions/chat.js`:
        1. `OPTIONS` preflight returns `204` with `Access-Control-Allow-Origin: *` when `ALLOWED_ORIGINS` is unset, and rejects mismatched origin with `403` when `ALLOWED_ORIGINS` is populated.
        2. Missing `GROQ_API_KEY` returns `500` `{ error }` cleanly without throwing or leaking env internals.
        3. Invalid HTTP method (`GET`) returns `405`; empty/oversized (`>1200` chars) `message` returns `400`.
        4. Valid `POST` strips spoofed `role: "system"` turns from `history`, caps `history` to `12` entries, prepends the Vietnamese safety `system` prompt, calls mocked Groq with `llama-3.3-70b-versatile`, and returns `200` `{ reply }` cleanly through both the Vercel `req/res` adapter and Netlify `event` adapter.
        5. Simulated upstream `429` and `AbortError` (`8.5s` timeout) return Vietnamese JSON `{ error }` with `429` and `504` respectively.
*   **Frontend & Offline `file://` Regression Check:**
    *   Verify in headless Edge (or DOM evaluation) against `file:///.../index.html` that `window.ChatbotApi` loads with zero JS console errors, `isConfigured()` reflects `protocol === "file:"` accurately (`false` unless `REMOTE_ENDPOINT` is set), and opening `#aiChatWidget` submits cleanly to the offline/unconfigured fallback message.
*   **Live Host Post-Deploy Smoke Check (Manual User Step After Key Rotation):**
    *   Revoke the previously shared Groq key in Groq Console, generate a fresh key, add `GROQ_API_KEY` in Vercel or Netlify project Environment Variables, deploy the folder, open `#aiChatWidget`, and verify a real Vietnamese response returns `HTTP 200 { reply }`.

--------------------------------------------------------------------------------

<!-- Provenance: Indicates initial structural drafting via EGM. -->

*Drafted with EGM*
