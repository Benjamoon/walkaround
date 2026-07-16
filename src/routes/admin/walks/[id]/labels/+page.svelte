<script lang="ts">
	import { Button } from '$lib/components/ui/button';

	let { data } = $props();

	function printLabels() {
		window.print();
	}
</script>

<div class="space-y-6 print:space-y-0">
	<div class="flex flex-wrap items-end justify-between gap-3 print:hidden">
		<div>
			<a href="/admin/walks/{data.walk.id}" class="text-muted-foreground text-sm hover:underline">
				← {data.walk.name}
			</a>
			<h1 class="mt-2 text-3xl font-semibold tracking-tight">QR labels</h1>
			<p class="text-muted-foreground mt-1 text-sm">
				Stable codes — safe to laminate and leave up long-term.
			</p>
		</div>
		<Button onclick={printLabels}>Print</Button>
	</div>

	<div class="label-grid grid gap-4 sm:grid-cols-2 lg:grid-cols-3 print:grid-cols-2">
		{#each data.labels as label}
			<article class="label-card flex flex-col items-center gap-3 rounded-xl border bg-white p-5 text-center">
				<img src={label.qrDataUrl} alt="QR for {label.name}" class="size-44" />
				<div>
					<p class="text-xs tracking-wide uppercase opacity-60">Walkaround</p>
					<p class="text-lg font-semibold">{label.sortOrder}. {label.name}</p>
					<p class="mt-1 font-mono text-xs tracking-wider">{label.code}</p>
					<p class="text-muted-foreground mt-1 text-xs">{data.walk.name}</p>
				</div>
			</article>
		{/each}
	</div>
</div>

<style>
	@media print {
		:global(header) {
			display: none !important;
		}
		.label-card {
			break-inside: avoid;
		}
	}
</style>
