<script lang="ts">
	import { enhance } from '$app/forms';
	import { Badge } from '$lib/components/ui/badge';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { format } from 'date-fns';

	let { data, form } = $props();
</script>

<div class="space-y-8">
	<div>
		<h1 class="text-3xl font-semibold tracking-tight">Users</h1>
		<p class="text-muted-foreground mt-1 text-sm">Create walkers and admins. Open signup is disabled.</p>
	</div>

	{#if form?.message}
		<p class="bg-primary/10 rounded-lg px-3 py-2 text-sm">{form.message}</p>
	{/if}

	<form method="POST" action="?/create" use:enhance class="grid gap-3 rounded-xl border bg-white/70 p-5 sm:grid-cols-2">
		<div class="space-y-2">
			<Label for="name">Name</Label>
			<Input id="name" name="name" required />
		</div>
		<div class="space-y-2">
			<Label for="email">Email</Label>
			<Input id="email" name="email" type="email" required />
		</div>
		<div class="space-y-2">
			<Label for="password">Temp password</Label>
			<Input id="password" name="password" type="password" minlength={8} required />
		</div>
		<div class="space-y-2">
			<Label for="role">Role</Label>
			<select id="role" name="role" class="border-input bg-background h-9 w-full rounded-lg border px-3 text-sm">
				<option value="USER">User</option>
				<option value="ADMIN">Admin</option>
			</select>
		</div>
		<div class="sm:col-span-2 flex justify-end">
			<Button type="submit">Create user</Button>
		</div>
	</form>

	<ul class="space-y-2">
		{#each data.users as user}
			<li class="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-white/70 px-4 py-3 text-sm">
				<div>
					<p class="font-medium">{user.name}</p>
					<p class="text-muted-foreground">{user.email}</p>
					<p class="text-muted-foreground text-xs">
						Joined {format(user.createdAt, 'dd MMM yyyy')} · {user._count.walkSessions} sessions
					</p>
				</div>
				<div class="flex items-center gap-2">
					<Badge variant={user.role === 'ADMIN' ? 'default' : 'secondary'}>{user.role}</Badge>
					<form method="POST" action="?/setRole" use:enhance>
						<input type="hidden" name="userId" value={user.id} />
						<input type="hidden" name="role" value={user.role === 'ADMIN' ? 'USER' : 'ADMIN'} />
						<Button type="submit" variant="outline" size="sm">
							Make {user.role === 'ADMIN' ? 'user' : 'admin'}
						</Button>
					</form>
				</div>
			</li>
		{/each}
	</ul>
</div>
