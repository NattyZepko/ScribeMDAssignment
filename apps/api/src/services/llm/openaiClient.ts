import OpenAI from 'openai';
import type { LlmProvider } from './llmClient';

export class OpenAiClient implements LlmProvider {
	public readonly name = 'openai';

	private readonly client: OpenAI;
	private readonly modelName: string;

	constructor(apiKey: string) {
		this.client = new OpenAI({ apiKey });
		this.modelName = process.env.OPENAI_MODEL || 'gpt-4o-mini';
	}

	async generateJsonOnly(
		system: string,
		user: string,
		opts?: { temperature?: number },
	): Promise<string> {
		const completion = await this.client.chat.completions.create({
			model: this.modelName,
			temperature: opts?.temperature ?? 0.1,
			response_format: { type: 'json_object' },
			messages: [
				{ role: 'system', content: system },
				{ role: 'user', content: user },
			],
		});

		return completion.choices[0]?.message?.content ?? '';
	}
}
