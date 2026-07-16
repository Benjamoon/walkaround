<script lang="ts">
	import { page } from '$app/state';
	import { Button } from '$lib/components/ui/button';
	import { authClient } from '$lib/auth-client';
	import { goto } from '$app/navigation';

	let {
		title = 'Walkaround',
		nav = [] as { href: string; label: string }[],
		children
	}: {
		title?: string;
		nav?: { href: string; label: string }[];
		children: import('svelte').Snippet;
	} = $props();

	async function signOut() {
		await authClient.signOut();
		goto('/login');
	}
</script>

<div class="app-shell min-h-dvh">
	<header class="border-border/80 bg-background/85 sticky top-0 z-40 border-b backdrop-blur-md">
		<div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
			<a href="/" class="font-semibold tracking-tight">{title}</a>
			<nav class="flex flex-wrap items-center gap-1">
				{#each nav as item}
					<a
						href={item.href}
						class="rounded-md px-3 py-1.5 text-sm transition-colors {page.url.pathname ===
							item.href || page.url.pathname.startsWith(item.href + '/')
							? 'bg-primary/15 text-foreground'
							: 'text-muted-foreground hover:text-foreground'}"
					>
						{item.label}
					</a>
				{/each}
				<Button variant="ghost" size="sm" onclick={signOut}>Sign out</Button>
			</nav>
		</div>
	</header>
	<main class="mx-auto w-full max-w-6xl px-4 py-6">
		{@render children()}
	</main>
</div>

<style>
	.app-shell {
		background:
			radial-gradient(1200px 500px at 10% -10%, oklch(0.92 0.08 130 / 0.45), transparent 60%),
			radial-gradient(900px 400px at 100% 0%, oklch(0.93 0.03 220 / 0.5), transparent 50%),
			linear-gradient(180deg, oklch(0.99 0.01 120), oklch(0.97 0.005 240));
	}
</style>
