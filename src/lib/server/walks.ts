import { error } from '@sveltejs/kit';
import { customAlphabet } from 'nanoid';
import { prisma } from '$lib/server/db';
import type { AccessMode, SessionStatus } from '$lib/server/generated/prisma/client';

const checkpointCode = customAlphabet('23456789ABCDEFGHJKLMNPQRSTUVWXYZ', 10);

export async function requireUser(userId: string | undefined) {
	if (!userId) error(401, 'Sign in required');
	const user = await prisma.user.findUnique({ where: { id: userId } });
	if (!user) error(401, 'Sign in required');
	return user;
}

export async function requireAdmin(userId: string | undefined) {
	const user = await requireUser(userId);
	if (user.role !== 'ADMIN') error(403, 'Admin access required');
	return user;
}

export function generateCheckpointCode() {
	return checkpointCode();
}

export async function userCanAccessWalk(userId: string, walkId: string) {
	const walk = await prisma.walk.findUnique({
		where: { id: walkId },
		include: {
			assignments: { where: { userId } },
			checkpoints: { orderBy: { sortOrder: 'asc' } }
		}
	});

	if (!walk || !walk.active) return null;
	if (walk.accessMode === 'OPEN') return walk;
	if (walk.assignments.length > 0) return walk;
	return null;
}

export async function listWalksForUser(userId: string) {
	return prisma.walk.findMany({
		where: {
			active: true,
			OR: [{ accessMode: 'OPEN' }, { assignments: { some: { userId } } }]
		},
		include: {
			checkpoints: { orderBy: { sortOrder: 'asc' } },
			_count: { select: { checkpoints: true } }
		},
		orderBy: { name: 'asc' }
	});
}

export async function getActiveSessionForUser(userId: string) {
	return prisma.walkSession.findFirst({
		where: {
			userId,
			status: { in: ['IN_PROGRESS', 'PAUSED'] }
		},
		include: {
			walk: {
				include: { checkpoints: { orderBy: { sortOrder: 'asc' } } }
			},
			scans: true
		},
		orderBy: { startedAt: 'desc' }
	});
}

export function isPauseExpired(
	session: { status: SessionStatus; pausedAt: Date | null },
	pauseAllowanceMinutes: number
) {
	if (session.status !== 'PAUSED' || !session.pausedAt) return false;
	const elapsed = Date.now() - session.pausedAt.getTime();
	return elapsed > pauseAllowanceMinutes * 60_000;
}

/** Returns true if the session was just expired. */
export async function expireSessionIfNeeded(sessionId: string): Promise<boolean> {
	const session = await prisma.walkSession.findUnique({
		where: { id: sessionId },
		include: { walk: true }
	});
	if (!session) return false;

	if (isPauseExpired(session, session.walk.pauseAllowanceMinutes)) {
		await prisma.walkSession.update({
			where: { id: sessionId },
			data: { status: 'EXPIRED' }
		});
		return true;
	}

	return false;
}

export type WalkInput = {
	name: string;
	description?: string;
	requireOrder: boolean;
	pauseAllowanceMinutes: number;
	accessMode: AccessMode;
	active: boolean;
	scheduleEnabled: boolean;
	scheduleDays: string;
	scheduleTime: string;
};

export async function createWalk(createdById: string, input: WalkInput, checkpointNames: string[]) {
	return prisma.walk.create({
		data: {
			...input,
			createdById,
			checkpoints: {
				create: checkpointNames.map((name, index) => ({
					name: name.trim(),
					code: generateCheckpointCode(),
					sortOrder: index + 1
				}))
			}
		},
		include: { checkpoints: { orderBy: { sortOrder: 'asc' } } }
	});
}
