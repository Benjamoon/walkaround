<script lang="ts">
	import { enhance } from '$app/forms';
	import { Badge } from '$lib/components/ui/badge';
	import { Button } from '$lib/components/ui/button';
	import { format } from 'date-fns';
	import { goto } from '$app/navigation';

	let { data, form } = $props();

	$effect(() => {
		if (form?.csv && form.filename) {
			const blob = new Blob([form.csv], { type: 'text/csv;charset=utf-8' });
			const url = URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = form.filename;
			a.click();
			URL.revokeObjectURL(url);
		}
	});

	function filterWalk(e: Event) {
		const value = (e.currentTarget as HTMLSelectElement).value;
		const params = new URLSearchParams();
		if (value) params.set('walkId', value);
		goto(`/admin/reports?${params.toString()}`);
	}
</script>

<div class="space-y-8">
	<div class="flex flex-wrap items-end justify-between gap-3">
		<div>
			<h1 class="text-3xl font-semibold tracking-tight">Reports</h1>
			<p class="text-muted-foreground mt-1 text-sm">Completed walks, missed schedules, CSV export.</p>
		</div>
		<form method="POST" action="?/exportCsv" use:enhance>
			<input type="hidden" name="walkId" value={data.walkId} />
			<Button type="submit" variant="secondary">Export CSV</Button>
		</form>
	</div>

	<div class="space-y-2">
		<label class="text-sm font-medium" for="walkFilter">Filter by walk</label>
		<select
			id="walkFilter"
			class="border-input bg-background h-9 rounded-lg border px-3 text-sm"
			value={data.walkId}
			onchange={filterWalk}
		>
			<option value="">All walks</option>
			{#each data.walks as walk}
				<option value={walk.id}>{walk.name}</option>
			{/each}
		</select>
	</div>

	<section class="space-y-3">
		<h2 class="text-lg font-medium">Missed schedules (30 days)</h2>
		{#if data.missed.length === 0}
			<p class="text-muted-foreground text-sm">No missed scheduled walks.</p>
		{:else}
			<ul class="space-y-2">
				{#each data.missed as item}
					<li class="flex items-center justify-between rounded-lg border bg-white/60 px-3 py-3 text-sm">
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

	<section class="space-y-3">
		<h2 class="text-lg font-medium">Completed sessions</h2>
		{#if data.sessions.length === 0}
			<p class="text-muted-foreground text-sm">No completions yet.</p>
		{:else}
			<ul class="space-y-2">
				{#each data.sessions as session}
					<li class="rounded-lg border bg-white/60 px-3 py-3 text-sm">
						<div class="flex flex-wrap items-start justify-between gap-3">
							<div>
								<p class="font-medium">{session.walk.name}</p>
								<p class="text-muted-foreground">
									{session.user.name} · {session._count.scans} checkpoints
								</p>
								{#if session.completedAt}
									<p class="text-muted-foreground text-xs">
										{format(session.completedAt, 'dd MMM yyyy HH:mm')}
									</p>
								{/if}
							</div>
							<a class="text-primary hover:underline" href="/admin/reports/{session.id}">
								Details / PDF
							</a>
						</div>
					</li>
				{/each}
			</ul>
		{/if}
	</section>
</div>
