# instructions.prompt.md

> Goal: Build a **simple AI-powered “clinic phone assistant” web app** that takes a call transcript (text), extracts structured data, detects intent, and flags urgency.
>
> Focus: **reasoning, structure, AI usage**. Keep UI minimal and avoid unnecessary complexity. This is a demo of LLM capabilities in a practical context.

## What you are building

A small web app with:

1. A text area to paste a **simulated phone call transcript** (plain text).
2. A **Parse** button that sends the transcript to a backend endpoint.
3. Backend calls **Gemini API** to:
   - Classify caller intent
   - Extract structured information
   - Assess urgency
4. Backend returns **clean structured JSON**.
5. Frontend renders JSON nicely and displays any errors, if they occur.

### Supported intents

Intent must be **derived from the transcript content**.

- Prefer a **short snake_case label** that captures the primary purpose of the call.
- The app should not assume a fixed closed set of intents. It may produce **new intents** when appropriate.
- Still, keep intents reasonably consistent. If the transcript clearly matches one of these common buckets, use it:
  - `appointment_booking`
  - `prescription_refill`
  - `billing_question`
  - `urgent_medical_issue`
  - `general_question`

- If nothing fits cleanly, use `other` **or** create a more specific intent (example: `lab_results_request`, `insurance_question`, `referral_request`).

> Rule of thumb: **specific enough to be useful, not so specific that every call becomes a brand-new intent.**

### Extracted fields (minimum)

- `intent` (string enum)
- `name` (string or null)
- `dob` (ISO `YYYY-MM-DD` or null)
- `phone` (string or null, normalized when possible)
- `summary` (short reason string)
- `urgency` (one of: `low`, `medium`, `high`)

> Note: The assistant is **not** giving medical advice. It’s triage/flagging only.

---

## Recommended stack (simple + clean)

Use a small full-stack TypeScript setup:

- **Frontend**: React + Vite + TypeScript
- **Backend**: Node.js + Express (TypeScript)
- **Validation**: Zod
- **AI Providers**:
  - Primary: Gemini (Google AI Studio / Google GenAI) - Model Gemini 2.5 Flash / Gemini 2.5 Flash Lite if available
  - Fallback: OpenAI (if Gemini fails)
- **Dev tooling**: ESLint + Prettier

This avoids Next.js complexity while keeping best practices.

---

## Project structure

Create this structure:

```
clinic-phone-assistant/
  README.md
  package.json
  .env.example
  .gitignore
  instructions.prompt.md

  apps/
    web/
      index.html
      vite.config.ts
      src/
        main.tsx
        App.tsx
        lib/api.ts
        components/
          TranscriptForm.tsx
          JsonViewer.tsx

    api/
      package.json
      tsconfig.json
      src/
        server.ts
        routes/
          parse.ts
        services/
          llm/
            llmClient.ts
            geminiClient.ts
            openaiClient.ts
            prompt.ts
            schema.ts
        utils/
          normalize.ts
          errors.ts
```

If you prefer a monorepo tool (pnpm workspaces), do it. Otherwise keep it simple with two package.json files.

---

## Core backend behavior

### Endpoint

Implement the following API endpoints:

- `POST /api/parse`
- Body:
  ```json
  { "transcript": "..." }
  ```
- Response:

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

- `GET /api/health` (optional, for health checks)
- Response: `{ "status": "ok" }`

### Input validation

- Reject empty transcripts (400).
- Trim whitespace.
- Enforce a reasonable max size (e.g. 8k chars) to avoid abuse.

### Output validation

- Use **Zod** to validate the LLM output.
- If LLM returns malformed JSON or schema mismatches:
  - Attempt **Two repair passes** (ask model to fix JSON to match schema).
  - If still invalid, return a structured error with details.

---

## Urgency logic

You will ask the LLM to classify urgency, but also add a **rule-based safety net**:

If transcript contains obvious emergency terms, force:

- `intent = urgent_medical_issue`
- `urgency = high`

Example keywords (case-insensitive, expand as needed):

- “chest pain”, “shortness of breath”, “trouble breathing”, “stroke”, “fainting”
- “severe bleeding”, “uncontrolled bleeding”
- “suicidal”, “overdose”
- “allergic reaction”, “anaphylaxis”
- “new confusion”, “blue lips”

> Keep this minimal and transparent: it is only a “flag”.

---

## AI methodology

### 1) Strong system instruction

