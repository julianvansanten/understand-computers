<script lang="ts">
	import type { StageProps } from '#lib/platform/visualization.ts';
	import { show, type StpState } from './model.ts';
	import type { StpValues } from './parameters.ts';

	let { frame, t }: StageProps<StpState, StpValues> = $props();
	const s = $derived(frame.state);
	const ids = $derived(
		Object.keys(s.switches).sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))
	);
	const blocked = (id: string) =>
		Object.entries(s.switches[id]!.ports)
			.filter(([, role]) => role === 'blocked')
			.map(([n]) => n)
			.join(', ') || '—';
</script>

<table>
	<caption>{t('table.caption')}</caption>
	<thead>
		<tr>
			<th scope="col">{t('table.switch')}</th>
			<th scope="col">{t('table.config')}</th>
			<th scope="col">{t('table.via')}</th>
			<th scope="col">{t('table.blocked')}</th>
		</tr>
	</thead>
	<tbody>
		{#each ids as id (id)}
			{@const d = s.switches[id]!}
			<tr class:active={id === s.active} aria-current={id === s.active ? 'true' : undefined}>
				<th scope="row">{id}</th>
				<td>{show(d)}</td>
				<td>{d.via ?? '—'}</td>
				<td>{blocked(id)}</td>
			</tr>
		{/each}
	</tbody>
</table>

<style>
	table {
		width: 100%;
		border-collapse: collapse;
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
	.active {
		background: var(--active);
		color: var(--active-text);
		outline: 2px solid var(--active-edge);
		outline-offset: -2px;
		font-weight: 700;
	}
</style>
