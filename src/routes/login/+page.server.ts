import { fail, redirect } from '@sveltejs/kit';
import { auth } from '$lib/server/auth';
import { prisma } from '$lib/server/db';
import type { Actions, PageServerLoad } from './$types';
import { APIError } from 'better-auth/api';

export const load: PageServerLoad = async ({ locals }) => {
	if (locals.user) {
		redirect(303, locals.user.role === 'ADMIN' ? '/admin' : '/app');
	}

	const userCount = await prisma.user.count();
	return { canBootstrap: userCount === 0 };
};

export const actions: Actions = {
	login: async ({ request }) => {
		const form = await request.formData();
		const email = String(form.get('email') ?? '').trim();
		const password = String(form.get('password') ?? '');

		if (!email || !password) {
			return fail(400, { message: 'Email and password are required', email, name: '' });
		}

		try {
			await auth.api.signInEmail({
				body: { email, password },
				headers: request.headers
			});
		} catch (e) {
			const message =
				e instanceof APIError ? e.message || 'Invalid credentials' : 'Invalid credentials';
			return fail(400, { message, email, name: '' });
		}

		const user = await prisma.user.findUnique({ where: { email } });
		redirect(303, user?.role === 'ADMIN' ? '/admin' : '/app');
	},

	bootstrap: async ({ request }) => {
		const userCount = await prisma.user.count();
		if (userCount > 0) {
			return fail(400, { message: 'Bootstrap is no longer available', email: '', name: '' });
		}

		const form = await request.formData();
		const name = String(form.get('name') ?? '').trim();
		const email = String(form.get('email') ?? '').trim();
		const password = String(form.get('password') ?? '');

		if (!name || !email || password.length < 8) {
			return fail(400, {
				message: 'Name, email, and password (8+ chars) are required',
				email,
				name
			});
		}

		try {
			await auth.api.signUpEmail({
				body: { name, email, password },
				headers: request.headers
			});
		} catch (e) {
			const message =
				e instanceof APIError ? e.message || 'Could not create account' : 'Could not create account';
			return fail(400, { message, email, name });
		}

		await prisma.user.update({
			where: { email },
			data: { role: 'ADMIN' }
		});

		redirect(303, '/admin');
	}
};
