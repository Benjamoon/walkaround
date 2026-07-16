import { fail, redirect } from '@sveltejs/kit';
import { prisma } from '$lib/server/db';
import { generateCheckpointCode, requireAdmin } from '$lib/server/walks';
import type { Actions, PageServerLoad } from './$types';
import type { AccessMode } from '$lib/server/generated/prisma/client';

export const load: PageServerLoad = async ({ params, locals }) => {
	await requireAdmin(locals.user?.id);

	const walk = await prisma.walk.findUnique({
		where: { id: params.id },
		include: {
			checkpoints: { orderBy: { sortOrder: 'asc' } },
			assignments: {
				include: { user: { select: { id: true, name: true, email: true } } }
			}
		}
	});
	if (!walk) redirect(303, '/admin/walks');

	const users = await prisma.user.findMany({
		where: { role: 'USER' },
		orderBy: { name: 'asc' },
		select: { id: true, name: true, email: true }
	});

	return { walk, users };
};

export const actions: Actions = {
	update: async ({ request, params, locals }) => {
		await requireAdmin(locals.user?.id);
		const form = await request.formData();

		const name = String(form.get('name') ?? '').trim();
		const description = String(form.get('description') ?? '').trim();
		const requireOrder = form.get('requireOrder') === 'on';
		const pauseAllowanceMinutes = Number(form.get('pauseAllowanceMinutes') ?? 30);
		const accessMode = String(form.get('accessMode') ?? 'OPEN') as AccessMode;
		const active = form.get('active') === 'on';
		const scheduleEnabled = form.get('scheduleEnabled') === 'on';
		const scheduleDays = form.getAll('scheduleDays').map(String).join(',');
		const scheduleTime = String(form.get('scheduleTime') ?? '09:00');

		if (!name) return fail(400, { message: 'Name is required' });

		await prisma.walk.update({
			where: { id: params.id },
			data: {
				name,
				description: description || null,
				requireOrder,
				pauseAllowanceMinutes,
				accessMode: accessMode === 'ASSIGNED' ? 'ASSIGNED' : 'OPEN',
				active,
				scheduleEnabled,
				scheduleDays,
				scheduleTime
			}
		});

		return { message: 'Walk updated' };
	},

	addCheckpoint: async ({ request, params, locals }) => {
		await requireAdmin(locals.user?.id);
		const form = await request.formData();
		const name = String(form.get('checkpointName') ?? '').trim();
		if (!name) return fail(400, { message: 'Checkpoint name required' });

		const max = await prisma.checkpoint.aggregate({
			where: { walkId: params.id },
			_max: { sortOrder: true }
		});

		await prisma.checkpoint.create({
			data: {
				walkId: params.id,
				name,
				code: generateCheckpointCode(),
				sortOrder: (max._max.sortOrder ?? 0) + 1
			}
		});

		return { message: 'Checkpoint added' };
	},

	deleteCheckpoint: async ({ request, params, locals }) => {
		await requireAdmin(locals.user?.id);
		const form = await request.formData();
		const checkpointId = String(form.get('checkpointId') ?? '');
		await prisma.checkpoint.deleteMany({
			where: { id: checkpointId, walkId: params.id }
		});
		return { message: 'Checkpoint removed' };
	},

	assign: async ({ request, params, locals }) => {
		await requireAdmin(locals.user?.id);
		const form = await request.formData();
		const userId = String(form.get('userId') ?? '');
		if (!userId) return fail(400, { message: 'Select a user' });

		await prisma.walkAssignment.upsert({
			where: { walkId_userId: { walkId: params.id, userId } },
			create: { walkId: params.id, userId },
			update: {}
		});

		return { message: 'User assigned' };
	},

	unassign: async ({ request, params, locals }) => {
		await requireAdmin(locals.user?.id);
		const form = await request.formData();
		const userId = String(form.get('userId') ?? '');
		await prisma.walkAssignment.deleteMany({
			where: { walkId: params.id, userId }
		});
		return { message: 'Assignment removed' };
	}
};
