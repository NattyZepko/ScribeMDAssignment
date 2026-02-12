import type { ParsedCall } from './schema';

export function getSchemaDescription(): string {
	return `Return a JSON object with exactly these keys:
- intent: string (snake_case)
- name: string|null
- dob: string|null (YYYY-MM-DD)
- phone: string|null
- summary: string (one sentence)
- urgency: "low"|"medium"|"high"`;
}

export function buildSystemInstruction(): string {
	return [
		'You are a clinic phone assistant that extracts structured data from a call transcript.',
		'You must return ONLY valid JSON. No markdown. No code fences. No explanations.',
		'Do not add extra keys.',
		'',
		'Normalization rules:',
		'- dob: convert to ISO YYYY-MM-DD. If ambiguous like 03/12/1988, assume MM/DD/YYYY unless locale is explicit. If impossible, null.',
		'- phone: normalize when possible; if unknown, null.',
		'- summary: one sentence, no extra commentary.',
		'- name: person name if present, else null.',
		'',
		'Intent:',
		'- Prefer short snake_case describing primary purpose.',
		'- Reuse common intents when they clearly fit (appointment_booking, prescription_refill, billing_question, urgent_medical_issue, general_question).',
		'- Otherwise use other or a reasonable specific intent.',
		'',
		'Urgency:',
		'- high for emergency-like symptoms; medium for needs attention soon; low for routine.',
		'',
		getSchemaDescription(),
	].join('\n');
}

export function buildUserPrompt(transcript: string): string {
	return `Transcript:\n${transcript}`;
}

export function buildRepairPrompt(args: {
	transcript: string;
	priorOutput: string;
	validationErrors: unknown;
}): string {
	return [
		'The previous output did not match the required JSON schema.',
		'Fix it by returning ONLY valid JSON that matches the schema exactly.',
		'Do not include any extra text.',
		'',
		'Schema:',
		getSchemaDescription(),
		'',
		'Validation errors (for reference):',
		JSON.stringify(args.validationErrors, null, 2),
		'',
		'Transcript:',
		args.transcript,
		'',
		'Prior output:',
		args.priorOutput,
	].join('\n');
}

export type LlmParseResult = ParsedCall;
