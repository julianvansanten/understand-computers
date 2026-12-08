<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import Stage from '#lib/platform/primitives/Stage.svelte';
	import StateGlyph from '#lib/platform/primitives/StateGlyph.svelte';
	import type { StageProps, StateName } from '#lib/platform/visualization.ts';
	import { EPSILON } from './grammars.ts';
	import { show, type GrammarState } from './model.ts';
	import type { GrammarValues } from './parameters.ts';

	let { frame, t }: StageProps<GrammarState, GrammarValues> = $props();
	const s = $derived(frame.state);
	const g = $derived(s.grammar);
	const setName = $derived(s.mode.toUpperCase());

	// Text grows on phones (see the Stage primitive), so the layout grows with it.
	const phone = new MediaQuery('max-width: 40rem');
	const cw = $derived(0.62 * 15 * (phone.current ? 1.5 : 1.15));
	const row = $derived(3.5 * cw);
	const LEFT = 60;
	const top = $derived(30 + 2 * row);
	const width = (text: string) => text.length * cw;
	const offsets = (texts: string[]) =>
		texts.map((_, i) => texts.slice(0, i).join(' ').length * cw + (i ? cw : 0));

	// The grammar as in the book: the left-hand side only on the first rule of a nonterminal.
	const lhsWidth = $derived(Math.max(...g.nonterminals.map((n) => n.length)));
	const xLhs = $derived(LEFT + 3 * cw);
	const xArrow = $derived(xLhs + (lhsWidth + 1) * cw);
	const lines = $derived(
		g.rules.map((rule, r) => {
			const symbols = rule.rhs.length ? rule.rhs : [EPSILON];
			const x = offsets(symbols).map((o) => xArrow + 2 * cw + o);
			return {
				rule,
				first: r === 0 || g.rules[r - 1]!.lhs !== rule.lhs,
				symbols: symbols.map((text, i) => ({
					text,
					x: x[i]!,
					terminal: !g.nonterminals.includes(text)
				})),
				end: x.at(-1)! + width(symbols.at(-1)!)
			};
		})
	);
	const grammarRight = $derived(Math.max(...lines.map((line) => line.end)));

	// FIRST and FOLLOW: one column per round, sized by the final sets (sets only grow).
	const stacked = $derived(phone.current);
	const cell = (set: string[] | undefined) => (set?.length ? set.join(' ') : '∅');
	const tableX = $derived(stacked ? LEFT : grammarRight + 4 * cw);
	const tableTop = $derived(stacked ? top + (g.rules.length + 2.5) * row : top);
	const labelWidth = $derived((lhsWidth + 1) * cw);
	const columnWidths = $derived(
		s.final.columns.map(
			(column) => (Math.max(1, ...g.nonterminals.map((n) => cell(column[n]).length)) + 3) * cw
		)
	);
	const columnX = $derived(
		columnWidths.map(
			(_, c) => tableX + labelWidth + columnWidths.slice(0, c).reduce((a, b) => a + b, 0)
		)
	);

	// START: one set per rule, right of the grammar.
	const startX = $derived(grammarRight + 4 * cw);
	const longestStart = $derived(Math.max(4, ...s.final.start.map((set) => set.join(' ').length)));

	const right = $derived(
		s.mode === 'start'
			? startX + longestStart * cw
			: Math.max(grammarRight, columnX.at(-1)! + columnWidths.at(-1)!)
	);
	const bottom = $derived(
		s.mode === 'start' || !stacked
			? top + Math.max(g.rules.length, g.nonterminals.length + 1) * row
			: tableTop + (g.nonterminals.length + 1) * row
	);
	// Phones: only as large as the content, so the text is not shrunk further.
	const viewWidth = $derived(Math.max(phone.current ? 0 : 960, right + 40));
	const viewHeight = $derived(Math.max(phone.current ? 0 : 440, bottom + 2 * row));

	function ruleState(r: number): StateName {
		return r === s.rule || g.rules[r]!.lhs === s.checking ? 'candidate' : 'idle';
	}
	/** Only the column of the round in progress changes. */
	function setState(n: string, c: number): StateName {
		if (c !== s.columns.length - 1) return 'idle';
		if (s.written === n) return 'active';
		if (s.read?.set === s.mode && s.read.symbol === n) return 'candidate';
		return s.changed.includes(n) ? 'done' : 'idle';
	}
	const vars = $derived(
		s.vars
			.map((v) => `${v.name} = ${typeof v.value === 'boolean' ? v.value : show(v.value)}`)
			.join('     ')
	);
	const colors = (state: StateName) =>
		`--fill: var(--${state}); --edge: var(--${state}-edge); --text: var(--${state}-text)`;
</script>

