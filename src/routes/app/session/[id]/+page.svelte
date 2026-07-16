<script lang="ts">
	import { enhance } from '$app/forms';
	import { tick } from 'svelte';
	import { Badge } from '$lib/components/ui/badge';
	import { Button } from '$lib/components/ui/button';
	import { Textarea } from '$lib/components/ui/textarea';
	import QrScanner from '$lib/components/QrScanner.svelte';
	import SignaturePad from '$lib/components/SignaturePad.svelte';
	import { toast } from 'svelte-sonner';

	let { data, form } = $props();

	let signatureData = $state<string | null>(null);
	let notes = $state('');
	let scanForm: HTMLFormElement | undefined = $state();
	let scanPayload = $state('');

	let scannedIds = $derived(new Set(data.session.scans.map((s) => s.checkpointId)));
	let progress = $derived(
		`${scannedIds.size}/${data.session.walk.checkpoints.length}`
	);
	let allDone = $derived(
		data.session.walk.checkpoints.every((c) => scannedIds.has(c.id))
	);
	let nextCheckpoint = $derived(
		data.session.walk.checkpoints.find((c) => !scannedIds.has(c.id))
	);
	let paused = $derived(data.session.status === 'PAUSED');
	let expired = $derived(data.session.status === 'EXPIRED');

	$effect(() => {
		if (form?.message) {
			if (form.message.toLowerCase().includes('scanned') || form.message.includes('resumed') || form.message.includes('paused')) {
				toast.success(form.message);
			} else {
				toast.error(form.message);
			}
		}
	});

	async function handleScan(value: string) {
		scanPayload = value;
		await tick();
		scanForm?.requestSubmit();
	}
</script>

<div class="mx-auto max-w-xl space-y-6">
	<div>
		<a href="/app" class="text-muted-foreground text-sm hover:underline">← Walks</a>
		<h1 class="mt-2 text-3xl font-semibold tracking-tight">{data.session.walk.name}</h1>
		<div class="mt-2 flex flex-wrap items-center gap-2">
			<Badge>{progress} scanned</Badge>
			<Badge variant="outline">{data.session.walk.requireOrder ? 'Ordered' : 'Any order'}</Badge>
			{#if paused}<Badge variant="secondary">Paused</Badge>{/if}
			{#if expired}<Badge variant="destructive">Expired</Badge>{/if}
		</div>
	</div>

	{#if expired}
		<div class="bg-destructive/10 text-destructive rounded-xl px-4 py-4 text-sm">
			Pause allowance exceeded. This walk has expired — start a new one from the walks list.
		</div>
	{:else if !allDone}
		<section class="space-y-3">
			{#if data.session.walk.requireOrder && nextCheckpoint}
				<p class="text-sm">
					Next checkpoint:
					<span class="font-medium">{nextCheckpoint.sortOrder}. {nextCheckpoint.name}</span>
				</p>
			{:else}
				<p class="text-muted-foreground text-sm">Scan any remaining checkpoint.</p>
			{/if}

			{#if paused}
				<p class="bg-muted rounded-lg px-3 py-2 text-sm">
					Walk is paused. Resume before scanning. Allowance:
					{data.session.walk.pauseAllowanceMinutes} minutes.
				</p>
			{:else}
				<QrScanner onScan={handleScan} disabled={paused || expired} />
			{/if}

			<form
				bind:this={scanForm}
				method="POST"
				action="?/scan"
				use:enhance={() => {
					return async ({ update }) => {
						await update({ reset: false });
						scanPayload = '';
					};
				}}
				class="hidden"
			>
				<input type="hidden" name="payload" value={scanPayload} />
			</form>
		</section>
	{:else}
		<section class="space-y-4 rounded-xl border bg-white/70 p-5">
			<div>
				<h2 class="text-lg font-medium">Complete walk</h2>
				<p class="text-muted-foreground text-sm">Sign below to confirm you finished the round.</p>
			</div>
			<SignaturePad onChange={(v) => (signatureData = v)} />
			<Textarea bind:value={notes} name="notes" placeholder="Optional notes" rows={3} />
			<form
				method="POST"
				action="?/complete"
				use:enhance
				class="flex justify-end"
			>
				<input type="hidden" name="signatureData" value={signatureData ?? ''} />
				<input type="hidden" name="notes" value={notes} />
				<Button type="submit" disabled={!signatureData}>Submit with signature</Button>
			</form>
		</section>
	{/if}

	<section class="space-y-2">
		<h2 class="text-lg font-medium">Checkpoints</h2>
		<ul class="space-y-2">
			{#each data.session.walk.checkpoints as cp}
				{@const done = scannedIds.has(cp.id)}
				<li
					class="flex items-center justify-between rounded-lg border px-3 py-3 text-sm {done
						? 'border-primary/30 bg-primary/10'
						: 'bg-white/60'}"
				>
					<span>{cp.sortOrder}. {cp.name}</span>
					<span class="text-muted-foreground text-xs">{done ? 'Scanned' : 'Pending'}</span>
				</li>
			{/each}
		</ul>
	</section>

	{#if !expired && !allDone}
		<div class="flex flex-wrap gap-2">
			{#if paused}
				<form method="POST" action="?/resume" use:enhance>
					<Button type="submit">Resume</Button>
				</form>
			{:else}
				<form method="POST" action="?/pause" use:enhance>
					<Button type="submit" variant="secondary">Pause</Button>
				</form>
			{/if}
			<form method="POST" action="?/cancel" use:enhance>
				<Button type="submit" variant="ghost">Cancel walk</Button>
			</form>
		</div>
	{/if}
</div>
