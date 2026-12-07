<script lang="ts">
	import { show } from '#lib/platform/haskell.ts';
	import Signatures from '#lib/platform/primitives/Signatures.svelte';
	import Stage from '#lib/platform/primitives/Stage.svelte';
	import ValueRow from '#lib/platform/primitives/ValueRow.svelte';
	import type { StageProps, StateName } from '#lib/platform/visualization.ts';
	import type { Item, MapState } from './model.ts';
	import type { MapValues } from './parameters.ts';

	let { frame, params, t }: StageProps<MapState, MapValues> = $props();
	const s = $derived(frame.state);

	const types = { double: 'Int -> Int', even: 'Int -> Bool', length: 'String -> Int' };
	const higher = {
		list: 'map :: (a -> b) -> [a] -> [b]',
		tree: 'fmap :: (a -> b) -> Tree a -> Tree b',
		maybe: 'fmap :: (a -> b) -> Maybe a -> Maybe b'
	};
	const signatures = $derived([
		higher[params.structure],
		`f = ${params.fn} :: ${types[params.fn]}`
	]);

	function inputState(item: Item): StateName {
		if (item.id === s.current) return s.phase === 'take' ? 'candidate' : 'active';
		return item.output === null ? 'idle' : 'done';
	}
	const fState = (item: Item): StateName =>
		item.id === s.current && s.phase === 'apply' ? 'active' : 'idle';
	const outputState = (item: Item): StateName => (item.output === null ? 'idle' : 'done');

	// List: one column per element.
	const spacing = $derived(Math.min(110, 860 / Math.max(1, s.items.length)));
	const column = (i: number) => 500 + (i - (s.items.length - 1) / 2) * spacing;

	// Tree: input on the left half, output on the right half, same shape.
	const slot = $derived(400 / Math.max(1, s.items.length));
	const treeX = (item: Item, half: 0 | 1) => 70 + half * 460 + (item.order + 0.5) * slot;
	const treeY = (item: Item) => 140 + item.depth * 70;
	const boxWidth = $derived(Math.min(70, slot - 6));
</script>

{#snippet fNode(x: number, y: number, state: StateName)}
	<circle cx={x} cy={y} r="22" style="fill: var(--{state}); stroke: var(--{state}-edge)" />
	<text {x} {y} class="code" style="fill: var(--{state}-text)">f</text>
{/snippet}

{#snippet tree(half: 0 | 1)}
	{#each s.items as item (item.id)}
		{@const x = treeX(item, half)}
		{@const y = treeY(item)}
		{#each [item.left, item.right] as child, side (side)}
			{#if child === null}
				<line class="wire" x1={x} y1={y + 18} x2={x + (side ? 16 : -16)} y2={y + 44} />
				<rect class="leaf" x={x + (side ? 16 : -16) - 6} y={y + 44} width="12" height="12" />
			{:else}
				{@const next = s.items[child]!}
				<line class="wire" x1={x} y1={y + 18} x2={treeX(next, half)} y2={treeY(next) - 18} />
			{/if}
		{/each}
	{/each}
	{#each s.items as item (item.id)}
		{@const empty = half === 1 && item.output === null}
		{@const state = half === 0 ? inputState(item) : outputState(item)}
		<g class:empty style="--fill: var(--{state}); --edge: var(--{state}-edge)">
			<rect
				x={treeX(item, half) - boxWidth / 2}
				y={treeY(item) - 18}
				width={boxWidth}
				height="36"
				rx="4"
			/>
			{#if !empty}
				<text
					x={treeX(item, half)}
					y={treeY(item)}
					class="code small"
					style="fill: var(--{state}-text)"
				>
					{show(half === 0 ? item.input : item.output!)}
				</text>
			{/if}
		</g>
	{/each}
{/snippet}

<Stage label={t('stage.label')}>
	<Signatures lines={signatures} />

	{#if params.structure === 'list'}
		{#if s.items.length}
			{#each s.items as item, i (item.id)}
				<line class="wire" x1={column(i)} y1="172" x2={column(i)} y2="223" />
				<line class="wire" x1={column(i)} y1="267" x2={column(i)} y2="318" />
				{@render fNode(column(i), 245, fState(item))}
			{/each}
			<ValueRow
				y={150}
				label="xs"
				cells={s.items.map((item, i) => ({
					key: item.id,
					x: column(i),
					text: show(item.input),
					state: inputState(item)
				}))}
			/>
			<ValueRow
				y={330}
				below
				label="map f xs"
				cells={s.items.map((item, i) => ({
					key: item.id,
					x: column(i),
					text: item.output === null ? '' : show(item.output),
					state: outputState(item),
					empty: item.output === null
				}))}
			/>
		{:else}
			<text x="500" y="150" class="code big">xs = []</text>
			<text x="500" y="340" class="code big">map f [] = []</text>
		{/if}
	{:else if params.structure === 'tree'}
		{#if s.items.length}
			{@render tree(0)}
			{@render tree(1)}
			<text x="270" y="420" class="code">t</text>
			<text x="730" y="420" class="code">fmap f t</text>
		{:else}
			<text x="270" y="240" class="code big">t = Leaf</text>
			<text x="730" y="240" class="code big">fmap f Leaf = Leaf</text>
		{/if}
	{:else}
		{@const item = s.items[0]}
		<line class="wire" x1="300" y1="245" x2="478" y2="245" />
		<line class="wire" x1="522" y1="245" x2="700" y2="245" />
		{@render fNode(500, 245, item ? fState(item) : 'idle')}
		{#if item}
			{#each [0, 1] as half (half)}
				{@const x = half ? 780 : 220}
				{@const empty = half === 1 && item.output === null}
				{@const state = half ? outputState(item) : inputState(item)}
				<rect class="box" x={x - 80} y="200" width="160" height="90" rx="8" />
				<text x={x - 40} y="245" class="code">Just</text>
				<g class:empty style="--fill: var(--{state}); --edge: var(--{state}-edge)">
					<rect x={x + 5} y="225" width="60" height="40" rx="4" />
					{#if !empty}
						<text x={x + 35} y="245" class="code" style="fill: var(--{state}-text)">
							{show(half ? item.output! : item.input)}
						</text>
					{/if}
				</g>
			{/each}
		{:else}
			<rect class="box" x="140" y="200" width="160" height="90" rx="8" />
			<text x="220" y="245" class="code">Nothing</text>
			<rect class="box" x="700" y="200" width="160" height="90" rx="8" />
			<text x="780" y="245" class="code">{s.result ? 'Nothing' : ''}</text>
		{/if}
		<text x="220" y="330" class="code">m</text>
		<text x="780" y="330" class="code">fmap f m</text>
	{/if}
</Stage>

<style>
	.code {
		font-family: var(--font-code);
		font-size: calc(15px * var(--stage-text));
	}
	.small {
		font-size: calc(12px * var(--stage-text));
	}
	.big {
		font-size: calc(20px * var(--stage-text));
	}
	.wire {
		stroke: var(--line-strong);
		stroke-width: 2;
	}
	.leaf {
		fill: var(--paper);
		stroke: var(--line-strong);
		stroke-width: 2;
	}
	.box {
		fill: none;
		stroke: var(--line-strong);
		stroke-width: 2;
	}
	g rect {
		fill: var(--fill);
		stroke: var(--edge);
		stroke-width: 2;
	}
	.empty rect {
		fill: var(--paper);
		stroke: var(--line-strong);
		stroke-dasharray: 5 5;
	}
	circle {
		stroke-width: 2;
	}
</style>
