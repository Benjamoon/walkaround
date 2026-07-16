import { error } from '@sveltejs/kit';
import QRCode from 'qrcode';
import { prisma } from '$lib/server/db';
import { checkpointQrPayload } from '$lib/server/qr';
import { requireAdmin } from '$lib/server/walks';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
	await requireAdmin(locals.user?.id);

	const walk = await prisma.walk.findUnique({
		where: { id: params.id },
		include: { checkpoints: { orderBy: { sortOrder: 'asc' } } }
	});
	if (!walk) error(404, 'Walk not found');

	const labels = await Promise.all(
		walk.checkpoints.map(async (cp) => ({
			id: cp.id,
			name: cp.name,
			code: cp.code,
			sortOrder: cp.sortOrder,
			qrDataUrl: await QRCode.toDataURL(checkpointQrPayload(cp.code), {
				margin: 1,
				width: 280,
				errorCorrectionLevel: 'M'
			})
		}))
	);

	return { walk: { id: walk.id, name: walk.name }, labels };
};
