<script lang="ts">
	import { onMount } from 'svelte';
	import SignaturePadLib from 'signature_pad';
	import { Button } from '$lib/components/ui/button';

	let {
		onChange
	}: {
		onChange: (dataUrl: string | null) => void;
	} = $props();

	let canvas: HTMLCanvasElement | undefined = $state();
	let pad: SignaturePadLib | null = null;

	function resize() {
		if (!canvas || !pad) return;
		const ratio = Math.max(window.devicePixelRatio || 1, 1);
		const width = canvas.offsetWidth;
		const height = canvas.offsetHeight;
		canvas.width = width * ratio;
		canvas.height = height * ratio;
		const ctx = canvas.getContext('2d');
		ctx?.scale(ratio, ratio);
		pad.clear();
		onChange(null);
	}

	onMount(() => {
		if (!canvas) return;
		pad = new SignaturePadLib(canvas, {
			backgroundColor: 'rgb(255,255,255)',
			penColor: 'rgb(20,20,20)'
		});
		pad.addEventListener('endStroke', () => {
			onChange(pad?.isEmpty() ? null : (pad?.toDataURL('image/png') ?? null));
		});
		resize();
		window.addEventListener('resize', resize);
		return () => window.removeEventListener('resize', resize);
	});

	function clear() {
		pad?.clear();
		onChange(null);
	}
</script>

<div class="space-y-2">
	<canvas
		bind:this={canvas}
		class="border-border h-40 w-full touch-none rounded-xl border bg-white"
	></canvas>
	<div class="flex justify-end">
		<Button type="button" variant="ghost" size="sm" onclick={clear}>Clear signature</Button>
	</div>
</div>
