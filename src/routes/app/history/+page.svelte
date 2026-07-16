<script lang="ts">
	import { format } from 'date-fns';

	let { data } = $props();
</script>

<div class="space-y-6">
	<div>
		<h1 class="text-3xl font-semibold tracking-tight">History</h1>
		<p class="text-muted-foreground mt-1 text-sm">Your completed walkarounds.</p>
	</div>

	{#if data.sessions.length === 0}
		<p class="text-muted-foreground text-sm">No completed walks yet.</p>
	{:else}
		<ul class="space-y-2">
			{#each data.sessions as session}
				<li class="rounded-xl border bg-white/70 px-4 py-4 text-sm">
					<p class="text-lg font-medium">{session.walk.name}</p>
					<p class="text-muted-foreground">
						{session._count.scans} checkpoints
						{#if session.completedAt}
							· {format(session.completedAt, 'dd MMM yyyy HH:mm')}
						{/if}
					</p>
				</li>
			{/each}
		</ul>
	{/if}
</div>
