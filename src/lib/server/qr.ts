/** Stable QR payload format — checkpoint codes never change once printed. */
export function checkpointQrPayload(code: string): string {
	return `walkaround:cp:${code}`;
}

export function parseCheckpointQrPayload(raw: string): string | null {
	const trimmed = raw.trim();

	if (trimmed.startsWith('walkaround:cp:')) {
		return trimmed.slice('walkaround:cp:'.length) || null;
	}

	// Also accept bare codes if someone types/pastes them
	if (/^[A-Za-z0-9_-]{6,64}$/.test(trimmed)) {
		return trimmed;
	}

	return null;
}
