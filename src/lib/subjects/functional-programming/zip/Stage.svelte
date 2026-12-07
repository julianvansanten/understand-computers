<script lang="ts">
	import { show } from '#lib/platform/haskell.ts';
	import Signatures from '#lib/platform/primitives/Signatures.svelte';
	import Stage from '#lib/platform/primitives/Stage.svelte';
	import ValueRow from '#lib/platform/primitives/ValueRow.svelte';
	import type { StageProps, StateName } from '#lib/platform/visualization.ts';
	import type { ZipState } from './model.ts';
	import type { ZipValues } from './parameters.ts';

	let { frame, params, t }: StageProps<ZipState, ZipValues> = $props();
	const s = $derived(frame.state);
	const pairs = $derived(s.zs.length);

	const functionTypes = {
		plus: 'f = (+) :: Int -> Int -> Int',
		append: 'f = (++) :: String -> String -> String',
		replicate: 'f = replicate :: Int -> Char -> String'
	};
	const signatures = $derived(
		params.mode === 'zip'
			? ['zip :: [a] -> [b] -> [(a, b)]', 'a = Int, b = Char']
			: ['zipWith :: (a -> b -> c) -> [a] -> [b] -> [c]', functionTypes[params.fn]]
	);

	const columns = $derived(Math.max(1, s.xs.length, s.ys.length));
	const spacing = $derived(Math.min(140, 860 / columns));
	const width = $derived(Math.min(120, spacing - 10));
	const column = (i: number) => 500 + (i - (columns - 1) / 2) * spacing;

	function inputState(i: number): StateName {
		if (i >= pairs) return s.dropped ? 'failed' : 'idle';
		if (i === s.current) return s.phase === 'take' ? 'candidate' : 'active';
		return s.zs[i] === null ? 'idle' : 'done';
	}
	const nodeState = (i: number): StateName =>
		i === s.current && s.phase === 'apply' ? 'active' : 'idle';
	const row = (values: ZipState['xs']) =>
		values.map((value, i) => ({ key: i, x: column(i), text: show(value), state: inputState(i) }));
</script>

<Stage label={t('stage.label')}>
	<Signatures lines={signatures} />
	{#each s.zs.keys() as i (i)}
		<line class="wire" x1={column(i)} y1="130" x2={column(i)} y2="253" />
		<line class="wire" x1={column(i)} y1="297" x2={column(i)} y2="352" />
		<circle
			cx={column(i)}
			cy="275"
			r="22"
			style="fill: var(--{nodeState(i)}); stroke: var(--{nodeState(i)}-edge)"
		/>
		<text x={column(i)} y="275" class="code" style="fill: var(--{nodeState(i)}-text)">
			{params.mode === 'zip' ? '(,)' : 'f'}
		</text>
	{/each}
	<ValueRow y={130} {width} label="xs" cells={row(s.xs)} />
	<ValueRow y={195} {width} label="ys" cells={row(s.ys)} />
	{#if pairs}
		<ValueRow
			y={365}
			{width}
			below
			label={params.mode === 'zip' ? 'zip xs ys' : 'zipWith f xs ys'}
			cells={s.zs.map((z, i) => ({
				key: i,
				x: column(i),
				text: z === null ? '' : show(z),
				state: z === null ? 'idle' : 'done',
				empty: z === null
			}))}
		/>
	{:else}
		<text x="500" y="375" class="code">
			{params.mode === 'zip' ? 'zip xs ys' : 'zipWith f xs ys'} = []
		</text>
	{/if}
	{#if !s.xs.length}<text x="500" y="130" class="code">xs = []</text>{/if}
	{#if !s.ys.length}<text x="500" y="195" class="code">ys = []</text>{/if}
</Stage>

<style>
	.code {
		font-family: var(--font-code);
		font-size: calc(15px * var(--stage-text));
	}
	.wire {
		stroke: var(--line-strong);
		stroke-width: 2;
	}
	circle {
		stroke-width: 2;
	}
</style>
