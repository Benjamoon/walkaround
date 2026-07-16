<script lang="ts">
	import { Badge } from '$lib/components/ui/badge';
	import * as Card from '$lib/components/ui/card';
	import { format } from 'date-fns';

	let { data } = $props();
</script>

<div class="space-y-8">
	<div>
		<h1 class="text-3xl font-semibold tracking-tight">Dashboard</h1>
		<p class="text-muted-foreground mt-1 text-sm">Overview of walks, activity, and missed schedules.</p>
	</div>

	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
		{#each [
			{ label: 'Active walks', value: data.stats.walkCount },
			{ label: 'Users', value: data.stats.userCount },
			{ label: 'Live sessions', value: data.stats.activeSessions },
			{ label: 'Missed (7d)', value: data.stats.missedCount }
		] as stat}
			<div class="border-border/70 rounded-xl border bg-white/70 px-4 py-5 backdrop-blur">
				<p class="text-muted-foreground text-sm">{stat.label}</p>
				<p class="mt-2 text-3xl font-semibold tracking-tight">{stat.value}</p>
			</div>
		{/each}
	</div>

	<div class="grid gap-6 lg:grid-cols-2">
		<section class="space-y-3">
			<div class="flex items-center justify-between">
				<h2 class="text-lg font-medium">Recent completions</h2>
				<a href="/admin/reports" class="text-primary text-sm hover:underline">View all</a>
			</div>
			{#if data.recent.length === 0}
				<p class="text-muted-foreground text-sm">No completed walks yet.</p>
			{:else}
				<ul class="space-y-2">
					{#each data.recent as session}
						<li class="border-border/70 rounded-lg border bg-white/60 px-3 py-3 text-sm">
							<div class="flex items-start justify-between gap-3">
								<div>
									<p class="font-medium">{session.walk.name}</p>
									<p class="text-muted-foreground">
										{session.user.name} · {session._count.scans} checkpoints
									</p>
								</div>
								<a class="text-primary shrink-0 hover:underline" href="/admin/reports/{session.id}">
									Open
								</a>
							</div>
							{#if session.completedAt}
								<p class="text-muted-foreground mt-1 text-xs">
									{format(session.completedAt, 'dd MMM yyyy HH:mm')}
								</p>
							{/if}
						</li>
					{/each}
				</ul>
			{/if}
		</section>

		<section class="space-y-3">
			<div class="flex items-center justify-between">
				<h2 class="text-lg font-medium">Missed schedules</h2>
				<a href="/admin/reports" class="text-primary text-sm hover:underline">Reports</a>
			</div>
			{#if data.missed.length === 0}
				<p class="text-muted-foreground text-sm">No missed scheduled walks in the last 7 days.</p>
			{:else}
				<ul class="space-y-2">
					{#each data.missed as item}
						<li class="border-border/70 flex items-center justify-between gap-3 rounded-lg border bg-white/60 px-3 py-3 text-sm">
							<div>
								<p class="font-medium">{item.walkName}</p>
								<p class="text-muted-foreground">{item.date} · due {item.scheduleTime}</p>
							</div>
							<Badge variant="destructive">Missed</Badge>
						</li>
					{/each}
				</ul>
			{/if}
		</section>
	</div>

	<Card.Root class="border-border/70 bg-white/70">
		<Card.Header>
			<Card.Title>Quick links</Card.Title>
		</Card.Header>
		<Card.Content class="flex flex-wrap gap-3 text-sm">
			<a class="bg-primary text-primary-foreground rounded-lg px-3 py-2" href="/admin/walks/new">
				Create walk
			</a>
			<a class="border-border rounded-lg border px-3 py-2" href="/admin/users">Manage users</a>
			<a class="border-border rounded-lg border px-3 py-2" href="/app">Open walker app</a>
		</Card.Content>
	</Card.Root>
</div>
