# Clinic Phone Assistant (Vite + React + TypeScript + Express)

A minimal full-stack demo that takes a simulated clinic phone call transcript (plain text) and returns **schema-valid JSON**:

- Intent classification (`snake_case`, not a closed set)
- Basic caller details (`name`, `dob`, `phone`)
- One-sentence `summary`
- `urgency` (`low|medium|high`) with a small keyword-based safety override

<img width="1131" height="707" alt="image" src="https://github.com/user-attachments/assets/b43daed7-1287-4a81-a219-d79dc7adcc99" />

## Development process video

> Click the image to watch how it was developed!
> [![Development process video (YouTube)](https://img.youtube.com/vi/4zesbNO80Pw/maxresdefault.jpg)](https://www.youtube.com/watch?v=4zesbNO80Pw)

## Key files (start here)

These are the most important files to understand the project quickly:

- Web app entry point (mounts React): [ScribeMDAssignment/apps/web/src/main.tsx](https://github.com/NattyZepko/ScribeMDAssignment/blob/main/apps/web/src/main.tsx)
- Web UI + request flow: [ScribeMDAssignment/apps/web/src/App.tsx](https://github.com/NattyZepko/ScribeMDAssignment/blob/main/apps/web/src/App.tsx)
- Web → API call wrapper: [ScribeMDAssignment/apps/web/src/lib/api.ts](https://github.com/NattyZepko/ScribeMDAssignment/blob/main/apps/web/src/lib/api.ts)
- API server entry point: [ScribeMDAssignment/apps/api/src/server.ts](https://github.com/NattyZepko/ScribeMDAssignment/blob/main/apps/api/src/server.ts)
- Parse endpoint + input validation + urgency override: [ScribeMDAssignment/apps/api/src/routes/parse.ts](https://github.com/NattyZepko/ScribeMDAssignment/blob/main/apps/api/src/routes/parse.ts)
- LLM provider routing (Gemini primary, OpenAI fallback) + JSON repair: [ScribeMDAssignment/apps/api/src/services/llm/llmClient.ts](https://github.com/NattyZepko/ScribeMDAssignment/blob/main/apps/api/src/services/llm/llmClient.ts)
- Output schema (Zod): [ScribeMDAssignment/apps/api/src/services/llm/schema.ts](https://github.com/NattyZepko/ScribeMDAssignment/blob/main/apps/api/src/services/llm/schema.ts)
- Emergency keyword detection + normalization helpers: [ScribeMDAssignment/apps/api/src/utils/normalize.ts](https://github.com/NattyZepko/ScribeMDAssignment/blob/main/apps/api/src/utils/normalize.ts)

## Tech stack

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/en)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=0B1F2A)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)](https://expressjs.com)
[![Zod](https://img.shields.io/badge/Zod-3-3E67B1)](https://zod.dev)
[![Vitest](https://img.shields.io/badge/Vitest-2-6E9F18?logo=vitest&logoColor=white)](https://vitest.dev)

## Features

- Paste transcript → click **Parse** → see structured JSON result
- Backend validates input (trim, empty check, max length ~8k chars)
- Backend validates output with Zod and performs **up to 2 JSON repair passes** if the model output is malformed
- LLM provider routing:
  - Primary: **Gemini**
  - Fallback: **OpenAI** (only used if Gemini fails)
- Safety net: if transcript contains obvious emergency keywords, forces:
  - `intent = urgent_medical_issue`
  - `urgency = high`

## Overall system design

This repo is a simple npm workspaces monorepo:

- `apps/web`: React SPA (Vite) that POSTs transcripts to the API
- `apps/api`: Express server that calls an LLM and returns schema-valid JSON

### Data flow

1. User pastes a transcript into the web UI.
2. Web calls `POST /api/parse` with `{ transcript }`.
3. API validates input (required, size limit).
4. API calls Gemini (or OpenAI if Gemini fails) and requests **JSON only**.
5. API parses JSON, validates with Zod, and attempts repair passes if needed.
6. API applies a keyword-based emergency override (intent/urgency) if necessary.
7. Web renders the JSON (or an error).

## API

- `GET /api/health` → `{ "status": "ok" }`
- `POST /api/parse` body: `{ "transcript": "..." }`

Response shape:

```json
{
	"intent": "...",
	"name": "...",
	"dob": "YYYY-MM-DD",
	"phone": "...",
	"summary": "...",
	"urgency": "low|medium|high"
}
```

## Configuration (.env)

### API env (required)

Create `apps/api/.env` based on [ScribeMDAssignment/apps/api/.env.example](https://github.com/NattyZepko/ScribeMDAssignment/blob/main/apps/api/.env.example).

Required:

- `GEMINI_API_KEY` (preferred)

Optional:

- `OPENAI_API_KEY` (fallback)
- `GEMINI_MODEL` (default: `gemini-2.5-flash`)
- `OPENAI_MODEL` (default: `gpt-4o-mini`)
- `PORT` (default: `3001`)
- `WEB_ORIGIN` (CORS allowlist, default: `http://localhost:5173`)

### Web env (optional)

The web app defaults to `http://localhost:3001`.
If you need to override it, create `apps/web/.env.local`:

```env
VITE_API_BASE_URL=http://localhost:3001
```

## Run locally

Requirements: Node.js 18+.

```bash
npm install
npm run dev
```

- Web: http://localhost:5173
- API: http://localhost:3001

## Tests

```bash
npm run test
```

Notes:

- Tests mock LLM providers (no real API calls).

## Lint

```bash
npm run lint
```

## Build

Build web + api packages individually:

```bash
npm run build -w apps/api
npm run build -w apps/web
```
