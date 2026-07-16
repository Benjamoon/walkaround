import { fail, isHttpError, isRedirect, redirect } from '@sveltejs/kit';
import { getActiveSessionForUser, listWalksForUser } from '$lib/server/walks';
import { startWalkSession } from '$lib/server/sessions';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const userId = locals.user!.id;
	const [walks, activeSession] = await Promise.all([
		listWalksForUser(userId),
		getActiveSessionForUser(userId)
	]);
	return { walks, activeSession, user: locals.user! };
};

export const actions: Actions = {
	start: async ({ request, locals }) => {
		const form = await request.formData();
		const walkId = String(form.get('walkId') ?? '');
		try {
			const session = await startWalkSession(locals.user!.id, walkId);
			redirect(303, `/app/session/${session.id}`);
		} catch (e) {
			if (isRedirect(e)) throw e;
			if (isHttpError(e)) {
				return fail(e.status, {
					message:
						typeof e.body === 'object' && e.body && 'message' in e.body
							? String(e.body.message)
							: 'Could not start walk'
				});
			}
			return fail(400, { message: 'Could not start walk' });
		}
	}
};
