<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { format, formatDistanceStrict } from 'date-fns';
	import { jsPDF } from 'jspdf';

	let { data } = $props();

	function exportPdf() {
		const s = data.session;
		const doc = new jsPDF();
		let y = 16;
		doc.setFontSize(16);
		doc.text('Walkaround report', 14, y);
		y += 10;
		doc.setFontSize(11);
		doc.text(`Walk: ${s.walk.name}`, 14, y);
		y += 7;
		doc.text(`Walker: ${s.user.name} (${s.user.email})`, 14, y);
		y += 7;
		doc.text(`Started: ${format(s.startedAt, 'dd MMM yyyy HH:mm')}`, 14, y);
		y += 7;
		if (s.completedAt) {
			doc.text(`Completed: ${format(s.completedAt, 'dd MMM yyyy HH:mm')}`, 14, y);
			y += 7;
			doc.text(
				`Duration: ${formatDistanceStrict(s.startedAt, s.completedAt)} (paused ${Math.round(s.totalPausedMs / 60000)} min)`,
				14,
				y
			);
			y += 10;
		}
		doc.text('Checkpoints:', 14, y);
		y += 7;
		for (const scan of s.scans) {
			doc.text(
				`${scan.checkpoint.sortOrder}. ${scan.checkpoint.name} — ${format(scan.scannedAt, 'HH:mm:ss')}`,
				18,
				y
			);
			y += 6;
			if (y > 270) {
				doc.addPage();
				y = 16;
			}
		}
		if (s.notes) {
			y += 4;
			doc.text(`Notes: ${s.notes}`, 14, y, { maxWidth: 180 });
			y += 12;
		}
		if (s.signatureData) {
			y += 4;
			doc.text('Signature:', 14, y);
			y += 4;
			try {
				doc.addImage(s.signatureData, 'PNG', 14, y, 60, 30);
			} catch {
				doc.text('(signature attached in app)', 14, y + 6);
			}
		}
		doc.save(`walkaround-${s.id.slice(0, 8)}.pdf`);
	}
</script>

<div class="mx-auto max-w-2xl space-y-6">
	<div class="flex flex-wrap items-start justify-between gap-3">
		<div>
			<a href="/admin/reports" class="text-muted-foreground text-sm hover:underline">← Reports</a>
			<h1 class="mt-2 text-3xl font-semibold tracking-tight">{data.session.walk.name}</h1>
			<p class="text-muted-foreground text-sm">
				{data.session.user.name} · completed
				{#if data.session.completedAt}
					{format(data.session.completedAt, 'dd MMM yyyy HH:mm')}
				{/if}
			</p>
		</div>
		<Button onclick={exportPdf}>Download PDF</Button>
	</div>

	<section class="rounded-xl border bg-white/70 p-5 text-sm">
		<p>
			<span class="text-muted-foreground">Started</span>
			{format(data.session.startedAt, 'dd MMM yyyy HH:mm')}
		</p>
		<p class="mt-1">
			<span class="text-muted-foreground">Paused</span>
			{Math.round(data.session.totalPausedMs / 60000)} minutes total
		</p>
		{#if data.session.notes}
			<p class="mt-3"><span class="text-muted-foreground">Notes</span> {data.session.notes}</p>
		{/if}
	</section>

	<section class="space-y-2">
		<h2 class="text-lg font-medium">Scans</h2>
		<ul class="space-y-2">
			{#each data.session.scans as scan}
				<li class="rounded-lg border bg-white/60 px-3 py-3 text-sm">
					<p class="font-medium">{scan.checkpoint.sortOrder}. {scan.checkpoint.name}</p>
					<p class="text-muted-foreground text-xs">{format(scan.scannedAt, 'HH:mm:ss')}</p>
				</li>
			{/each}
		</ul>
	</section>

	{#if data.session.signatureData}
		<section class="space-y-2">
			<h2 class="text-lg font-medium">Signature</h2>
			<img
				src={data.session.signatureData}
				alt="Walker signature"
				class="max-w-xs rounded-xl border bg-white"
			/>
		</section>
	{/if}
</div>
