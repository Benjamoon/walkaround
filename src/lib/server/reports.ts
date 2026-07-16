import {
	eachDayOfInterval,
	endOfDay,
	format,
	getDay,
	parse,
	startOfDay,
	subDays
} from 'date-fns';
import { prisma } from '$lib/server/db';

export async function listCompletedSessions(opts?: {
	walkId?: string;
	userId?: string;
	from?: Date;
	to?: Date;
	take?: number;
}) {
	return prisma.walkSession.findMany({
		where: {
			status: 'COMPLETED',
			walkId: opts?.walkId,
			userId: opts?.userId,
			completedAt: {
				gte: opts?.from,
				lte: opts?.to
			}
		},
		include: {
			walk: true,
			user: { select: { id: true, name: true, email: true } },
			scans: {
				include: { checkpoint: true },
				orderBy: { scannedAt: 'asc' }
			},
			_count: { select: { scans: true } }
		},
		orderBy: { completedAt: 'desc' },
		take: opts?.take ?? 100
	});
}

export async function getSessionReport(sessionId: string) {
	return prisma.walkSession.findUnique({
		where: { id: sessionId },
		include: {
			walk: { include: { checkpoints: { orderBy: { sortOrder: 'asc' } } } },
			user: { select: { id: true, name: true, email: true } },
			scans: {
				include: { checkpoint: true },
				orderBy: { scannedAt: 'asc' }
			}
		}
	});
}

/** Scheduled days in the range with no completed session for that walk. */
export async function findMissedScheduledWalks(daysBack = 14) {
	const to = endOfDay(new Date());
	const from = startOfDay(subDays(to, daysBack));

	const walks = await prisma.walk.findMany({
		where: { active: true, scheduleEnabled: true }
	});

	const sessions = await prisma.walkSession.findMany({
		where: {
			status: 'COMPLETED',
			completedAt: { gte: from, lte: to },
			walkId: { in: walks.map((w) => w.id) }
		},
		select: { walkId: true, completedAt: true }
	});

	const completedByWalkDay = new Set(
		sessions
			.filter((s) => s.completedAt)
			.map((s) => `${s.walkId}:${format(s.completedAt!, 'yyyy-MM-dd')}`)
	);

	const days = eachDayOfInterval({ start: from, end: to });
	const missed: {
		walkId: string;
		walkName: string;
		date: string;
		scheduleTime: string;
	}[] = [];

	for (const walk of walks) {
		const scheduleDays = walk.scheduleDays
			.split(',')
			.map((d) => d.trim())
			.filter(Boolean)
			.map(Number);

		if (scheduleDays.length === 0) continue;

		for (const day of days) {
			if (!scheduleDays.includes(getDay(day))) continue;

			const key = `${walk.id}:${format(day, 'yyyy-MM-dd')}`;
			if (completedByWalkDay.has(key)) continue;

			// Don't flag today as missed until the scheduled time has passed
			if (format(day, 'yyyy-MM-dd') === format(to, 'yyyy-MM-dd')) {
				const due = parse(walk.scheduleTime || '23:59', 'HH:mm', day);
				if (Date.now() < due.getTime()) continue;
			}

			missed.push({
				walkId: walk.id,
				walkName: walk.name,
				date: format(day, 'yyyy-MM-dd'),
				scheduleTime: walk.scheduleTime
			});
		}
	}

	return missed.sort((a, b) => b.date.localeCompare(a.date));
}

export function sessionsToCsv(
	sessions: Awaited<ReturnType<typeof listCompletedSessions>>
): string {
	const header = [
		'Session ID',
		'Walk',
		'User',
		'Email',
		'Started',
		'Completed',
		'Checkpoints scanned',
		'Paused (ms)',
		'Notes'
	];

	const rows = sessions.map((s) => [
		s.id,
		csvEscape(s.walk.name),
		csvEscape(s.user.name),
		csvEscape(s.user.email),
		s.startedAt.toISOString(),
		s.completedAt?.toISOString() ?? '',
		String(s._count.scans),
		String(s.totalPausedMs),
		csvEscape(s.notes ?? '')
	]);

	return [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

function csvEscape(value: string) {
	if (/[",\n]/.test(value)) {
		return `"${value.replace(/"/g, '""')}"`;
	}
	return value;
}
