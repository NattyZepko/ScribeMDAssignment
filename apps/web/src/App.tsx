import { useState } from 'react';
import JsonViewer from './components/JsonViewer';
import TranscriptForm from './components/TranscriptForm';
import { parseTranscript, type ParsedCall } from './lib/api';

export default function App() {
	const [result, setResult] = useState<ParsedCall | null>(null);
	const [error, setError] = useState<unknown>(null);
	const [isLoading, setIsLoading] = useState(false);

	async function handleParse(transcript: string) {
		setIsLoading(true);
		setError(null);
		setResult(null);

		try {
			const data = await parseTranscript(transcript);
			setResult(data);
		} catch (err) {
			setError(err);
		} finally {
			setIsLoading(false);
		}
	}

	return (
		<div
			style={{
				maxWidth: 900,
				margin: '32px auto',
				padding: 16,
			}}
		>
			<h1 style={{ marginTop: 0 }}>Clinic Phone Assistant</h1>
			<p style={{ marginTop: 0 }}>
				Paste a simulated call transcript, then parse it into structured JSON.
			</p>

			<TranscriptForm onParse={handleParse} isLoading={isLoading} />

			<div style={{ marginTop: 16 }}>
				<h2>Result</h2>
				<JsonViewer value={result} error={error} />
			</div>
		</div>
	);
}
