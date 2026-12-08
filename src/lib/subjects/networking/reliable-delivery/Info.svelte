<script lang="ts">
	import Panel from '#lib/platform/ui/Panel.svelte';
	import type { StageProps } from '#lib/platform/visualization.ts';
	import { maxRate, roundTrip, TRANSMISSION, type DeliveryState } from './model.ts';
	import type { DeliveryValues } from './parameters.ts';

	let { frame, params, t }: StageProps<DeliveryState, DeliveryValues> = $props();
	const s = $derived(frame.state);
	const rate = $derived(maxRate(params));
	const rtt = $derived(roundTrip(params));
	const sliding = $derived(params.protocol === 'sliding-window');
	/** 1 KB frames, as in the book's example: 8192 bits each. */
	const kbps = (framesPerSecond: number) => Math.round((framesPerSecond * 8192) / 1000);
	const round = (value: number) => Math.round(value * 10) / 10;
	/** Brackets only around a negative number: 5 − (−1), but 5 − 0. */
	const term = (value: number) => (value < 0 ? `(${value})` : String(value));

	const rules = $derived([
		{
			side: t('info.sender'),
			rule: ['LFS − LAR', 'SWS'],
			values: [`${s.lfs} − ${term(s.lar)}`, String(s.sws)]
		},
		{
			side: t('info.receiver'),
			rule: ['LAF − LFR', 'RWS'],
			values: [`${s.laf} − ${term(s.lfr)}`, String(s.rws)]
		}
	]);
</script>

<Panel title={t('info.title')}>
	<h3>{t('info.windows')}</h3>
	<dl class="rules">
		{#each rules as rule (rule.side)}
			<div>
				<dt>{rule.side}</dt>
				<dd>
					<code class="rule">{rule.rule[0]}</code>
					<code class="rule">≤ {rule.rule[1]}</code>
					<code>{rule.values[0]}</code>
					<code>≤ {rule.values[1]}</code>
				</dd>
			</div>
		{/each}
	</dl>
	<p class="note">{t('info.minusOne')}</p>

	<h3>{t('info.rate')}</h3>
	<p>{t('info.rtt', { transmission: TRANSMISSION, latency: params.latency, rtt })}</p>
	<p>
		{sliding
			? t('info.rate.window', { sws: s.sws, rtt, rate: round(rate.perRoundTrip) })
			: t('info.rate.single', { rtt, rate: round(rate.perRoundTrip) })}
	</p>
	{#if rate.perRoundTrip > rate.link}
		<p>{t('info.rate.link', { transmission: TRANSMISSION, link: round(rate.link) })}</p>
	{/if}
	<p class="result">
		{t('info.rate.result', { rate: round(rate.rate), kbps: kbps(rate.rate) })}
	</p>
	<p class="note">{t('info.rate.note')}</p>
</Panel>

<style>
	h3 {
		margin: 0 0 var(--space-2);
		font-size: var(--text-m);
	}
	h3:not(:first-child) {
		margin-top: var(--space-4);
	}
	.rules {
		display: grid;
		gap: var(--space-2);
		margin: 0;
	}
	.rules div {
		display: grid;
		grid-template-columns: 6rem 1fr;
		gap: var(--space-2);
	}
	dt {
		font-weight: 600;
	}
	/* Formula above its values, the ≤ signs in one column. */
	dd {
		display: grid;
		grid-template-columns: auto auto;
		justify-content: start;
		gap: 0 var(--space-2);
		margin: 0;
	}
	dd code:nth-child(odd) {
		text-align: right;
	}
	code {
		font-family: var(--font-code);
	}
	.rule {
		font-weight: 700;
	}
	.result {
		font-weight: 700;
	}
	.note {
		margin-top: var(--space-2);
		color: var(--ink-soft);
		font-size: var(--text-s);
	}
	p + p {
		margin-top: var(--space-1);
	}
</style>
