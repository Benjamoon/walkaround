import { error } from '@sveltejs/kit';
import { getSessionReport } from '$lib/server/reports';
import { requireAdmin } from '$lib/server/walks';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
	await requireAdmin(locals.user?.id);
	const session = await getSessionReport(params.sessionId);
	if (!session || session.status !== 'COMPLETED') error(404, 'Report not found');
	return { session };
};
