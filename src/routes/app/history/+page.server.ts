import { listCompletedSessions } from '$lib/server/reports';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const sessions = await listCompletedSessions({ userId: locals.user!.id, take: 50 });
	return { sessions };
};
