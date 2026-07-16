import 'dotenv/config';
import { PrismaLibSql } from '@prisma/adapter-libsql';
import { PrismaClient } from '../src/lib/server/generated/prisma/client';
import { hashPassword } from 'better-auth/crypto';
import { customAlphabet } from 'nanoid';

const checkpointCode = customAlphabet('23456789ABCDEFGHJKLMNPQRSTUVWXYZ', 10);

const url = process.env.DATABASE_URL ?? 'file:./prisma/dev.db';
const adapter = new PrismaLibSql({
	url: url.startsWith('file:') || url.startsWith('libsql:') ? url : `file:${url}`
});
const prisma = new PrismaClient({ adapter });

async function main() {
	const existing = await prisma.user.findFirst({ where: { email: 'admin@walkaround.local' } });
	if (existing) {
		console.log('Seed skipped — admin already exists');
		return;
	}

	const password = await hashPassword('adminadmin');
	const admin = await prisma.user.create({
		data: {
			name: 'Admin',
			email: 'admin@walkaround.local',
			emailVerified: true,
			role: 'ADMIN',
			accounts: {
				create: {
					accountId: 'admin@walkaround.local',
					providerId: 'credential',
					password
				}
			}
		}
	});

	const walkerPassword = await hashPassword('walkerwalker');
	const walker = await prisma.user.create({
		data: {
			name: 'Demo Walker',
			email: 'walker@walkaround.local',
			emailVerified: true,
			role: 'USER',
			accounts: {
				create: {
					accountId: 'walker@walkaround.local',
					providerId: 'credential',
					password: walkerPassword
				}
			}
		}
	});

	await prisma.walk.create({
		data: {
			name: 'Night security round',
			description: 'Demo ordered walkaround with three checkpoints.',
			requireOrder: true,
			pauseAllowanceMinutes: 30,
			accessMode: 'OPEN',
			scheduleEnabled: true,
			scheduleDays: '1,2,3,4,5',
			scheduleTime: '22:00',
			createdById: admin.id,
			checkpoints: {
				create: [
					{ name: 'Main entrance', code: checkpointCode(), sortOrder: 1 },
					{ name: 'Loading bay', code: checkpointCode(), sortOrder: 2 },
					{ name: 'Server room', code: checkpointCode(), sortOrder: 3 }
				]
			}
		}
	});

	await prisma.walk.create({
		data: {
			name: 'Fire extinguisher check',
			description: 'Any-order demo walk assigned to the demo walker.',
			requireOrder: false,
			pauseAllowanceMinutes: 60,
			accessMode: 'ASSIGNED',
			createdById: admin.id,
			checkpoints: {
				create: [
					{ name: 'Floor 1 extinguisher', code: checkpointCode(), sortOrder: 1 },
					{ name: 'Floor 2 extinguisher', code: checkpointCode(), sortOrder: 2 }
				]
			},
			assignments: {
				create: { userId: walker.id }
			}
		}
	});

	console.log('Seeded admin@walkaround.local / adminadmin');
	console.log('Seeded walker@walkaround.local / walkerwalker');
}

main()
	.catch((e) => {
		console.error(e);
		process.exit(1);
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
