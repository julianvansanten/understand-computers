import type { Frame, Model } from '#lib/platform/engine/model.ts';
import type { MessageValues } from '#lib/platform/i18n/translate.ts';
import type { CodeLine } from '#lib/platform/visualization.ts';
import { EOF, EPSILON, grammar, type Grammar, type Rule } from './grammars.ts';
import type { GrammarValues } from './parameters.ts';

/** Sets keep the order in which symbols were added, as on the slides. */
export type Sets = Record<string, string[]>;
type Mode = GrammarValues['set'];

export interface GrammarState {
	mode: Mode;
	grammar: Grammar;
	/** FIRST or FOLLOW per round; column 0 is the start, the last one the round in progress. */
	columns: Sets[];
	/** START mode: the START set of each rule so far, and the tokens it shares with a sibling. */
	start: string[][];
	overlaps: string[][];
	verdict: boolean | null;
	/** Nonterminals whose set grew in this round. */
	changed: string[];
	/** The sets this mode builds on: FIRST for FOLLOW, FIRST and FOLLOW for START. */
	known: { first?: Sets; follow?: Sets };
	rule: number | null;
	/** Index of βi in the rule's right-hand side. */
	position: number | null;
	read: { set: 'first' | 'follow'; symbol: string } | null;
	written: string | null;
	checking: string | null;
	vars: { name: string; value: string[] | boolean }[];
	/** The last state's tables, the same object in every frame, so the drawing can size itself once. */
	final: { columns: Sets[]; start: string[][] };
}

export const show = (set: string[]) => (set.length ? `{${set.join(', ')}}` : '∅');
export const production = (rule: Rule) =>
	`${rule.lhs} → ${rule.rhs.length ? rule.rhs.join(' ') : EPSILON}`;
const without = (set: string[], symbol: string) => set.filter((s) => s !== symbol);
const copy = (sets: Sets): Sets =>
	Object.fromEntries(Object.entries(sets).map(([k, v]) => [k, [...v]]));
/** Adds what is missing and returns what was added. */
function add(set: string[], more: string[]): string[] {
	const added = more.filter((s, i) => !set.includes(s) && more.indexOf(s) === i);
	set.push(...added);
	return added;
}

type Transient = Pick<GrammarState, 'rule' | 'position' | 'read' | 'written' | 'checking' | 'vars'>;
const quiet: Transient = {
	rule: null,
	position: null,
	read: null,
	written: null,
	checking: null,
	vars: []
};

class Steps {
	private t = 0;
	readonly stats = { round: 0, changes: 0 };
	readonly state: Omit<GrammarState, keyof Transient | 'final'>;

	constructor(mode: Mode, g: Grammar, known: GrammarState['known']) {
		this.state = {
			mode,
			grammar: g,
			columns: [],
			start: [],
			overlaps: [],
			verdict: null,
			changed: [],
			known
		};
	}

	frame(
		key: string,
		values: MessageValues,
		codeLine?: string,
		now: Partial<Transient> = {}
	): Frame<GrammarState> {
		const s = this.state;
		return {
			t: this.t++,
			state: {
				...s,
				columns: s.columns.map(copy),
				start: s.start.map((set) => [...set]),
				overlaps: s.overlaps.map((set) => [...set]),
				changed: [...s.changed],
				final: { columns: [], start: [] },
				...quiet,
				...now
			},
			explain: { key, values },
			codeLine,
			stats: { ...this.stats }
		};
	}
}

