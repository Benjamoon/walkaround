import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { getRequestEvent } from '$app/server';
import { env } from '$env/dynamic/private';
import { prisma } from '$lib/server/db';

export const auth = betterAuth({
	database: prismaAdapter(prisma, { provider: 'sqlite' }),
	secret: env.BETTER_AUTH_SECRET,
	baseURL: env.BETTER_AUTH_URL,
	trustedOrigins: [
		env.BETTER_AUTH_URL,
		env.PUBLIC_APP_URL,
		'http://localhost:5173',
		'http://127.0.0.1:5173'
	].filter((v): v is string => Boolean(v)),
	emailAndPassword: {
		enabled: true,
		minPasswordLength: 8
	},
	user: {
		additionalFields: {
			role: {
				type: 'string',
				required: true,
				defaultValue: 'USER',
				input: false
			}
		}
	},
	plugins: [sveltekitCookies(getRequestEvent)]
});

export type SessionUser = {
	id: string;
	name: string;
	email: string;
	role: 'ADMIN' | 'USER';
	image?: string | null;
};
