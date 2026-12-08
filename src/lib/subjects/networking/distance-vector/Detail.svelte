<script lang="ts">
	import type { StageProps } from '#lib/platform/visualization.ts';
	import { show, type DvState } from './model.ts';
	import type { DvValues } from './parameters.ts';

	let { frame, t }: StageProps<DvState, DvValues> = $props();
	const s = $derived(frame.state);
	const changed = $derived(new Set(s.changed));
</script>

<!-- The book's Table 16: one row per router, what that router stores; one column per destination. -->
<table>
	<caption>{t('global.caption')}</caption>
	<thead>
		<tr>
			<th scope="col"><span class="visually-hidden">{t('global.storedAt')}</span></th>
			{#each s.routers as { id } (id)}<th scope="col">{id}</th>{/each}
		</tr>
	</thead>
	<tbody>
		{#each s.routers as { id: row } (row)}
			<tr class:mine={row === s.me} aria-current={row === s.me ? 'true' : undefined}>
				<th scope="row">{row}</th>
				{#each s.routers as { id: column } (column)}
					<td class:changed={changed.has(`${row}:${column}`)}>
						{show(s.tables[row]![column]!.cost)}
					</td>
				{/each}
			</tr>
		{/each}
	</tbody>
</table>
<p class="note">{t('global.note', { me: s.me })}</p>

<style>
	table {
		width: 100%;
		border-collapse: collapse;
		font-family: var(--font-code);
		font-size: var(--text-s);
		text-align: center;
	}
	caption {
		margin-bottom: var(--space-2);
		font-family: var(--font);
		text-align: left;
	}
	th,
	td {
		padding: 0.15rem 0.25rem;
		border: 1px solid var(--line);
	}
	.mine {
		background: var(--candidate);
		color: var(--candidate-text);
		outline: 2px solid var(--candidate-edge);
		outline-offset: -2px;
		font-weight: 700;
	}
	.changed {
		background: var(--done);
		color: var(--done-text);
		font-weight: 700;
		text-decoration: underline;
	}
	.note {
		margin-top: var(--space-2);
		font-size: var(--text-s);
		color: var(--ink-soft);
	}
</style>
