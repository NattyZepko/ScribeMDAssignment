import { AppError } from '../../utils/errors';
import { GeminiClient } from './geminiClient';
import { OpenAiClient } from './openaiClient';
import {
	buildRepairPrompt,
	buildSystemInstruction,
	buildUserPrompt,
} from './prompt';
import { parsedCallSchema, type ParsedCall } from './schema';

export interface LlmProvider {
	name: string;
	generateJsonOnly(
		system: string,
		user: string,
		opts?: { temperature?: number },
	): Promise<string>;
}

function extractFirstJsonObject(text: string): string {
	const trimmed = text.trim();
	if (trimmed.startsWith('{') && trimmed.endsWith('}')) return trimmed;

	// naive but effective: find the first {...} block
	const match = trimmed.match(/\{[\s\S]*\}/);
	if (match?.[0]) return match[0];

	throw new Error('Model output did not contain a JSON object');
}

function parseModelJson(text: string): unknown {
	const raw = extractFirstJsonObject(text);
	return JSON.parse(raw);
}

async function runWithValidation(
	provider: LlmProvider,
	transcript: string,
): Promise<ParsedCall> {
	const system = buildSystemInstruction();
	const user = buildUserPrompt(transcript);

	const temperature = 0.1;

	let lastText = await provider.generateJsonOnly(system, user, { temperature });

	for (let attempt = 0; attempt < 3; attempt++) {
		try {
			const obj = parseModelJson(lastText);
			return parsedCallSchema.parse(obj);
		} catch (err) {
			if (attempt >= 2) {
				throw new AppError(
					'LLM returned invalid JSON',
					502,
					'llm_invalid_output',
					{
						provider: provider.name,
						error: err instanceof Error ? err.message : String(err),
						raw: lastText,
					},
				);
			}

			const validationErrors = err instanceof Error ? err.message : err;
			const repairUser = buildRepairPrompt({
				transcript,
				priorOutput: lastText,
				validationErrors,
			});

			lastText = await provider.generateJsonOnly(system, repairUser, {
				temperature: 0,
			});
		}
	}

	throw new AppError('LLM returned invalid JSON', 502, 'llm_invalid_output', {
		provider: provider.name,
	});
}

export async function parseCallFromTranscriptUsingProvider(
	provider: LlmProvider,
	transcript: string,
): Promise<ParsedCall> {
	return runWithValidation(provider, transcript);
}

export async function parseCallFromTranscript(
	transcript: string,
): Promise<ParsedCall> {
	const geminiKey = process.env.GEMINI_API_KEY;
	const openaiKey = process.env.OPENAI_API_KEY;

	const gemini = geminiKey ? new GeminiClient(geminiKey) : null;
	const openai = openaiKey ? new OpenAiClient(openaiKey) : null;

	if (!gemini && !openai) {
		throw new AppError(
			'No LLM provider configured. Set GEMINI_API_KEY (preferred) or OPENAI_API_KEY.',
			500,
			'llm_not_configured',
		);
	}

	// Try Gemini first
	if (gemini) {
		try {
			const result = await runWithValidation(gemini, transcript);
			// eslint-disable-next-line no-console
			console.log('[api] provider=gemini');
			return result;
		} catch (err) {
			// eslint-disable-next-line no-console
			console.warn('[api] gemini failed; falling back to openai');
			if (!openai) throw err;
		}
	}

	if (!openai) {
		throw new AppError(
			'OpenAI fallback not configured',
			500,
			'openai_not_configured',
		);
	}

	const result = await runWithValidation(openai, transcript);
	// eslint-disable-next-line no-console
	console.log('[api] provider=openai');
	return result;
}
