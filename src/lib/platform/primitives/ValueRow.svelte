<script lang="ts" module>
	import type { StateName } from '../visualization.ts';
	export interface Cell {
		key: string | number;
		/** Centre of the box. */
		x: number;
		text: string;
		state: StateName;
		/** Not known yet: an empty dashed box. */
		empty?: boolean;
	}
</script>

<script lang="ts">
	import StateGlyph from './StateGlyph.svelte';
	let {
		cells,
		y,
		width = 90,
		height = 44,
		label,
		below = false
	}: {
		cells: Cell[];
		y: number;
		width?: number;
		height?: number;
		label?: string;
		/** Put the label centred under the row: for long labels, such as `zipWith f xs ys`. */
		below?: boolean;
	} = $props();
	const middle = $derived(cells.length ? (cells[0]!.x + cells.at(-1)!.x) / 2 : 500);
</script>

<!-- A row of values, like a Haskell list drawn as boxes. -->
{#if label && below}
	<text class="label below" x={middle} y={y + height / 2 + 22}>{label}</text>
{:else if label}
	<text class="label" x={(cells[0]?.x ?? 500) - width / 2 - 12} {y}>{label}</text>
{/if}
{#each cells as cell (cell.key)}
	<g style="--fill: var(--{cell.state}); --edge: var(--{cell.state}-edge)" class:empty={cell.empty}>
		<rect x={cell.x - width / 2} y={y - height / 2} {width} {height} rx="4" />
		{#if !cell.empty}
			<text class="value" x={cell.x} {y} style="fill: var(--{cell.state}-text)">{cell.text}</text>
		{/if}
		<StateGlyph state={cell.state} x={cell.x + width / 2 - 2} y={y - height / 2} size={1.2} />
	</g>
{/each}

<style>
	rect {
		fill: var(--fill);
		stroke: var(--edge);
		stroke-width: 2;
	}
	.empty rect {
		fill: var(--paper);
		stroke: var(--line-strong);
		stroke-dasharray: 5 5;
	}
	.value,
	.label {
		font-family: var(--font-code);
		font-size: calc(15px * var(--stage-text));
	}
	.label {
		text-anchor: end !important;
	}
	.label.below {
		text-anchor: middle !important;
	}
</style>