The LLM must output **only JSON** that matches the schema.

### 2) Schema-first extraction

Define a JSON schema (Zod) and embed a concise schema description into the prompt.

### 3) Deterministic output

Use:

- Low temperature (0.0–0.2)
- Prefer structured response options from Gemini if available (JSON mode / schema mode). If not, strictly instruct “output JSON only”.

### 4) Provider fallback

Create a unified interface:

```ts
interface LlmProvider {
	parseTranscript(transcript: string): Promise<ParsedCall>;
}
```

- Try Gemini first.
- If it errors (network, auth, rate limit) or returns invalid output, fall back to OpenAI.
- Log which provider was used (server logs only).

---

## Prompt design (put in `apps/api/src/services/llm/prompt.ts`)

Write prompts that are:

- Strict (JSON only)
- Short
- Explicit about normalization rules

### Required normalization rules

- `dob`: convert to ISO `YYYY-MM-DD`.
  - If input is ambiguous (e.g. `03/12/1988`), assume **MM/DD/YYYY** unless locale is explicitly indicated.
  - If impossible, set `null`.
- `phone`: keep digits + dashes, or normalize to E.164 if you want. If unknown, `null`.
- `summary`: one sentence, no extra commentary.
- `name`: person name if present, else null.

### Example system instruction

Use language like:

- “Return ONLY valid JSON.”
- “Do not wrap in markdown fences.”
- “Do not include explanations.”

### Example combined instruction (template)

Your prompt should instruct the model to output JSON with keys:
`intent, name, dob, phone, summary, urgency`.

Also instruct:

- If caller reports symptoms suggesting emergency, set intent to `urgent_medical_issue` and urgency to `high`.
- If it’s non-urgent but needs attention soon, use `medium`.

---

## Gemini API integration

### Environment variables

Create `.env` and `.env.example`:

- `GEMINI_API_KEY=...`
- `OPENAI_API_KEY=...`
- `PORT=...`

### Gemini client

Use the official Google GenAI SDK for Node if available in your environment.
Implement:

- A function to call the model with the prompt + transcript.
- Parse output safely.

### Response parsing

LLMs sometimes return:

- trailing commas
- text before/after JSON
- code fences

Be strict:

1. Attempt `JSON.parse` directly.
2. If fails, attempt to extract first `{ ... }` block and parse.
3. Validate with Zod.
4. If invalid: one repair pass.

---

## OpenAI fallback integration

Implement an OpenAI client that uses the same prompt and schema validation logic.
Keep provider-specific details isolated.

---

## Frontend requirements

Minimal UI:

- Textarea input
- Button “Parse”
- JSON output area (pretty printed)
- Error display (friendly message + details in collapsible area)

Frontend should:

- Call `POST /api/parse`
- Show loading state
- Render JSON

No fancy styling needed.

---

## Testing

Add lightweight tests for the extraction logic:

- `apps/api/src/services/llm/schema.ts`: schema validation tests
- `apps/api/src/utils/normalize.ts`: normalization tests (dob + phone)
- One mock-provider test: given sample transcript, validate returned structure matches schema.

Mock the LLM calls in tests. Do not hit real APIs in CI.

---

## Security and privacy basics

Even though this is a demo, follow good habits:

- Do not log full transcripts in production mode.
- Do not persist transcripts by default.
- Validate input size.
- Store API keys only in env vars.

---

## Acceptance checklist

The build is done when:

- [ ] Web page accepts transcript text and submits it
- [ ] Server returns structured JSON with required fields
- [ ] Intent classification works on basic examples
- [ ] Urgency is flagged correctly on obvious urgent symptoms
- [ ] Gemini is the primary provider
- [ ] OpenAI fallback works when Gemini fails
- [ ] Output is schema-valid JSON only

---

## Example

Input:
“Hi, this is Sarah Cohen, born 03/12/1988. I need to book an appointment because I’ve had chest pain for two days. Please call me back at 310-555-2211.”

Expected output shape:

```json
{
	"intent": "urgent_medical_issue",
	"name": "Sarah Cohen",
	"dob": "1988-03-12",
	"phone": "310-555-2211",
	"summary": "Chest pain for two days",
	"urgency": "high"
}
```

---

## Implementation notes for Copilot

- Keep functions small and named clearly.
- Prefer pure functions for normalization and urgency keyword checks.
- Fail fast on invalid input; fail safe on model output.
- Don’t over-engineer. One endpoint, one page, done.
