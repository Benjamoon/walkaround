import { prisma } from '$lib/server/db';
import { findMissedScheduledWalks, listCompletedSessions } from '$lib/server/reports';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const [walkCount, userCount, activeSessions, recent, missed] = await Promise.all([
		prisma.walk.count({ where: { active: true } }),
		prisma.user.count(),
		prisma.walkSession.count({ where: { status: { in: ['IN_PROGRESS', 'PAUSED'] } } }),
		listCompletedSessions({ take: 5 }),
		findMissedScheduledWalks(7)
	]);

	return {
		stats: { walkCount, userCount, activeSessions, missedCount: missed.length },
		recent,
		missed: missed.slice(0, 8)
	};
};
