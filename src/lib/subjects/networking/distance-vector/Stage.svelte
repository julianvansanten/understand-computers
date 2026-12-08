<script lang="ts">
	import GraphView from '#lib/platform/primitives/GraphView.svelte';
	import Packet from '#lib/platform/primitives/Packet.svelte';
	import Stage from '#lib/platform/primitives/Stage.svelte';
	import type { StageProps, StateName } from '#lib/platform/visualization.ts';
	import { show, type DvState } from './model.ts';
	import type { DvValues } from './parameters.ts';

	let { frame, progress, t }: StageProps<DvState, DvValues> = $props();
	const s = $derived(frame.state);
	const position = $derived(new Map(s.routers.map((r) => [r.id, r])));
	const busy = $derived(s.neighbor !== null);
	const changedRouters = $derived(new Set(s.changed.map((cell) => cell.split(':')[0])));

	function routerState(id: string): StateName {
		if (id === s.neighbor) return 'active';
		if (id === s.me && busy) return 'candidate';
		return changedRouters.has(id) ? 'done' : 'idle';
	}
	const nodes = $derived(s.routers.map((r) => ({ ...r, state: routerState(r.id) })));
	const edges = $derived(
		s.links.map((link) => {
			const processing =
				busy && [link.a, link.b].includes(s.me) && [link.a, link.b].includes(s.neighbor!);
			return {
				...link,
				label: String(link.cost),
				state: (processing ? 'active' : 'idle') as StateName
			};
		})
	);
	/** While sending, every router's vector travels along each of its links. */
	const packets = $derived(
		s.sending
			? s.links.flatMap((link) =>
					[
						[link.a, link.b],
						[link.b, link.a]
					].map(([from, to]) => {
						const [a, b] = [position.get(from!)!, position.get(to!)!];
						const part = 0.15 + 0.7 * progress;
						return {
							key: `${from}${to}`,
							from: from!,
							x: a.x + (b.x - a.x) * part,
							y: a.y + (b.y - a.y) * part
						};
					})
				)
			: []
	);

	const destinations = $derived(s.routers.filter((r) => r.id !== s.me).map((r) => r.id));
	function rowState(destination: string): StateName {
		if (destination === s.destination) return s.changed.length ? 'active' : 'candidate';
		return s.updated.includes(destination) ? 'done' : 'idle';
	}
	const COLUMNS = { destination: 630, cost: 720, next: 805, via: 895 };
</script>

<Stage label={t('stage.label', { me: s.me })}>
	<GraphView {nodes} {edges} selected={s.me} />
	{#each packets as packet (packet.key)}
		<Packet x={packet.x} y={packet.y} label={packet.from} state="active" />
	{/each}

	<!-- Routing table of the followed router, as in the book's Table 17. -->
	<text x="600" y="95" class="title">{t('table.title', { me: s.me })}</text>
	<text x={COLUMNS.destination} y="130" class="head">{t('table.destination')}</text>
	<text x={COLUMNS.cost} y="130" class="head">{t('table.cost')}</text>
	<text x={COLUMNS.next} y="130" class="head">{t('table.next')}</text>
	{#if s.via}
		<text x={COLUMNS.via} y="130" class="head">{t('table.via', { n: s.neighbor! })}</text>
	{/if}
	{#each destinations as destination, i (destination)}
		{@const route = s.tables[s.me]![destination]!}
		{@const state = rowState(destination)}
		{@const y = 165 + i * 38}
		<g
			class:plain={state === 'idle'}
			style="--fill: var(--{state}); --edge: var(--{state}-edge); --ink: var(--{state}-text)"
		>
			<rect x="600" y={y - 16} width="340" height="32" rx="4" />
			<text x={COLUMNS.destination} {y}>{destination}</text>
			<text x={COLUMNS.cost} {y}>{show(route.cost)}</text>
			<text x={COLUMNS.next} {y}>{route.next ?? '—'}</text>
			{#if s.via}
				<text x={COLUMNS.via} {y}>{destination in s.via ? show(s.via[destination]!) : '—'}</text>
			{/if}
		</g>
	{/each}
</Stage>

<style>
	.title {
		font-weight: 700;
		font-size: calc(16px * var(--stage-text));
		text-anchor: start !important;
	}
	.head {
		font-size: calc(13px * var(--stage-text));
		fill: var(--ink-soft) !important;
	}
	g text {
		font-family: var(--font-code);
		font-size: calc(15px * var(--stage-text));
		fill: var(--ink) !important;
	}
	g rect {
		fill: var(--fill);
		stroke: var(--edge);
		stroke-width: 2;
	}
	.plain rect {
		fill: var(--paper);
		stroke: var(--line);
	}
	.plain text {
		fill: var(--ink) !important;
	}
</style>
