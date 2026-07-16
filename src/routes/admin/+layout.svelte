<script lang="ts">
	import AppShell from '$lib/components/AppShell.svelte';

	let { children } = $props();

	const nav = [
		{ href: '/admin', label: 'Dashboard' },
		{ href: '/admin/walks', label: 'Walks' },
		{ href: '/admin/users', label: 'Users' },
		{ href: '/admin/reports', label: 'Reports' }
	];
</script>

<AppShell title="Walkaround Admin" {nav}>
	{@render children()}
</AppShell>
