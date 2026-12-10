<script lang="ts">
	import GraphView from '#lib/platform/primitives/GraphView.svelte';
	import Packet from '#lib/platform/primitives/Packet.svelte';
	import Stage from '#lib/platform/primitives/Stage.svelte';
	import StateGlyph from '#lib/platform/primitives/StateGlyph.svelte';
	import type { StageProps, StateName } from '#lib/platform/visualization.ts';
	import { show, type StpState } from './model.ts';
	import type { StpValues } from './parameters.ts';

	let { frame, progress, t }: StageProps<StpState, StpValues> = $props();
	const s = $derived(frame.state);
	const at = $derived(new Map(s.devices.map((d) => [d.id, d])));
	const between = $derived(s.links.filter((l) => l.a in s.switches && l.b in s.switches));
	const role = (me: string, other: string) => s.switches[me]!.ports[other];

	const nodes = $derived(
		s.devices.map((d) => ({
			...d,
			square: d.host,
			state: (d.id === s.active ? 'active' : 'idle') as StateName,
			badge: d.host ? undefined : show(s.switches[d.id]!)
		}))
	);
	// A link with a blocked end carries no frames; a link with a root port is part of the tree.
	const edges = $derived(
		s.links.map((l) => {
			const roles = l.a in s.switches && l.b in s.switches ? [role(l.a, l.b), role(l.b, l.a)] : [];
			const blocked = roles.includes('blocked');
			const state: StateName = blocked ? 'failed' : roles.includes('root') ? 'done' : 'idle';
			return { ...l, state, broken: blocked };
		})
	);
	/** A marker on each switch port: below the switch's label, and further out on long links so they do not pile up. */
	const length = (from: string, to: string) => {
		const [a, b] = [at.get(from)!, at.get(to)!];
		return Math.hypot(b.x - a.x, b.y - a.y);
	};
	const along = (from: string, to: string, distance: number) => {
		const [a, b] = [at.get(from)!, at.get(to)!];
		const k = distance / Math.hypot(b.x - a.x, b.y - a.y);
		return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
	};
	const ports = $derived(
		between.flatMap((l) =>
			[
				[l.a, l.b],
				[l.b, l.a]
			].map(([me, other]) => ({
				key: `${me}>${other}`,
				role: role(me!, other!)!,
				...along(me!, other!, Math.max(60, 0.25 * length(me!, other!)))
			}))
		)
	);
	const packets = $derived(
		s.sending.map((m) => {
			const [a, b] = [at.get(m.sender)!, at.get(m.to)!];
			const part = 0.15 + 0.7 * progress;
			return {
				key: `${m.sender}>${m.to}`,
				label: `${m.root.slice(1)},${m.distance}`,
				x: a.x + (b.x - a.x) * part,
				y: a.y + (b.y - a.y) * part
			};
		})
	);
</script>

<Stage label={t('stage.label')}>
	<GraphView {nodes} {edges}>
		{#each ports as port (port.key)}
			{@const state = port.role === 'blocked' ? 'failed' : 'done'}
			<g
				class="port"
				style="--fill: var(--{state}); --edge: var(--{state}-edge); --text: var(--{state}-text)"
			>
				<circle cx={port.x} cy={port.y} r="12" />
				{#if port.role === 'blocked'}
					<StateGlyph state="failed" x={port.x} y={port.y} size={1.2} />
				{:else}
					<text x={port.x} y={port.y}>
						{t(`port.${port.role === 'root' ? 'root' : 'designated'}`)}
					</text>
				{/if}
			</g>
		{/each}
	</GraphView>
	{#each packets as packet (packet.key)}
		<Packet x={packet.x} y={packet.y} label={packet.label} state="candidate" />
	{/each}
</Stage>

<style>
	.port circle {
		fill: var(--fill);
		stroke: var(--edge);
		stroke-width: 2;
	}
	.port text {
		fill: var(--text);
		font-size: calc(12px * var(--stage-text));
		font-weight: 700;
	}
</style>
