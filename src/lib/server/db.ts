import path from 'node:path';
import { env } from '$env/dynamic/private';
import { PrismaLibSql } from '@prisma/adapter-libsql';
import { PrismaClient } from '$lib/server/generated/prisma/client';

function resolveDatabaseUrl(url: string) {
	if (url.startsWith('file:')) {
		const filePath = url.slice('file:'.length);
		if (path.isAbsolute(filePath)) return url;
		return `file:${path.resolve(process.cwd(), filePath)}`;
	}
	return url;
}

function createPrismaClient() {
	const rawUrl = env.DATABASE_URL ?? 'file:./prisma/dev.db';
	const url = resolveDatabaseUrl(rawUrl);
	const authToken = env.DATABASE_AUTH_TOKEN;

	const adapter = new PrismaLibSql(
		authToken ? { url, authToken } : { url }
	);

	return new PrismaClient({ adapter });
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
	globalForPrisma.prisma = prisma;
}