<Stage label={t('stage.label', { set: setName })} width={viewWidth} height={viewHeight}>
	{#each lines as line, r (r)}
		{@const y = top + r * row}
		{@const state = ruleState(r)}
		<g style={colors(state)} class:marked={state !== 'idle'}>
			{#if state !== 'idle'}
				<rect
					x={LEFT - 6}
					y={y - row / 2 + 3}
					width={line.end - LEFT + 12}
					height={row - 6}
					rx="4"
				/>
				<StateGlyph {state} x={LEFT - 12} {y} />
			{/if}
			<text x={LEFT} {y} class="number">{r}</text>
			{#if line.first}<text x={xLhs} {y} class="nt">{line.rule.lhs}</text>{/if}
			<text x={xArrow} {y}>{line.first ? '→' : '|'}</text>
			{#each line.symbols as symbol, i (i)}
				{#if r === s.rule && i === s.position}
					<g style={colors('active')} class="marked">
						<rect
							x={symbol.x - 4}
							y={y - row / 2 + 6}
							width={width(symbol.text) + 8}
							height={row - 12}
							rx="3"
						/>
						<StateGlyph state="active" x={symbol.x + width(symbol.text) / 2} y={y - row / 2 + 2} />
					</g>
				{/if}
				<text
					x={symbol.x}
					{y}
					class={symbol.terminal ? 'code' : 'nt'}
					class:on={r === s.rule && i === s.position}
				>
					{symbol.text}
				</text>
			{/each}
		</g>
	{/each}

	{#if s.mode === 'start'}
		<text x={startX} y={top - 1.5 * row} class="title">{t('table.start')}</text>
		{#each s.start as set, r (r)}
			{@const y = top + r * row}
			{@const overlap = s.overlaps[r] ?? []}
			{@const x = offsets(set).map((o) => startX + o)}
			{#if overlap.length}<StateGlyph state="failed" x={startX - 14} {y} />{/if}
			{#each set as token, j (token)}
				{#if overlap.includes(token)}
					<g style={colors('failed')} class="marked">
						<rect
							x={x[j]! - 4}
							y={y - row / 2 + 6}
							width={width(token) + 8}
							height={row - 12}
							rx="3"
						/>
					</g>
				{/if}
				<text x={x[j]} {y} class="code" class:on={overlap.includes(token)}>{token}</text>
			{/each}
		{/each}
		{#if s.verdict !== null}
			{@const y = bottom + row}
			<StateGlyph state={s.verdict ? 'done' : 'failed'} x={LEFT - 12} {y} size={1.4} />
			<text x={LEFT} {y} class="title">{t(s.verdict ? 'result.yes' : 'result.no')}</text>
		{/if}
	{:else}
		<text x={tableX} y={tableTop - 1.5 * row} class="title">
			{t('table.title', { set: setName })}
		</text>
		{#each s.columns.keys() as c (c)}
			<text
				x={columnX[c]! + columnWidths[c]! / 2}
				y={tableTop - 0.5 * row}
				class="head"
				class:live={c === s.columns.length - 1}
			>
				{c}
			</text>
		{/each}
		<line
			x1={tableX}
			x2={columnX.at(-1)! + columnWidths.at(-1)!}
			y1={tableTop}
			y2={tableTop}
			class="rule"
		/>
		{#each g.nonterminals as n, k (n)}
			{@const y = tableTop + (k + 0.5) * row + 4}
			<text x={tableX} {y} class="nt">{n}</text>
			{#each s.columns as column, c (c)}
				{@const state = setState(n, c)}
				{#if state !== 'idle'}
					<g style={colors(state)} class="marked">
						<rect
							x={columnX[c]! + 2}
							y={y - row / 2 + 4}
							width={columnWidths[c]! - 4}
							height={row - 8}
							rx="3"
						/>
						<StateGlyph {state} x={columnX[c]! + cw} {y} />
					</g>
				{/if}
				<text
					x={columnX[c]! + columnWidths[c]! / 2 + cw / 2}
					{y}
					class="code middle"
					class:on={state !== 'idle'}
				>
					{cell(column[n])}
				</text>
			{/each}
		{/each}
	{/if}

	{#if vars}
		<text x={LEFT} y={bottom + row} class="code vars">{vars}</text>
	{/if}
</Stage>

<style>
	/* The Stage primitive centres text; this drawing lines text up from the left. */
	text {
		font-size: calc(15px * var(--stage-text));
		text-anchor: start !important;
	}
	.title {
		font-weight: 700;
		font-size: calc(16px * var(--stage-text));
	}
	.number,
	.head {
		fill: var(--ink-soft);
		font-size: calc(13px * var(--stage-text));
	}
	.head {
		text-anchor: middle !important;
	}
	.live {
		fill: var(--ink);
		font-weight: 700;
		text-decoration: underline;
	}
	.nt {
		font-style: italic;
	}
	.code {
		font-family: var(--font-code);
	}
	.vars {
		white-space: pre;
	}
	.middle {
		text-anchor: middle !important;
	}
	.on {
		fill: var(--text);
		font-weight: 700;
	}
	.marked rect {
		fill: var(--fill);
		stroke: var(--edge);
		stroke-width: 2;
	}
	.marked text {
		fill: var(--text);
	}
	.rule {
		stroke: var(--line);
		stroke-width: 1.5;
	}
</style>
