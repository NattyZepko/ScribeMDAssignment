import type { ParsedCall } from '../services/llm/schema';

const EMERGENCY_KEYWORDS = [
	'chest pain',
	'shortness of breath',
	'trouble breathing',
	'stroke',
	'fainting',
	'severe bleeding',
	'uncontrolled bleeding',
	'suicidal',
	'overdose',
	'allergic reaction',
	'anaphylaxis',
	'new confusion',
	'blue lips',
];

export function containsEmergencyKeywords(transcript: string): boolean {
	const t = transcript.toLowerCase();
	return EMERGENCY_KEYWORDS.some((k) => t.includes(k));
}

export function applyUrgencySafetyOverride(parsed: ParsedCall): ParsedCall {
	return {
		...parsed,
		intent: 'urgent_medical_issue',
		urgency: 'high',
	};
}

export function normalizeDob(input: string | null | undefined): string | null {
	if (!input) return null;
	const trimmed = input.trim();
	if (!trimmed) return null;

	// Already ISO
	if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;

	// MM/DD/YYYY (assumption per spec)
	const mdy = trimmed.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);
	if (mdy) {
		const mm = Number(mdy[1]);
		const dd = Number(mdy[2]);
		const yyyy = Number(mdy[3]);
		if (mm < 1 || mm > 12) return null;
		if (dd < 1 || dd > 31) return null;
		if (yyyy < 1900 || yyyy > 2100) return null;

		const iso = `${String(yyyy).padStart(4, '0')}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;
		return iso;
	}

	return null;
}

export function normalizePhone(
	input: string | null | undefined,
): string | null {
	if (!input) return null;
	const trimmed = input.trim();
	if (!trimmed) return null;

	const digits = trimmed.replace(/\D/g, '');

	if (digits.length === 10) {
		return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
	}

	if (digits.length === 11 && digits.startsWith('1')) {
		const ten = digits.slice(1);
		return `${ten.slice(0, 3)}-${ten.slice(3, 6)}-${ten.slice(6)}`;
	}

	// Fallback: keep original if it has at least 7 digits
	if (digits.length >= 7) return trimmed;

	return null;
}
