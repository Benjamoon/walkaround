import { fail, redirect } from '@sveltejs/kit';
import { createWalk } from '$lib/server/walks';
import type { Actions, PageServerLoad } from './$types';
import type { AccessMode } from '$lib/server/generated/prisma/client';

export const load: PageServerLoad = async () => {
	return {};
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		if (!locals.user || locals.user.role !== 'ADMIN') {
			return fail(403, { message: 'Admin required', name: '', description: '', checkpointsRaw: '' });
		}

		const form = await request.formData();
		const name = String(form.get('name') ?? '').trim();
		const description = String(form.get('description') ?? '').trim();
		const requireOrder = form.get('requireOrder') === 'on';
		const pauseAllowanceMinutes = Number(form.get('pauseAllowanceMinutes') ?? 30);
		const accessMode = String(form.get('accessMode') ?? 'OPEN') as AccessMode;
		const scheduleEnabled = form.get('scheduleEnabled') === 'on';
		const scheduleDays = form.getAll('scheduleDays').map(String).join(',');
		const scheduleTime = String(form.get('scheduleTime') ?? '09:00');
		const checkpointsRaw = String(form.get('checkpoints') ?? '');
		const checkpointNames = checkpointsRaw
			.split('\n')
			.map((l) => l.trim())
			.filter(Boolean);

		if (!name) return fail(400, { message: 'Name is required', name, description, checkpointsRaw });
		if (checkpointNames.length === 0) {
			return fail(400, {
				message: 'Add at least one checkpoint (one per line)',
				name,
				description,
				checkpointsRaw
			});
		}
		if (!Number.isFinite(pauseAllowanceMinutes) || pauseAllowanceMinutes < 1) {
			return fail(400, {
				message: 'Pause allowance must be at least 1 minute',
				name,
				description,
				checkpointsRaw
			});
		}

		const walk = await createWalk(
			locals.user.id,
			{
				name,
				description: description || undefined,
				requireOrder,
				pauseAllowanceMinutes,
				accessMode: accessMode === 'ASSIGNED' ? 'ASSIGNED' : 'OPEN',
				active: true,
				scheduleEnabled,
				scheduleDays,
				scheduleTime
			},
			checkpointNames
		);

		redirect(303, `/admin/walks/${walk.id}`);
	}
};
