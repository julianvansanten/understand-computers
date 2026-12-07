import { describe, expect, it } from 'vitest';
import { collectFrames } from '#lib/platform/engine/model.ts';
import { show } from '#lib/platform/haskell.ts';
import { hasGhc, runghc } from '#lib/platform/runghc.ts';
import { haskell } from './haskell.ts';
import { generate, model } from './model.ts';
import type { FoldValues } from './parameters.ts';

const run = (params: FoldValues, seed = 1) =>
	collectFrames(model, { params, seed, actions: [] }).frames;
const base: FoldValues = { op: 'foldl', functionL: 'minus', functionR: 'minus', size: 4 };

/** The same folds written with JavaScript's own reduce, to check against. */
const reference = {
	minusL: (xs: number[]) => xs.reduce((acc, x) => acc - x, 0),
	minusR: (xs: number[]) => xs.reduceRight((acc, x) => x - acc, 0),
	reverse: (xs: number[]) => xs.reduce<number[]>((acc, x) => [x, ...acc], []),
	evens: (xs: number[]) => xs.reduceRight<number[]>((acc, x) => (x % 2 ? acc : [x, ...acc]), [])
};
const folds: [FoldValues, (xs: number[]) => number | number[]][] = [
	[base, reference.minusL],
	[{ ...base, op: 'foldr' }, reference.minusR],
	[{ ...base, functionL: 'reverse' }, reference.reverse],
	[{ ...base, op: 'foldr', functionR: 'evens' }, reference.evens]
];

describe.each(folds)('%j', (params, expected) => {
	it.each([0, 1, 4, 6])('gives what reduce gives for %i elements, also as a scan', (size) => {
		for (const seed of [1, 2, 3]) {
			const p = { ...params, size };
			const { xs } = generate(p, seed);
			const frames = run(p, seed);
			expect(frames.at(-1)!.state.result).toBe(show(expected(xs)));
			expect(frames.at(-1)!.stats!.applications).toBe(size);
			expect(frames).toEqual(run(p, seed));

			const scan = { ...p, op: p.op === 'foldl' ? ('scanl' as const) : ('scanr' as const) };
			const accs = run(scan, seed).at(-1)!.state.accs;
			expect(accs).toHaveLength(size + 1);
			const left = scan.op === 'scanl';
			expect(show(accs[left ? 0 : size]!)).toBe(show(expected([])));
			expect(show(accs[left ? size : 0]!)).toBe(show(expected(xs)));
			expect(run(scan, seed).at(-1)!.state.result).toBe(show(accs as number[]));
		}
	});
});

it('the same list gives different results for foldl and foldr with (-)', () => {
	const params = { ...base, size: 3 };
	const { xs } = generate(params, 1);
	const left = run(params).at(-1)!.state.result;
	const right = run({ ...params, op: 'foldr' }).at(-1)!.state.result;
	expect([left, right]).toEqual([show(reference.minusL(xs)), show(reference.minusR(xs))]);
	expect(left).not.toBe(right);
});

it('writes the expression with the right nesting', () => {
	const first = (params: FoldValues) => run({ ...params, size: 3 }, 1).at(0)!.state.expression;
	const { xs } = generate({ ...base, size: 3 }, 1);
	const [a, b, c] = xs;
	expect(first(base)).toBe(`((0 - ${a}) - ${b}) - ${c}`);
	expect(first({ ...base, op: 'foldr' })).toBe(`${a} - (${b} - (${c} - 0))`);
	expect(first({ ...base, op: 'foldr', functionR: 'evens' })).toBe(
		`keepEven ${a} (keepEven ${b} (keepEven ${c} []))`
	);
});

const cases: FoldValues[] = ['foldl', 'foldr', 'scanl', 'scanr'].flatMap((op) => [
	{ ...base, op: op as FoldValues['op'] },
	{ ...base, op: op as FoldValues['op'], functionL: 'reverse', functionR: 'evens' },
	{ ...base, op: op as FoldValues['op'], functionL: 'reverse', functionR: 'evens', size: 0 }
]);

// Needs GHC; skipped where it is not installed, such as in CI.
it.skipIf(!hasGhc).each(cases)(
	'the Haskell code prints what the visualization shows: %j',
	(params) => {
		const result = run(params, 7).at(-1)!.state.result!;
		const source = haskell(params, 7);
		expect(source).toContain(`-- ${result}`);
		expect(runghc(source)).toBe(result);
	},
	60_000
);
