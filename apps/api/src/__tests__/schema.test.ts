import { describe, expect, it } from 'vitest';

import { parsedCallSchema } from '../services/llm/schema';

describe('parsedCallSchema', () => {
	it('accepts a valid parsed call', () => {
		const obj = {
			intent: 'appointment_booking',
			name: 'Sarah Cohen',
			dob: '1988-03-12',
			phone: '310-555-2211',
			summary: 'Wants to book an appointment.',
			urgency: 'low',
		};

		expect(parsedCallSchema.parse(obj)).toEqual(obj);
	});

	it('rejects missing required fields', () => {
		expect(() => parsedCallSchema.parse({ intent: 'x' })).toThrow();
	});
});
