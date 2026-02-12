import { useState } from 'react';

export default function TranscriptForm(props: {
	onParse: (transcript: string) => Promise<void> | void;
	isLoading: boolean;
}) {
	const [transcript, setTranscript] = useState('');

	return (
		<form
			onSubmit={(e) => {
				e.preventDefault();
				void props.onParse(transcript);
			}}
		>
			<label style={{ display: 'block', fontWeight: 600, marginBottom: 8 }}>
				Transcript
			</label>
			<textarea
				value={transcript}
				onChange={(e) => setTranscript(e.target.value)}
				rows={10}
				style={{ width: '100%', padding: 12, boxSizing: 'border-box' }}
				placeholder="Paste the simulated phone call transcript here..."
			/>
			<div
				style={{
					marginTop: 12,
					display: 'flex',
					gap: 12,
					alignItems: 'center',
				}}
			>
				<button type="submit" disabled={props.isLoading}>
					{props.isLoading ? 'Parsing…' : 'Parse'}
				</button>
				<button
					type="button"
					disabled={props.isLoading}
					onClick={() => setTranscript('')}
				>
					Clear
				</button>
			</div>
		</form>
	);
}
