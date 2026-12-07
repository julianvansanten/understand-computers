<script lang="ts">
	import { show } from '#lib/platform/haskell.ts';
	import Signatures from '#lib/platform/primitives/Signatures.svelte';
	import Stage from '#lib/platform/primitives/Stage.svelte';
	import ValueRow from '#lib/platform/primitives/ValueRow.svelte';
	import type { StageProps, StateName } from '#lib/platform/visualization.ts';
	import { call } from './haskell.ts';
	import { fnOf, isLeft, type FoldState } from './model.ts';
	import type { FoldValues } from './parameters.ts';

	let { frame, params, t }: StageProps<FoldState, FoldValues> = $props();
	const s = $derived(frame.state);
	const left = $derived(isLeft(params));
	const scan = $derived(params.op.startsWith('scan'));

	const higher = {
		foldl: 'foldl :: (b -> a -> b) -> b -> [a] -> b',
		foldr: 'foldr :: (a -> b -> b) -> b -> [a] -> b',
		scanl: 'scanl :: (b -> a -> b) -> b -> [a] -> [b]',
		scanr: 'scanr :: (a -> b -> b) -> b -> [a] -> [b]'
	};
	const functionTypes = {
		minus: 'f = (-) :: Int -> Int -> Int',
		reverse: 'f = flip (:) :: [Int] -> Int -> [Int]',
		evens: 'f = keepEven :: Int -> [Int] -> [Int]'
	};
	const signatures = $derived([higher[params.op], functionTypes[fnOf(params)]]);

	const n = $derived(s.xs.length);
	const gap = $derived(860 / (n + 1));
	const nodeX = (i: number) => 70 + (i + 1) * gap;
	/** Accumulator k sits between node k - 1 and node k. */
	const slotX = (k: number) => 70 + (k + 0.5) * gap;

	function elementState(i: number): StateName {
		if (i === s.current) return s.phase === 'take' ? 'candidate' : 'active';
		const done = left ? s.accs[i + 1] !== null : s.accs[i] !== null;
		return done ? 'done' : 'idle';
	}
	const nodeState = (i: number): StateName =>
		i === s.current && s.phase === 'apply' ? 'active' : 'idle';
	/** The expression shrinks to fit: long nestings for six elements are otherwise too wide. */
	const fit = (text: string, perCharacter = 10.5) =>
		text.length * perCharacter > 880 ? 880 : undefined;
</script>

<Stage label={t('stage.label')}>
	<Signatures lines={signatures} />

	<line class="wire" x1={slotX(0)} y1="245" x2={slotX(n)} y2="245" />
	{#each s.xs.keys() as i (i)}
		<line class="wire" x1={nodeX(i)} y1="152" x2={nodeX(i)} y2="223" />
		<!-- Arrowhead: where the accumulator enters this node. -->
		<path
			class="arrow"
			d={left ? `M${nodeX(i) - 24} 245l-10 -6v12z` : `M${nodeX(i) + 24} 245l10 -6v12z`}
		/>
		<circle
			cx={nodeX(i)}
			cy="245"
			r="22"
			style="fill: var(--{nodeState(i)}); stroke: var(--{nodeState(i)}-edge)"
		/>
		<text x={nodeX(i)} y="245" class="code" style="fill: var(--{nodeState(i)}-text)">f</text>
	{/each}
	<ValueRow
		y={130}
		width={Math.min(70, gap - 10)}
		label="xs"
		cells={s.xs.map((x, i) => ({ key: i, x: nodeX(i), text: String(x), state: elementState(i) }))}
	/>
	{#each s.accs as acc, k (k)}
		{#if acc !== null}
			<text x={slotX(k)} y="215" class="code acc">{show(acc)}</text>
		{/if}
	{/each}
	<text x={slotX(left ? 0 : n)} y="275" class="code small">z</text>

	<text x="500" y="330" class="code" textLength={fit(s.expression)} lengthAdjust="spacingAndGlyphs">
		{s.expression}
	</text>

	{#if scan}
		<ValueRow
			y={385}
			width={Math.min(100, gap - 8)}
			below
			label={call(params, s.xs)}
			cells={s.accs.map((acc, k) => ({
				key: k,
				x: slotX(k),
				text: acc === null ? '' : show(acc),
				state: acc === null ? 'idle' : 'done',
				empty: acc === null
			}))}
		/>
	{:else if s.result !== null}
		{@const text = `${call(params, s.xs)} = ${s.result}`}
		<text
			x="500"
			y="395"
			class="code big"
			textLength={fit(text, 12.5)}
			lengthAdjust="spacingAndGlyphs"
		>
			{text}
		</text>
	{/if}
</Stage>

<style>
	.code {
		font-family: var(--font-code);
		font-size: calc(15px * var(--stage-text));
	}
	.acc {
		font-weight: 700;
	}
	.small {
		font-size: calc(13px * var(--stage-text));
	}
	.big {
		font-size: calc(18px * var(--stage-text));
	}
	.wire {
		stroke: var(--line-strong);
		stroke-width: 2;
	}
	.arrow {
		fill: var(--line-strong);
	}
	circle {
		stroke-width: 2;
	}
</style>
