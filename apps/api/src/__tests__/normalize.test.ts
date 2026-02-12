import { describe, expect, it } from 'vitest';

import {
	applyUrgencySafetyOverride,
	containsEmergencyKeywords,
	normalizeDob,
	normalizePhone,
} from '../utils/normalize';

describe('normalizeDob', () => {
	it('keeps ISO YYYY-MM-DD', () => {
		expect(normalizeDob('1988-03-12')).toBe('1988-03-12');
	});

	it('parses MM/DD/YYYY as ISO', () => {
		expect(normalizeDob('03/12/1988')).toBe('1988-03-12');
		expect(normalizeDob('3/2/1988')).toBe('1988-03-02');
	});

	it('returns null when unknown', () => {
		expect(normalizeDob('not a date')).toBeNull();
	});
});

describe('normalizePhone', () => {
	it('formats 10 digits as XXX-XXX-XXXX', () => {
		expect(normalizePhone('(310) 555-2211')).toBe('310-555-2211');
	});

	it('formats 11 digits starting with 1', () => {
		expect(normalizePhone('+1 310 555 2211')).toBe('310-555-2211');
	});

	it('returns null for too few digits', () => {
		expect(normalizePhone('abc')).toBeNull();
	});
});

describe('urgency safety net', () => {
	it('detects emergency keywords', () => {
		expect(
			containsEmergencyKeywords('I have chest pain and trouble breathing.'),
		).toBe(true);
	});

	it('forces urgent_medical_issue/high', () => {
		const overridden = applyUrgencySafetyOverride({
			intent: 'general_question',
			name: null,
			dob: null,
			phone: null,
			summary: 'Something',
			urgency: 'low',
		});

		expect(overridden.intent).toBe('urgent_medical_issue');
		expect(overridden.urgency).toBe('high');
	});
});