/** The book's FIRST algorithm; sets change in place, so a change counts within the same round. */
function* first(steps: Steps, g: Grammar): Generator<Frame<GrammarState>, Sets> {
	const sets: Sets = Object.fromEntries(g.nonterminals.map((n) => [n, []]));
	const of = (symbol: string) => sets[symbol] ?? [symbol];
	const done: Sets[] = [];
	steps.state.columns = [sets];
	yield steps.frame('first.init', {}, 'init');
	for (;;) {
		steps.stats.round++;
		done.push(copy(sets));
		steps.state.columns = [...done, sets];
		steps.state.changed = [];
		yield steps.frame('round', { round: steps.stats.round, set: 'FIRST' }, 'while');
		for (const [r, rule] of g.rules.entries()) {
			// A → ε: the book treats ε as the only symbol, with FIRST(ε) = {ε}.
			const beta = rule.rhs.length ? rule.rhs : [EPSILON];
			const k = beta.length;
			const rhs = without(of(beta[0]!), EPSILON);
			let trailing = true;
			const at = (position: number | null, read?: string): Partial<Transient> => ({
				rule: r,
				position,
				read: read === undefined ? null : { set: 'first', symbol: read },
				vars: [
					{ name: 'rhs', value: [...rhs] },
					{ name: 'trailing', value: trailing }
				]
			});
			yield steps.frame('first.rhs', { symbol: beta[0]!, rhs: show(rhs) }, 'rhs', at(0, beta[0]));
			for (let i = 0; i < k - 1; i++) {
				if (of(beta[i]!).includes(EPSILON)) {
					add(rhs, without(of(beta[i + 1]!), EPSILON));
					const values = { symbol: beta[i]!, next: beta[i + 1]!, rhs: show(rhs) };
					yield steps.frame('first.add', values, 'add', at(i + 1, beta[i + 1]));
				} else {
					trailing = false;
					yield steps.frame('first.stop', { symbol: beta[i]! }, 'stop', at(i, beta[i]));
					break;
				}
			}
			if (trailing && of(beta[k - 1]!).includes(EPSILON)) {
				rhs.push(EPSILON);
				const values = { symbol: beta[k - 1]!, rhs: show(rhs) };
				yield steps.frame('first.epsilon', values, 'epsilon', at(k - 1, beta[k - 1]));
			}
			const added = add(sets[rule.lhs]!, rhs);
			if (added.length && !steps.state.changed.includes(rule.lhs)) {
				steps.state.changed.push(rule.lhs);
			}
			steps.stats.changes += added.length;
			yield steps.frame(
				added.length ? 'update.grew' : 'update.same',
				{ set: 'FIRST', lhs: rule.lhs, added: show(added), now: show(sets[rule.lhs]!) },
				'update',
				{ ...at(null), written: rule.lhs }
			);
		}
		if (!steps.state.changed.length) {
			yield steps.frame('stable', { round: steps.stats.round, set: 'FIRST' }, 'while');
			return sets;
		}
	}
}

/** The book's FOLLOW algorithm: through each right-hand side from right to left, with TRAILER. */
function* follow(steps: Steps, g: Grammar, firstSets: Sets): Generator<Frame<GrammarState>, Sets> {
	const sets: Sets = Object.fromEntries(g.nonterminals.map((n) => [n, n === g.start ? [EOF] : []]));
	const firstOf = (symbol: string) => firstSets[symbol] ?? [symbol];
	const done: Sets[] = [];
	steps.state.columns = [sets];
	yield steps.frame('follow.init', { start: g.start }, 'init');
	for (;;) {
		steps.stats.round++;
		done.push(copy(sets));
		steps.state.columns = [...done, sets];
		steps.state.changed = [];
		yield steps.frame('round', { round: steps.stats.round, set: 'FOLLOW' }, 'while');
		for (const [r, rule] of g.rules.entries()) {
			let trailer = [...sets[rule.lhs]!];
			const at = (position: number | null, read: GrammarState['read']): Partial<Transient> => ({
				rule: r,
				position,
				read,
				vars: [{ name: 'TRAILER', value: [...trailer] }]
			});
			yield steps.frame(
				'follow.trailer',
				{ lhs: rule.lhs, trailer: show(trailer) },
				'trailer',
				at(null, { set: 'follow', symbol: rule.lhs })
			);
			if (!rule.rhs.length) {
				yield steps.frame('follow.empty', { lhs: rule.lhs }, 'loop', at(null, null));
				continue;
			}
			for (let i = rule.rhs.length - 1; i >= 0; i--) {
				const symbol = rule.rhs[i]!;
				if (!g.nonterminals.includes(symbol)) {
					trailer = [symbol];
					yield steps.frame('follow.terminal', { symbol }, 'terminal', at(i, null));
					continue;
				}
				const added = add(sets[symbol]!, trailer);
				if (added.length && !steps.state.changed.includes(symbol)) {
					steps.state.changed.push(symbol);
				}
				steps.stats.changes += added.length;
				yield steps.frame(
					added.length ? 'update.grew' : 'update.same',
					{ set: 'FOLLOW', lhs: symbol, added: show(added), now: show(sets[symbol]!) },
					'update',
					{ ...at(i, null), written: symbol }
				);
				const read = { set: 'first' as const, symbol };
				if (firstOf(symbol).includes(EPSILON)) {
					add(trailer, without(firstOf(symbol), EPSILON));
					const values = { symbol, trailer: show(trailer) };
					yield steps.frame('follow.accumulate', values, 'accumulate', at(i, read));
				} else {
					trailer = [...firstOf(symbol)];
					const values = { symbol, trailer: show(trailer) };
					yield steps.frame('follow.replace', values, 'replace', at(i, read));
				}
			}
		}
		if (!steps.state.changed.length) {
			yield steps.frame('stable', { round: steps.stats.round, set: 'FOLLOW' }, 'while');
			return sets;
		}
	}
}

