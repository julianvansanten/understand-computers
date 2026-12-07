<script lang="ts">
	import { show } from '#lib/platform/haskell.ts';
	import Signatures from '#lib/platform/primitives/Signatures.svelte';
	import Stage from '#lib/platform/primitives/Stage.svelte';
	import ValueRow from '#lib/platform/primitives/ValueRow.svelte';
	import type { StageProps, StateName } from '#lib/platform/visualization.ts';
	import { predicates, type FilterState, type Item } from './model.ts';
	import type { FilterValues } from './parameters.ts';

	let { frame, params, t }: StageProps<FilterState, FilterValues> = $props();
	const s = $derived(frame.state);

	const types = { even: 'Int -> Bool', greater: 'Int -> Bool', isLong: 'String -> Bool' };
	const signatures = $derived([
		'filter :: (a -> Bool) -> [a] -> [a]',
		`p = ${predicates[params.predicate].code} :: ${types[params.predicate]}`
	]);

	const spacing = $derived(Math.min(120, 860 / Math.max(1, s.items.length)));
	const column = (i: number) => 500 + (i - (s.items.length - 1) / 2) * spacing;
	const width = $derived(Math.min(100, spacing - 10));

	function inputState(item: Item): StateName {
		if (item.id === s.current) return s.phase === 'take' ? 'candidate' : 'active';
		if (item.verdict === null) return 'idle';
		return item.verdict ? 'done' : 'failed';
	}
	const nodeState = (item: Item): StateName =>
		item.id === s.current && s.phase === 'test' ? 'active' : 'idle';
</script>

<Stage label={t('stage.label')}>
	<Signatures lines={signatures} />
	{#if s.items.length}
		{#each s.items as item, i (item.id)}
			<line class="wire" x1={column(i)} y1="162" x2={column(i)} y2="213" />
			<circle
				cx={column(i)}
				cy="235"
				r="22"
				style="fill: var(--{nodeState(item)}); stroke: var(--{nodeState(item)}-edge)"
			/>
			<text x={column(i)} y="235" class="code" style="fill: var(--{nodeState(item)}-text)">p</text>
			{#if item.verdict !== null}
				<text
					x={column(i)}
					y="275"
					class="code verdict"
					style="fill: var(--{item.verdict ? 'done' : 'failed'}-edge)"
				>
					{item.verdict ? 'True' : 'False'}
				</text>
			{/if}
		{/each}
		<ValueRow
			y={140}
			{width}
			label="xs"
			cells={s.items.map((item, i) => ({
				key: item.id,
				x: column(i),
				text: show(item.value),
				state: inputState(item)
			}))}
		/>
		{#if s.kept.length}
			<!-- Kept elements line up from the left: the list closes up. -->
			<ValueRow
				y={350}
				{width}
				below
				label="filter p xs"
				cells={s.kept.map((value, k) => ({
					key: k,
					x: column(k),
					text: show(value),
					state: 'done'
				}))}
			/>
		{:else}
			<text x="500" y="350" class="code">filter p xs = []</text>
		{/if}
	{:else}
		<text x="500" y="150" class="code">xs = []</text>
		<text x="500" y="350" class="code">filter p [] = []</text>
	{/if}
</Stage>

<style>
	.code {
		font-family: var(--font-code);
		font-size: calc(15px * var(--stage-text));
	}
	.verdict {
		font-weight: 700;
	}
	.wire {
		stroke: var(--line-strong);
		stroke-width: 2;
	}
	circle {
		stroke-width: 2;
	}
</style>
