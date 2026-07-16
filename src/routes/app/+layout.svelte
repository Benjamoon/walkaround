<script lang="ts">
	import AppShell from '$lib/components/AppShell.svelte';

	let { data, children } = $props();

	const nav = $derived([
		{ href: '/app', label: 'Walks' },
		{ href: '/app/history', label: 'History' },
		...(data.user.role === 'ADMIN' ? [{ href: '/admin', label: 'Admin' }] : [])
	]);
</script>

<AppShell title="Walkaround" {nav}>
	{@render children()}
</AppShell>
