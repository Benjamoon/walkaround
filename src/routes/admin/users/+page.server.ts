import { fail } from '@sveltejs/kit';
import { hashPassword } from 'better-auth/crypto';
import { prisma } from '$lib/server/db';
import { requireAdmin } from '$lib/server/walks';
import type { Actions, PageServerLoad } from './$types';
import type { Role } from '$lib/server/generated/prisma/client';

export const load: PageServerLoad = async ({ locals }) => {
	await requireAdmin(locals.user?.id);
	const users = await prisma.user.findMany({
		orderBy: { createdAt: 'desc' },
		select: {
			id: true,
			name: true,
			email: true,
			role: true,
			createdAt: true,
			_count: { select: { walkSessions: true } }
		}
	});
	return { users };
};

export const actions: Actions = {
	create: async ({ request, locals }) => {
		await requireAdmin(locals.user?.id);
		const form = await request.formData();
		const name = String(form.get('name') ?? '').trim();
		const email = String(form.get('email') ?? '')
			.trim()
			.toLowerCase();
		const password = String(form.get('password') ?? '');
		const role = String(form.get('role') ?? 'USER') as Role;

		if (!name || !email || password.length < 8) {
			return fail(400, { message: 'Name, email, and password (8+) are required' });
		}

		const existing = await prisma.user.findUnique({ where: { email } });
		if (existing) return fail(400, { message: 'Email already in use' });

		const hashed = await hashPassword(password);
		await prisma.user.create({
			data: {
				name,
				email,
				emailVerified: true,
				role: role === 'ADMIN' ? 'ADMIN' : 'USER',
				accounts: {
					create: {
						accountId: email,
						providerId: 'credential',
						password: hashed
					}
				}
			}
		});

		return { message: `Created ${email}` };
	},

	setRole: async ({ request, locals }) => {
		await requireAdmin(locals.user?.id);
		const form = await request.formData();
		const userId = String(form.get('userId') ?? '');
		const role = String(form.get('role') ?? 'USER') as Role;

		if (userId === locals.user?.id) {
			return fail(400, { message: 'You cannot change your own role' });
		}

		await prisma.user.update({
			where: { id: userId },
			data: { role: role === 'ADMIN' ? 'ADMIN' : 'USER' }
		});

		return { message: 'Role updated' };
	}
};
