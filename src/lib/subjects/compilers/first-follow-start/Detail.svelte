<script lang="ts">
	import type { StageProps } from '#lib/platform/visualization.ts';
	import { EOF, EPSILON } from './grammars.ts';
	import { show, type GrammarState } from './model.ts';
	import type { GrammarValues } from './parameters.ts';

	let { frame, t }: StageProps<GrammarState, GrammarValues> = $props();
	const s = $derived(frame.state);
	const terminals = $derived([...s.grammar.terminals, EOF, EPSILON]);
	const tables = $derived(
		(['first', 'follow'] as const).flatMap((set) => {
			const sets = s.known[set];
			return sets ? [{ set, sets }] : [];
		})
	);
	const reading = (set: 'first' | 'follow', symbol: string) =>
		s.read?.set === set && s.read.symbol === symbol;
</script>

<!-- The sets this step builds on; the one being read is marked. -->
{#if s.mode === 'first'}
	<table>
		<caption>{t('known.terminals')}</caption>
		<tbody>
			{#each terminals as symbol (symbol)}
				<tr
					class:reading={reading('first', symbol)}
					aria-current={reading('first', symbol) ? 'true' : undefined}
				>
					<th scope="row" class="terminal">{symbol}</th>
					<td>{show([symbol])}</td>
				</tr>
			{/each}
		</tbody>
	</table>
{/if}
{#each tables as { set, sets } (set)}
	<table>
		<caption>{t(`known.${set}`)}</caption>
		<tbody>
			{#each Object.entries(sets) as [symbol, value] (symbol)}
				<tr
					class:reading={reading(set, symbol)}
					aria-current={reading(set, symbol) ? 'true' : undefined}
				>
					<th scope="row">{symbol}</th>
					<td>{show(value)}</td>
				</tr>
			{/each}
		</tbody>
	</table>
{/each}

<style>
	table {
		width: 100%;
		border-collapse: collapse;
		font-family: var(--font-code);
		font-size: var(--text-s);
	}
	table + table {
		margin-top: var(--space-4);
	}
	caption {
		margin-bottom: var(--space-2);
		font-family: var(--font);
		text-align: left;
	}
	th,
	td {
		padding: 0.15rem 0.4rem;
		border: 1px solid var(--line);
		text-align: left;
	}
	th {
		font-family: var(--font);
		font-style: italic;
		font-weight: 400;
	}
	.terminal {
		font-family: var(--font-code);
		font-style: normal;
	}
	.reading {
		background: var(--candidate);
		color: var(--candidate-text);
		outline: 2px solid var(--candidate-edge);
		outline-offset: -2px;
		font-weight: 700;
	}
</style>
