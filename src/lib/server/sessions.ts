import { error } from '@sveltejs/kit';
import { prisma } from '$lib/server/db';
import { parseCheckpointQrPayload } from '$lib/server/qr';
import {
	expireSessionIfNeeded,
	getActiveSessionForUser,
	userCanAccessWalk
} from '$lib/server/walks';

export async function startWalkSession(userId: string, walkId: string) {
	const existing = await getActiveSessionForUser(userId);
	if (existing) {
		error(400, 'Finish or cancel your current walk before starting another');
	}

	const walk = await userCanAccessWalk(userId, walkId);
	if (!walk) error(403, 'You do not have access to this walk');

	if (walk.checkpoints.length === 0) {
		error(400, 'This walk has no checkpoints yet');
	}

	return prisma.walkSession.create({
		data: { walkId, userId, status: 'IN_PROGRESS' },
		include: {
			walk: { include: { checkpoints: { orderBy: { sortOrder: 'asc' } } } },
			scans: true
		}
	});
}

export async function pauseSession(userId: string, sessionId: string) {
	const session = await getOwnedActiveSession(userId, sessionId);
	if (session.status !== 'IN_PROGRESS') {
		error(400, 'Only an in-progress walk can be paused');
	}

	return prisma.walkSession.update({
		where: { id: sessionId },
		data: { status: 'PAUSED', pausedAt: new Date() },
		include: {
			walk: { include: { checkpoints: { orderBy: { sortOrder: 'asc' } } } },
			scans: true
		}
	});
}

export async function resumeSession(userId: string, sessionId: string) {
	const session = await getOwnedActiveSession(userId, sessionId);
	if (await expireSessionIfNeeded(sessionId)) {
		error(400, 'Pause allowance exceeded — this walk has expired');
	}
	if (session.status !== 'PAUSED' || !session.pausedAt) {
		error(400, 'This walk is not paused');
	}

	const pausedMs = Date.now() - session.pausedAt.getTime();

	return prisma.walkSession.update({
		where: { id: sessionId },
		data: {
			status: 'IN_PROGRESS',
			pausedAt: null,
			totalPausedMs: session.totalPausedMs + pausedMs
		},
		include: {
			walk: { include: { checkpoints: { orderBy: { sortOrder: 'asc' } } } },
			scans: true
		}
	});
}

export async function cancelSession(userId: string, sessionId: string) {
	await getOwnedActiveSession(userId, sessionId);
	return prisma.walkSession.update({
		where: { id: sessionId },
		data: { status: 'CANCELLED', pausedAt: null }
	});
}

export async function scanCheckpoint(userId: string, sessionId: string, rawPayload: string) {
	const session = await getOwnedActiveSession(userId, sessionId);
	if (await expireSessionIfNeeded(sessionId)) {
		error(400, 'Pause allowance exceeded — this walk has expired');
	}
	if (session.status === 'PAUSED') {
		error(400, 'Resume the walk before scanning');
	}
	if (session.status !== 'IN_PROGRESS') {
		error(400, 'This walk is not active');
	}

	const code = parseCheckpointQrPayload(rawPayload);
	if (!code) error(400, 'Unrecognised QR code');

	const checkpoint = await prisma.checkpoint.findFirst({
		where: { code, walkId: session.walkId }
	});
	if (!checkpoint) error(400, 'This checkpoint is not part of the current walk');

	const already = session.scans.find((s) => s.checkpointId === checkpoint.id);
	if (already) error(400, 'Checkpoint already scanned');

	if (session.walk.requireOrder) {
		const scannedIds = new Set(session.scans.map((s) => s.checkpointId));
		const next = session.walk.checkpoints.find((c) => !scannedIds.has(c.id));
		if (!next || next.id !== checkpoint.id) {
			error(
				400,
				`Scan in order — next checkpoint is “${next?.name ?? 'unknown'}”`
			);
		}
	}

	await prisma.checkpointScan.create({
		data: { sessionId, checkpointId: checkpoint.id }
	});

	return prisma.walkSession.findUniqueOrThrow({
		where: { id: sessionId },
		include: {
			walk: { include: { checkpoints: { orderBy: { sortOrder: 'asc' } } } },
			scans: { include: { checkpoint: true }, orderBy: { scannedAt: 'asc' } }
		}
	});
}

export async function completeSession(
	userId: string,
	sessionId: string,
	signatureData: string,
	notes?: string
) {
	const session = await getOwnedActiveSession(userId, sessionId);
	if (await expireSessionIfNeeded(sessionId)) {
		error(400, 'Pause allowance exceeded — this walk has expired');
	}
	if (session.status === 'PAUSED') {
		error(400, 'Resume the walk before completing');
	}
	if (session.status !== 'IN_PROGRESS') {
		error(400, 'This walk is not active');
	}

	if (!signatureData?.startsWith('data:image')) {
		error(400, 'A signature is required to complete the walk');
	}

	const allScanned = session.walk.checkpoints.every((c) =>
		session.scans.some((s) => s.checkpointId === c.id)
	);
	if (!allScanned) {
		error(400, 'Scan every checkpoint before completing');
	}

	return prisma.walkSession.update({
		where: { id: sessionId },
		data: {
			status: 'COMPLETED',
			completedAt: new Date(),
			pausedAt: null,
			signatureData,
			notes: notes?.trim() || null
		},
		include: {
			walk: { include: { checkpoints: { orderBy: { sortOrder: 'asc' } } } },
			scans: { include: { checkpoint: true }, orderBy: { scannedAt: 'asc' } },
			user: true
		}
	});
}

async function getOwnedActiveSession(userId: string, sessionId: string) {
	const session = await prisma.walkSession.findUnique({
		where: { id: sessionId },
		include: {
			walk: { include: { checkpoints: { orderBy: { sortOrder: 'asc' } } } },
			scans: true
		}
	});

	if (!session || session.userId !== userId) {
		error(404, 'Walk session not found');
	}

	if (!['IN_PROGRESS', 'PAUSED'].includes(session.status)) {
		error(400, 'This walk session is no longer active');
	}

	return session;
}
