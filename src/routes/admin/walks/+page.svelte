<script lang="ts">
	import { Badge } from '$lib/components/ui/badge';
	import { Button } from '$lib/components/ui/button';

	let { data } = $props();
</script>

<div class="space-y-6">
	<div class="flex flex-wrap items-end justify-between gap-3">
		<div>
			<h1 class="text-3xl font-semibold tracking-tight">Walks</h1>
			<p class="text-muted-foreground mt-1 text-sm">Create routes, print QR labels, assign walkers.</p>
		</div>
		<Button href="/admin/walks/new">New walk</Button>
	</div>

	{#if data.walks.length === 0}
		<p class="text-muted-foreground text-sm">No walks yet.</p>
	{:else}
		<ul class="space-y-2">
			{#each data.walks as walk}
				<li class="border-border/70 rounded-xl border bg-white/70 px-4 py-4">
					<div class="flex flex-wrap items-start justify-between gap-3">
						<div class="space-y-1">
							<a href="/admin/walks/{walk.id}" class="text-lg font-medium hover:underline">
								{walk.name}
							</a>
							<p class="text-muted-foreground text-sm">
								{walk._count.checkpoints} checkpoints ·
								{walk.requireOrder ? 'ordered' : 'any order'} ·
								{walk.accessMode === 'OPEN' ? 'open' : 'assigned'}
							</p>
						</div>
						<div class="flex items-center gap-2">
							{#if !walk.active}
								<Badge variant="secondary">Inactive</Badge>
							{/if}
							{#if walk.scheduleEnabled}
								<Badge variant="outline">Scheduled</Badge>
							{/if}
							<a class="text-primary text-sm hover:underline" href="/admin/walks/{walk.id}/labels">
								Labels
							</a>
						</div>
					</div>
				</li>
			{/each}
		</ul>
	{/if}
</div>
