import { error, fail, redirect } from '@sveltejs/kit';
import { prisma } from '$lib/server/db';
import { expireSessionIfNeeded } from '$lib/server/walks';
import {
	cancelSession,
	completeSession,
	pauseSession,
	resumeSession,
	scanCheckpoint
} from '$lib/server/sessions';
import type { Actions, PageServerLoad } from './$types';
import { isHttpError, isRedirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ params, locals }) => {
	const found = await prisma.walkSession.findUnique({
		where: { id: params.id },
		include: {
			walk: { include: { checkpoints: { orderBy: { sortOrder: 'asc' } } } },
			scans: { include: { checkpoint: true }, orderBy: { scannedAt: 'asc' } }
		}
	});

	if (!found || found.userId !== locals.user!.id) error(404, 'Session not found');

	const expired = await expireSessionIfNeeded(found.id);
	const session = expired ? { ...found, status: 'EXPIRED' as const } : found;

	if (session.status === 'COMPLETED') {
		redirect(303, '/app/history');
	}

	return { session };
};

function actionError(e: unknown) {
	if (isRedirect(e)) throw e;
	if (isHttpError(e)) {
		const body = e.body as { message?: string } | string;
		const message =
			typeof body === 'string' ? body : (body.message ?? 'Something went wrong');
		return fail(e.status, { message });
	}
	const message = e instanceof Error ? e.message : 'Something went wrong';
	return fail(400, { message });
}

export const actions: Actions = {
	scan: async ({ request, params, locals }) => {
		const form = await request.formData();
		const payload = String(form.get('payload') ?? '');
		try {
			await scanCheckpoint(locals.user!.id, params.id, payload);
			return { message: 'Checkpoint scanned' };
		} catch (e) {
			return actionError(e);
		}
	},

	pause: async ({ params, locals }) => {
		try {
			await pauseSession(locals.user!.id, params.id);
			return { message: 'Walk paused' };
		} catch (e) {
			return actionError(e);
		}
	},

	resume: async ({ params, locals }) => {
		try {
			await resumeSession(locals.user!.id, params.id);
			return { message: 'Walk resumed' };
		} catch (e) {
			return actionError(e);
		}
	},

	cancel: async ({ params, locals }) => {
		try {
			await cancelSession(locals.user!.id, params.id);
			redirect(303, '/app');
		} catch (e) {
			return actionError(e);
		}
	},

	complete: async ({ request, params, locals }) => {
		const form = await request.formData();
		const signatureData = String(form.get('signatureData') ?? '');
		const notes = String(form.get('notes') ?? '');
		try {
			await completeSession(locals.user!.id, params.id, signatureData, notes);
			redirect(303, '/app/history');
		} catch (e) {
			return actionError(e);
		}
	}
};
