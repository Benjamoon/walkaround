<script lang="ts">
	import { enhance } from '$app/forms';
	import { Badge } from '$lib/components/ui/badge';
	import { Button } from '$lib/components/ui/button';

	let { data, form } = $props();
</script>

<div class="space-y-6">
	<div>
		<h1 class="text-3xl font-semibold tracking-tight">Your walks</h1>
		<p class="text-muted-foreground mt-1 text-sm">
			Hi {data.user.name}. Start a walk and scan checkpoints with the camera.
		</p>
	</div>

	{#if data.activeSession}
		<div class="border-primary/30 bg-primary/10 rounded-xl border px-4 py-4">
			<p class="font-medium">Walk in progress: {data.activeSession.walk.name}</p>
			<p class="text-muted-foreground mt-1 text-sm">
				{data.activeSession.scans.length}/{data.activeSession.walk.checkpoints.length} scanned ·
				{data.activeSession.status === 'PAUSED' ? 'Paused' : 'Active'}
			</p>
			<Button class="mt-3" href="/app/session/{data.activeSession.id}">Continue</Button>
		</div>
	{/if}

	{#if form?.message}
		<p class="bg-destructive/10 text-destructive rounded-lg px-3 py-2 text-sm">{form.message}</p>
	{/if}

	{#if data.walks.length === 0}
		<p class="text-muted-foreground text-sm">No walks available for you right now.</p>
	{:else}
		<ul class="space-y-3">
			{#each data.walks as walk}
				<li class="rounded-xl border bg-white/70 px-4 py-4">
					<div class="flex flex-wrap items-start justify-between gap-3">
						<div class="space-y-1">
							<p class="text-lg font-medium">{walk.name}</p>
							{#if walk.description}
								<p class="text-muted-foreground text-sm">{walk.description}</p>
							{/if}
							<div class="flex flex-wrap gap-2 pt-1">
								<Badge variant="outline">{walk._count.checkpoints} checkpoints</Badge>
								<Badge variant="outline">{walk.requireOrder ? 'Ordered' : 'Any order'}</Badge>
								{#if walk.scheduleEnabled}
									<Badge variant="secondary">Scheduled {walk.scheduleTime}</Badge>
								{/if}
							</div>
						</div>
						{#if !data.activeSession}
							<form method="POST" action="?/start" use:enhance>
								<input type="hidden" name="walkId" value={walk.id} />
								<Button type="submit">Start</Button>
							</form>
						{/if}
					</div>
				</li>
			{/each}
		</ul>
	{/if}
</div>
