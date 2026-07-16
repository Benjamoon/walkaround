import { prisma } from '$lib/server/db';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const walks = await prisma.walk.findMany({
		include: {
			_count: { select: { checkpoints: true, assignments: true, sessions: true } }
		},
		orderBy: { updatedAt: 'desc' }
	});
	return { walks };
};