/** START per rule from FIRST and FOLLOW, then the LL(1) check: no overlap between siblings. */
function* start(steps: Steps, g: Grammar, firstSets: Sets, followSets: Sets) {
	const of = (symbol: string) => firstSets[symbol] ?? [symbol];
	const sets = g.rules.map(() => [] as string[]);
	steps.state.start = sets;
	steps.state.overlaps = g.rules.map(() => []);
	yield steps.frame('start.intro', {});
	for (const [r, rule] of g.rules.entries()) {
		const beta = rule.rhs.length ? rule.rhs : [EPSILON];
		const set = sets[r]!;
		const at = (position: number | null, read: GrammarState['read']): Partial<Transient> => ({
			rule: r,
			position,
			read,
			vars: [{ name: 'START(p)', value: [...set] }]
		});
		steps.stats.changes += add(set, without(of(beta[0]!), EPSILON)).length;
		yield steps.frame(
			'start.first',
			{ production: production(rule), symbol: beta[0]!, start: show(set) },
			'first',
			at(0, { set: 'first', symbol: beta[0]! })
		);
		let i = 0;
		while (of(beta[i]!).includes(EPSILON) && i < beta.length - 1) {
			i++;
			steps.stats.changes += add(set, without(of(beta[i]!), EPSILON)).length;
			yield steps.frame(
				'start.next',
				{ symbol: beta[i - 1]!, next: beta[i]!, start: show(set) },
				'next',
				at(i, { set: 'first', symbol: beta[i]! })
			);
		}
		if (beta.every((symbol) => of(symbol).includes(EPSILON))) {
			steps.stats.changes += add(set, followSets[rule.lhs]!).length;
			yield steps.frame(
				'start.follow',
				{ lhs: rule.lhs, start: show(set) },
				'follow',
				at(null, { set: 'follow', symbol: rule.lhs })
			);
		}
	}
	let ll1 = true;
	for (const lhs of g.nonterminals) {
		const siblings = [...g.rules.keys()].filter((r) => g.rules[r]!.lhs === lhs);
		if (siblings.length < 2) continue;
		const shared = [
			...new Set(
				siblings.flatMap((r) =>
					sets[r]!.filter((token) => siblings.some((o) => o !== r && sets[o]!.includes(token)))
				)
			)
		];
		for (const r of siblings) steps.state.overlaps[r] = sets[r]!.filter((s) => shared.includes(s));
		if (shared.length) ll1 = false;
		yield steps.frame(
			shared.length ? 'check.overlap' : 'check.ok',
			{ lhs, tokens: shared.join(' ') },
			'check',
			{ checking: lhs }
		);
	}
	steps.state.verdict = ll1;
	yield steps.frame(ll1 ? 'verdict.yes' : 'verdict.no', {}, 'verdict');
}

