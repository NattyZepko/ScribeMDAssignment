export type ParsedCall = {
	intent: string;
	name: string | null;
	dob: string | null;
	phone: string | null;
	summary: string;
	urgency: 'low' | 'medium' | 'high';
};

type ApiError = {
	message: string;
	details?: unknown;
};

function getApiBaseUrl(): string {
	return import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';
}

export async function parseTranscript(transcript: string): Promise<ParsedCall> {
	const res = await fetch(`${getApiBaseUrl()}/api/parse`, {
		method: 'POST',
		headers: {
			'content-type': 'application/json',
		},
		body: JSON.stringify({ transcript }),
	});

	const text = await res.text();
	const data = text ? (JSON.parse(text) as unknown) : null;

	if (!res.ok) {
		const err = (data || {
			message: `Request failed (${res.status})`,
		}) as ApiError;
		throw Object.assign(
			new Error(err.message || `Request failed (${res.status})`),
			{ cause: err.details },
		);
	}

	return data as ParsedCall;
}
