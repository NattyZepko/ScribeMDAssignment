function safeStringify(value: unknown): string {
	try {
		return JSON.stringify(value, null, 2);
	} catch {
		return String(value);
	}
}

export default function JsonViewer(props: { value: unknown; error: unknown }) {
	if (props.error) {
		const message =
			props.error instanceof Error ? props.error.message : 'Unknown error';
		const details =
			props.error instanceof Error ? props.error.cause : props.error;

		return (
			<div>
				<div style={{ padding: 12 }}>
					<div style={{ fontWeight: 700, marginBottom: 6 }}>Error</div>
					<div>{message}</div>
				</div>
				<details style={{ marginTop: 8 }}>
					<summary>Details</summary>
					<pre style={{ whiteSpace: 'pre-wrap' }}>{safeStringify(details)}</pre>
				</details>
			</div>
		);
	}

	if (!props.value) {
		return <div>No result yet.</div>;
	}

	return (
		<pre style={{ padding: 12, overflowX: 'auto' }}>
			{safeStringify(props.value)}
		</pre>
	);
}
