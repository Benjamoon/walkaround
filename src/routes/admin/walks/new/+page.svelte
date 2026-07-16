<script lang="ts">
	import { enhance } from '$app/forms';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Textarea } from '$lib/components/ui/textarea';
	let { form } = $props();

	const days = [
		{ value: '1', label: 'Mon' },
		{ value: '2', label: 'Tue' },
		{ value: '3', label: 'Wed' },
		{ value: '4', label: 'Thu' },
		{ value: '5', label: 'Fri' },
		{ value: '6', label: 'Sat' },
		{ value: '0', label: 'Sun' }
	];
</script>

<div class="mx-auto max-w-2xl space-y-6">
	<div>
		<a href="/admin/walks" class="text-muted-foreground text-sm hover:underline">← Walks</a>
		<h1 class="mt-2 text-3xl font-semibold tracking-tight">New walk</h1>
	</div>

	{#if form?.message}
		<p class="bg-destructive/10 text-destructive rounded-lg px-3 py-2 text-sm">{form.message}</p>
	{/if}

	<form method="POST" use:enhance class="space-y-5 rounded-xl border bg-white/70 p-5">
		<div class="space-y-2">
			<Label for="name">Name</Label>
			<Input id="name" name="name" required value={form?.name ?? ''} />
		</div>
		<div class="space-y-2">
			<Label for="description">Description</Label>
			<Textarea id="description" name="description" rows={3} value={form?.description ?? ''} />
		</div>
		<div class="space-y-2">
			<Label for="checkpoints">Checkpoints (one per line)</Label>
			<Textarea
				id="checkpoints"
				name="checkpoints"
				rows={6}
				required
				placeholder={"Main entrance\nLoading bay\nServer room"}
			/>
		</div>
		<div class="grid gap-4 sm:grid-cols-2">
			<label class="flex items-center gap-2 text-sm">
				<input type="checkbox" name="requireOrder" checked class="accent-primary size-4" />
				Must scan in order
			</label>
			<div class="space-y-2">
				<Label for="pauseAllowanceMinutes">Pause allowance (minutes)</Label>
				<Input
					id="pauseAllowanceMinutes"
					name="pauseAllowanceMinutes"
					type="number"
					min="1"
					value="30"
				/>
			</div>
		</div>
		<div class="space-y-2">
			<Label for="accessMode">Access</Label>
			<select
				id="accessMode"
				name="accessMode"
				class="border-input bg-background h-9 w-full rounded-lg border px-3 text-sm"
			>
				<option value="OPEN">Open to any signed-in user</option>
				<option value="ASSIGNED">Assigned users only</option>
			</select>
		</div>
		<div class="space-y-3 rounded-lg border p-3">
			<label class="flex items-center gap-2 text-sm font-medium">
				<input type="checkbox" name="scheduleEnabled" class="accent-primary size-4" />
				Enable schedule (for missed-walk reporting)
			</label>
			<div class="flex flex-wrap gap-3">
				{#each days as day}
					<label class="flex items-center gap-1.5 text-sm">
						<input type="checkbox" name="scheduleDays" value={day.value} class="accent-primary" />
						{day.label}
					</label>
				{/each}
			</div>
			<div class="space-y-2">
				<Label for="scheduleTime">Due time</Label>
				<Input id="scheduleTime" name="scheduleTime" type="time" value="22:00" />
			</div>
		</div>
		<div class="flex justify-end gap-2">
			<Button variant="outline" href="/admin/walks">Cancel</Button>
			<Button type="submit">Create walk</Button>
		</div>
	</form>
</div>