function finish<T>(generator: Generator<unknown, T>): T {
	for (;;) {
		const next = generator.next();
		if (next.done) return next.value;
	}
}
export const firstSets = (g: Grammar) => finish(first(new Steps('first', g, {}), g));
export const followSets = (g: Grammar, f: Sets) => finish(follow(new Steps('follow', g, {}), g, f));

function* frames(params: GrammarValues): Generator<Frame<GrammarState>> {
	const g = grammar(params.grammar);
	if (params.set === 'first') return void (yield* first(new Steps('first', g, {}), g));
	const f = firstSets(g);
	if (params.set === 'follow') {
		return void (yield* follow(new Steps('follow', g, { first: f }), g, f));
	}
	const fo = followSets(g, f);
	yield* start(new Steps('start', g, { first: f, follow: fo }), g, f, fo);
}

export const model: Model<GrammarValues, GrammarState> = {
	*run({ params }) {
		const all = [...frames(params)];
		const { columns, start } = all.at(-1)!.state;
		const final = { columns, start };
		for (const frame of all) yield { ...frame, state: { ...frame.state, final } };
	}
};

const code: Record<Mode, CodeLine[]> = {
	first: [
		{
			id: 'init',
			text: 'FIRST(x) ← {x} for each terminal x, eof and ε; FIRST(A) ← ∅ for each nonterminal A'
		},
		{ id: 'while', text: 'while (FIRST sets are still changing) do' },
		{ id: 'rule', text: '  for each p ∈ P of the form A → β₁ β₂ … βₖ do' },
		{ id: 'rhs', text: '    rhs ← FIRST(β₁) − {ε}' },
		{ id: 'trailing', text: '    trailing ← true' },
		{ id: 'loop', text: '    for i ← 1 to k−1 do' },
		{ id: 'add', text: '      if ε ∈ FIRST(βᵢ) then rhs ← rhs ∪ (FIRST(βᵢ₊₁) − {ε})' },
		{ id: 'stop', text: '      else trailing ← false; break' },
		{ id: 'epsilon', text: '    if trailing and ε ∈ FIRST(βₖ) then rhs ← rhs ∪ {ε}' },
		{ id: 'update', text: '    FIRST(A) ← FIRST(A) ∪ rhs' }
	],
	follow: [
		{ id: 'init', text: 'FOLLOW(S) ← {eof}; FOLLOW(A) ← ∅ for every other nonterminal A' },
		{ id: 'while', text: 'while (FOLLOW sets are still changing) do' },
		{ id: 'rule', text: '  for each p ∈ P of the form A → β₁ β₂ … βₖ do' },
		{ id: 'trailer', text: '    TRAILER ← FOLLOW(A)' },
		{ id: 'loop', text: '    for i ← k down to 1 do' },
		{ id: 'update', text: '      if βᵢ ∈ NT then FOLLOW(βᵢ) ← FOLLOW(βᵢ) ∪ TRAILER' },
		{
			id: 'accumulate',
			text: '        if ε ∈ FIRST(βᵢ) then TRAILER ← TRAILER ∪ (FIRST(βᵢ) − {ε})'
		},
		{ id: 'replace', text: '        else TRAILER ← FIRST(βᵢ)' },
		{ id: 'terminal', text: '      else TRAILER ← {βᵢ}' }
	],
	start: [
		{ id: 'rule', text: 'for each p ∈ P of the form A → β₁ β₂ … βₖ do' },
		{ id: 'first', text: '  START(p) ← FIRST(β₁) − {ε}; i ← 1' },
		{
			id: 'next',
			text: '  while ε ∈ FIRST(βᵢ) and i < k do i ← i + 1; START(p) ← START(p) ∪ (FIRST(βᵢ) − {ε})'
		},
		{ id: 'follow', text: '  if ε ∈ FIRST(βᵢ) for every i then START(p) ← START(p) ∪ FOLLOW(A)' },
		{ id: 'check', text: 'for each nonterminal A: the START sets of its rules must not overlap' },
		{ id: 'verdict', text: 'the grammar is LL(1) if no START sets overlap' }
	]
};

export const pseudocode = (params: GrammarValues): CodeLine[] => code[params.set];
