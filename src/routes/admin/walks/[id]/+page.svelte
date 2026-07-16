<script lang="ts">
	import { enhance } from '$app/forms';
	import { Badge } from '$lib/components/ui/badge';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Textarea } from '$lib/components/ui/textarea';

	let { data, form } = $props();

	const days = [
		{ value: '1', label: 'Mon' },
		{ value: '2', label: 'Tue' },
		{ value: '3', label: 'Wed' },
		{ value: '4', label: 'Thu' },
		{ value: '5', label: 'Fri' },
		{ value: '6', label: 'Sat' },
		{ value: '0', label: 'Sun' }
	];

	let scheduleDaySet = $derived(new Set(data.walk.scheduleDays.split(',').filter(Boolean)));
	let assignedIds = $derived(new Set(data.walk.assignments.map((a) => a.userId)));
</script>

<div class="space-y-8">
	<div class="flex flex-wrap items-start justify-between gap-3">
		<div>
			<a href="/admin/walks" class="text-muted-foreground text-sm hover:underline">← Walks</a>
			<h1 class="mt-2 text-3xl font-semibold tracking-tight">{data.walk.name}</h1>
			<div class="mt-2 flex flex-wrap gap-2">
				<Badge variant="outline">{data.walk.requireOrder ? 'Ordered' : 'Any order'}</Badge>
				<Badge variant="outline">{data.walk.accessMode === 'OPEN' ? 'Open' : 'Assigned'}</Badge>
				{#if !data.walk.active}<Badge variant="secondary">Inactive</Badge>{/if}
			</div>
		</div>
		<Button href="/admin/walks/{data.walk.id}/labels">Print QR labels</Button>
	</div>

	{#if form?.message}
		<p class="bg-primary/10 text-foreground rounded-lg px-3 py-2 text-sm">{form.message}</p>
	{/if}

	<form method="POST" action="?/update" use:enhance class="space-y-4 rounded-xl border bg-white/70 p-5">
		<div class="space-y-2">
			<Label for="name">Name</Label>
			<Input id="name" name="name" value={data.walk.name} required />
		</div>
		<div class="space-y-2">
			<Label for="description">Description</Label>
			<Textarea id="description" name="description" rows={3} value={data.walk.description ?? ''} />
		</div>
		<div class="grid gap-4 sm:grid-cols-2">
			<label class="flex items-center gap-2 text-sm">
				<input
					type="checkbox"
					name="requireOrder"
					checked={data.walk.requireOrder}
					class="accent-primary size-4"
				/>
				Must scan in order
			</label>
			<label class="flex items-center gap-2 text-sm">
				<input type="checkbox" name="active" checked={data.walk.active} class="accent-primary size-4" />
				Active
			</label>
			<div class="space-y-2">
				<Label for="pauseAllowanceMinutes">Pause allowance (minutes)</Label>
				<Input
					id="pauseAllowanceMinutes"
					name="pauseAllowanceMinutes"
					type="number"
					min="1"
					value={data.walk.pauseAllowanceMinutes}
				/>
			</div>
			<div class="space-y-2">
				<Label for="accessMode">Access</Label>
				<select
					id="accessMode"
					name="accessMode"
					class="border-input bg-background h-9 w-full rounded-lg border px-3 text-sm"
					value={data.walk.accessMode}
				>
					<option value="OPEN">Open to any signed-in user</option>
					<option value="ASSIGNED">Assigned users only</option>
				</select>
			</div>
		</div>
		<div class="space-y-3 rounded-lg border p-3">
			<label class="flex items-center gap-2 text-sm font-medium">
				<input
					type="checkbox"
					name="scheduleEnabled"
					checked={data.walk.scheduleEnabled}
					class="accent-primary size-4"
				/>
				Schedule enabled
			</label>
			<div class="flex flex-wrap gap-3">
				{#each days as day}
					<label class="flex items-center gap-1.5 text-sm">
						<input
							type="checkbox"
							name="scheduleDays"
							value={day.value}
							checked={scheduleDaySet.has(day.value)}
							class="accent-primary"
						/>
						{day.label}
					</label>
				{/each}
			</div>
			<div class="space-y-2">
				<Label for="scheduleTime">Due time</Label>
				<Input id="scheduleTime" name="scheduleTime" type="time" value={data.walk.scheduleTime} />
			</div>
		</div>
		<div class="flex justify-end">
			<Button type="submit">Save changes</Button>
		</div>
	</form>

	<section class="space-y-3">
		<h2 class="text-lg font-medium">Checkpoints</h2>
		<ul class="space-y-2">
			{#each data.walk.checkpoints as cp}
				<li class="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-white/60 px-3 py-3 text-sm">
					<div>
						<p class="font-medium">{cp.sortOrder}. {cp.name}</p>
						<p class="text-muted-foreground font-mono text-xs">{cp.code}</p>
					</div>
					<form method="POST" action="?/deleteCheckpoint" use:enhance>
						<input type="hidden" name="checkpointId" value={cp.id} />
						<Button type="submit" variant="ghost" size="sm">Remove</Button>
					</form>
				</li>
			{/each}
		</ul>
		<form method="POST" action="?/addCheckpoint" use:enhance class="flex gap-2">
			<Input name="checkpointName" placeholder="New checkpoint name" required />
			<Button type="submit" variant="secondary">Add</Button>
		</form>
	</section>

	{#if data.walk.accessMode === 'ASSIGNED'}
		<section class="space-y-3">
			<h2 class="text-lg font-medium">Assignments</h2>
			<ul class="space-y-2">
				{#each data.walk.assignments as assignment}
					<li class="flex items-center justify-between rounded-lg border bg-white/60 px-3 py-3 text-sm">
						<span>{assignment.user.name} · {assignment.user.email}</span>
						<form method="POST" action="?/unassign" use:enhance>
							<input type="hidden" name="userId" value={assignment.userId} />
							<Button type="submit" variant="ghost" size="sm">Remove</Button>
						</form>
					</li>
				{/each}
			</ul>
			<form method="POST" action="?/assign" use:enhance class="flex gap-2">
				<select name="userId" class="border-input bg-background h-9 flex-1 rounded-lg border px-3 text-sm" required>
					<option value="">Assign a user…</option>
					{#each data.users.filter((u) => !assignedIds.has(u.id)) as user}
						<option value={user.id}>{user.name} ({user.email})</option>
					{/each}
				</select>
				<Button type="submit" variant="secondary">Assign</Button>
			</form>
		</section>
	{/if}
</div>
