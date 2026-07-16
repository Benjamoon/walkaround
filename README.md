# Walkaround

QR-code walkaround / guard-tour system built with SvelteKit 5, shadcn-svelte, Better Auth, and Prisma.

## Stack

- **SvelteKit 2** + **Svelte 5** (runes)
- **shadcn-svelte** UI
- **Prisma 7** + **SQLite** locally via LibSQL adapter; **Turso/libsql** in production (Vercel)
- **Better Auth** email/password (admin + walker roles)

## Setup

```bash
bun install
bun run db:migrate
bun run db:seed
bun run dev
```

Demo accounts after seed:

- Admin: `admin@walkaround.local` / `adminadmin`
- Walker: `walker@walkaround.local` / `walkerwalker`

## Production (Vercel + Turso)

Set:

```env
DATABASE_URL="libsql://YOUR_DB.turso.io"
DATABASE_AUTH_TOKEN="..."
BETTER_AUTH_SECRET="long-random-secret"
BETTER_AUTH_URL="https://your-domain.vercel.app"
PUBLIC_APP_URL="https://your-domain.vercel.app"
```

Run migrations against Turso, then deploy.

## Features

- Admin: create walks, ordered/any-order scanning, schedules, assignments, QR label printing, users, reports (CSV/PDF), missed-schedule tracking
- Walker: camera QR scan, pause/resume with admin-configured allowance, signature on completion
