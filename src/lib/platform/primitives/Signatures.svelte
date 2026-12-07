<script lang="ts">
	/** Type signatures in the top-right corner, clear of the legend button. */
	let { lines }: { lines: string[] } = $props();
</script>

{#each lines as line, i (i)}
	<text x="940" y={26 + i * 28}>{line}</text>
{/each}

<style>
	text {
		font-family: var(--font-code);
		font-size: calc(15px * var(--stage-text));
		text-anchor: end !important;
	}
</style>
