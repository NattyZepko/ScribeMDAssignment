import { GoogleGenerativeAI } from '@google/generative-ai';
import type { LlmProvider } from './llmClient';

export class GeminiClient implements LlmProvider {
	public readonly name = 'gemini';

	private readonly client: GoogleGenerativeAI;
	private readonly modelName: string;

	constructor(apiKey: string) {
		this.client = new GoogleGenerativeAI(apiKey);
		this.modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
	}

	async generateJsonOnly(
		system: string,
		user: string,
		opts?: { temperature?: number },
	): Promise<string> {
		const model = this.client.getGenerativeModel({
			model: this.modelName,
			generationConfig: {
				temperature: opts?.temperature ?? 0.1,
			},
			systemInstruction: system,
		});

		const result = await model.generateContent(user);
		const text = result.response.text();
		return text;
	}
}
