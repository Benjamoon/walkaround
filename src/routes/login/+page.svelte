<script lang="ts">
	import { enhance } from '$app/forms';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import * as Card from '$lib/components/ui/card';

	let { data, form } = $props();
	let mode = $state<'login' | 'bootstrap'>('login');

	$effect(() => {
		if (data.canBootstrap) mode = 'bootstrap';
	});
</script>

<div class="login-page flex min-h-dvh items-center justify-center px-4 py-10">
	<div class="w-full max-w-md space-y-6">
		<div class="space-y-2 text-center">
			<p class="text-4xl font-semibold tracking-tight sm:text-5xl">Walkaround</p>
			<p class="text-muted-foreground text-sm">
				QR checkpoint walks for security and facility teams.
			</p>
		</div>

		<Card.Root class="border-border/70 bg-background/90 shadow-sm backdrop-blur">
			<Card.Header>
				<Card.Title>{mode === 'bootstrap' ? 'Create admin account' : 'Sign in'}</Card.Title>
				<Card.Description>
					{#if mode === 'bootstrap'}
						First-time setup — this account becomes the admin.
					{:else}
						Use your Walkaround credentials to continue.
					{/if}
				</Card.Description>
			</Card.Header>
			<Card.Content>
				{#if form?.message}
					<p class="bg-destructive/10 text-destructive mb-4 rounded-lg px-3 py-2 text-sm">
						{form.message}
					</p>
				{/if}

				<form
					method="POST"
					action={mode === 'bootstrap' ? '?/bootstrap' : '?/login'}
					use:enhance
					class="space-y-4"
				>
					{#if mode === 'bootstrap'}
						<div class="space-y-2">
							<Label for="name">Name</Label>
							<Input id="name" name="name" value={form?.name ?? ''} required />
						</div>
					{/if}
					<div class="space-y-2">
						<Label for="email">Email</Label>
						<Input
							id="email"
							name="email"
							type="email"
							value={form?.email ?? ''}
							required
							autocomplete="username"
						/>
					</div>
					<div class="space-y-2">
						<Label for="password">Password</Label>
						<Input
							id="password"
							name="password"
							type="password"
							required
							minlength={8}
							autocomplete={mode === 'bootstrap' ? 'new-password' : 'current-password'}
						/>
					</div>
					<Button type="submit" class="w-full">
						{mode === 'bootstrap' ? 'Create admin' : 'Sign in'}
					</Button>
				</form>
			</Card.Content>
		</Card.Root>

		{#if data.canBootstrap && mode === 'login'}
			<p class="text-center text-sm">
				<button class="text-primary underline-offset-4 hover:underline" onclick={() => (mode = 'bootstrap')}>
					Create the first admin account
				</button>
			</p>
		{/if}
	</div>
</div>

<style>
	.login-page {
		background:
			radial-gradient(900px 420px at 20% 0%, oklch(0.9 0.1 130 / 0.55), transparent 55%),
			radial-gradient(700px 360px at 90% 20%, oklch(0.92 0.04 220 / 0.45), transparent 50%),
			linear-gradient(165deg, oklch(0.985 0.01 120), oklch(0.96 0.01 240));
	}
</style>
