import { findMissedScheduledWalks, listCompletedSessions, sessionsToCsv } from '$lib/server/reports';
import { requireAdmin } from '$lib/server/walks';
import { prisma } from '$lib/server/db';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	await requireAdmin(locals.user?.id);
	const walkId = url.searchParams.get('walkId') ?? undefined;

	const [sessions, missed, walks] = await Promise.all([
		listCompletedSessions({ walkId, take: 200 }),
		findMissedScheduledWalks(30),
		prisma.walk.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } })
	]);

	return { sessions, missed, walks, walkId: walkId ?? '' };
};

export const actions: Actions = {
	exportCsv: async ({ locals, request }) => {
		await requireAdmin(locals.user?.id);
		const form = await request.formData();
		const walkId = String(form.get('walkId') ?? '') || undefined;
		const sessions = await listCompletedSessions({ walkId, take: 1000 });
		const csv = sessionsToCsv(sessions);

		return {
			csv,
			filename: `walkaround-report-${new Date().toISOString().slice(0, 10)}.csv`
		};
	}
};
