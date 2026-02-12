import { describe, expect, it } from 'vitest';

import {
	parseCallFromTranscriptUsingProvider,
	type LlmProvider,
} from '../services/llm/llmClient';

describe('mock provider parsing', () => {
	it('returns schema-valid structure', async () => {
		const provider: LlmProvider = {
			name: 'mock',
			async generateJsonOnly() {
				return JSON.stringify({
					intent: 'appointment_booking',
					name: 'Sarah Cohen',
					dob: '1988-03-12',
					phone: '310-555-2211',
					summary: 'Wants to book an appointment.',
					urgency: 'low',
				});
			},
		};

		const result = await parseCallFromTranscriptUsingProvider(
			provider,
			'hello',
		);

		expect(result.intent).toBe('appointment_booking');
		expect(result.urgency).toBe('low');
	});
});
