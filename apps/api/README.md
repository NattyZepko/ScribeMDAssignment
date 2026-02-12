# API

## Endpoints

- `GET /api/health` -> `{ "status": "ok" }`
- `POST /api/parse` body: `{ "transcript": "..." }`

## Env vars

- `GEMINI_API_KEY` (preferred)
- `OPENAI_API_KEY` (fallback)
- `PORT` (default `3001`)
- `WEB_ORIGIN` (default `http://localhost:5173`)

## Run

From repo root:

```bash
npm run dev
```

Or API only:

```bash
npm run dev -w apps/api
```

## Test

```bash
npm run test -w apps/api
```
