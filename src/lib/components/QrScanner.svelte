<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';

	let {
		onScan,
		disabled = false
	}: {
		onScan: (value: string) => void | Promise<void>;
		disabled?: boolean;
	} = $props();

	let scannerEl: HTMLDivElement | undefined = $state();
	let scanner: Html5Qrcode | null = null;
	let cameraError = $state('');
	let manual = $state('');
	let busy = $state(false);
	const regionId = `qr-reader-${Math.random().toString(36).slice(2)}`;

	onMount(async () => {
		if (!scannerEl) return;
		scanner = new Html5Qrcode(regionId, {
			formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
			verbose: false
		});

		try {
			await scanner.start(
				{ facingMode: 'environment' },
				{ fps: 8, qrbox: { width: 240, height: 240 } },
				async (decoded) => {
					if (busy || disabled) return;
					busy = true;
					try {
						await onScan(decoded);
					} finally {
						setTimeout(() => {
							busy = false;
						}, 1200);
					}
				},
				() => {}
			);
		} catch (e) {
			cameraError = e instanceof Error ? e.message : 'Camera unavailable';
		}
	});

	onDestroy(async () => {
		if (scanner?.isScanning) {
			await scanner.stop().catch(() => {});
		}
		scanner?.clear();
	});

	async function submitManual(e: Event) {
		e.preventDefault();
		if (!manual.trim() || disabled) return;
		await onScan(manual.trim());
		manual = '';
	}
</script>

<div class="space-y-3">
	<div
		id={regionId}
		bind:this={scannerEl}
		class="border-border bg-muted/40 overflow-hidden rounded-xl border"
	></div>

	{#if cameraError}
		<p class="text-muted-foreground text-sm">
			Camera unavailable ({cameraError}). Enter a code manually below.
		</p>
	{/if}

	<form class="flex gap-2" onsubmit={submitManual}>
		<Input bind:value={manual} placeholder="Or paste checkpoint code" {disabled} />
		<Button type="submit" variant="secondary" {disabled}>Add</Button>
	</form>
</div>
