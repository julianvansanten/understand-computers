import { describe, expect, it } from 'vitest';
import { collectFrames } from '#lib/platform/engine/model.ts';
import { EPSILON, grammar, grammarIds, type GrammarId } from './grammars.ts';
import { firstSets, followSets, model, type Sets } from './model.ts';
import type { GrammarValues } from './parameters.ts';

const run = (id: GrammarId, set: GrammarValues['set']) =>
	collectFrames(model, { params: { set, grammar: id }, seed: 1, actions: [] }).frames;
const sorted = (sets: Sets) =>
	Object.fromEntries(Object.entries(sets).map(([k, v]) => [k, [...v].sort()]));
const parse = (text: Record<string, string>) =>
	sorted(Object.fromEntries(Object.entries(text).map(([k, v]) => [k, v.split(' ')])));
const startSets = (id: GrammarId) =>
	run(id, 'start')
		.at(-1)!
		.state.start.map((s) => [...s].sort());
const tokens = (text: string) => text.split(' ').sort();

// The answers from the lectures: CC 2-2 slides 11 and 12, CC 2-1 slides 11 and 13.
const expected: Record<
	GrammarId,
	{ first: Record<string, string>; follow: Record<string, string>; start: string[]; ll1: boolean }
> = {
	slide1: {
		first: { A: 'a', B: 'b ε', C: 'c' },
		follow: { A: 'eof', B: 'eof', C: 'eof' },
		start: ['a', 'b', 'eof', 'c'],
		ll1: true
	},
	slide2: {
		first: { A: 'a c', B: 'ε c', C: 'c' },
		follow: { A: 'eof', B: 'a', C: 'b' },
		start: ['a c', 'c', 'a', 'c'],
		ll1: true
	},
	slide3: {
		first: { A: 'a c ε b', B: 'ε c b', C: 'c ε' },
		follow: { A: 'eof', B: 'eof c b', C: 'eof b' },
		start: ['eof c b', 'a', 'c b', 'eof c b', 'c', 'eof b'],
		ll1: false
	},
	expression: {
		first: {
			Goal: '( name num',
			Expr: '( name num',
			"Expr'": '+ - ε',
			Term: '( name num',
			"Term'": '× ÷ ε',
			Factor: '( name num'
		},
		follow: {
			Goal: 'eof',
			Expr: 'eof )',
			"Expr'": 'eof )',
			Term: 'eof + - )',
			"Term'": 'eof + - )',
			Factor: 'eof + - × ÷ )'
		},
		start: [
			'( name num',
			'( name num',
			'+',
			'-',
			'eof )',
			'( name num',
			'×',
			'÷',
			'eof + - )',
			'(',
			'num',
			'name'
		],
		ll1: true
	},
	'left-recursive': {
		first: { Expr: 'num' },
		follow: { Expr: 'eof + -' },
		start: ['num', 'num', 'num'],
		ll1: false
	}
};

describe.each(grammarIds)('%s', (id) => {
	const g = grammar(id);
	const first = firstSets(g);
	const follow = followSets(g, first);

	it('finds the sets from the lectures', () => {
		expect(sorted(first)).toEqual(parse(expected[id].first));
		expect(sorted(follow)).toEqual(parse(expected[id].follow));
		expect(startSets(id)).toEqual(expected[id].start.map(tokens));
		expect(run(id, 'start').at(-1)!.state.verdict).toBe(expected[id].ll1);
	});

	it('ends at a fixed point: no rule can add anything any more', () => {
		const of = (s: string) => first[s] ?? [s];
		const firstOfString = (symbols: string[]): string[] => {
			if (!symbols.length) return [EPSILON];
			const head = of(symbols[0]!);
			if (!head.includes(EPSILON)) return head;
			return [...head.filter((s) => s !== EPSILON), ...firstOfString(symbols.slice(1))];
		};
		for (const { lhs, rhs } of g.rules) {
			for (const s of firstOfString(rhs)) expect(first[lhs]).toContain(s);
			rhs.forEach((symbol, i) => {
				if (!g.nonterminals.includes(symbol)) return;
				const rest = firstOfString(rhs.slice(i + 1));
				for (const s of rest) if (s !== EPSILON) expect(follow[symbol]).toContain(s);
				if (rest.includes(EPSILON))
					for (const s of follow[lhs]!) expect(follow[symbol]).toContain(s);
			});
		}
	});

	it.each(['first', 'follow'] as const)(
		'%s: sets only grow, and it stops after the first quiet round',
		(set) => {
			const frames = run(id, set);
			const { columns } = frames.at(-1)!.state;
			expect(frames.at(-1)!.explain.key).toBe('stable');
			for (let i = 1; i < columns.length; i++) {
				for (const n of g.nonterminals) {
					for (const s of columns[i - 1]![n]!) expect(columns[i]![n]).toContain(s);
				}
				const same =
					JSON.stringify(sorted(columns[i]!)) === JSON.stringify(sorted(columns[i - 1]!));
				// Only the last round changes nothing.
				expect(same, `round ${i}`).toBe(i === columns.length - 1);
			}
			for (let i = 1; i < frames.length; i++)
				expect(frames[i]!.t).toBeGreaterThan(frames[i - 1]!.t);
		}
	);
});

it('updates in place, as the book does: FOLLOW(C) of slide 1 is done in round 1, not 2', () => {
	const { columns } = run('slide1', 'follow').at(-1)!.state;
	expect(columns[1]!.C).toEqual(['eof']);
	expect(columns).toHaveLength(3);
});

it('marks the overlapping tokens of slide 3, only for B', () => {
	const { overlaps } = run('slide3', 'start').at(-1)!.state;
	expect(overlaps.map((o) => [...o].sort())).toEqual([[], [], ['b', 'c'], ['b', 'c'], [], []]);
});

it('stays small', () => {
	for (const id of grammarIds) {
		for (const set of ['first', 'follow', 'start'] as const) {
			expect(run(id, set).length).toBeLessThan(400);
		}
	}
});
