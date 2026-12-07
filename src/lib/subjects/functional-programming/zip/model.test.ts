import { describe, expect, it } from 'vitest';
import { collectFrames } from '#lib/platform/engine/model.ts';
import { show } from '#lib/platform/haskell.ts';
import { hasGhc, runghc } from '#lib/platform/runghc.ts';
import { haskell } from './haskell.ts';
import { generate, model } from './model.ts';
import { parameters, type ZipValues } from './parameters.ts';

const run = (params: ZipValues, seed = 1) =>
	collectFrames(model, { params, seed, actions: [] }).frames;
const base: ZipValues = { mode: 'zip', fn: 'plus', sizeA: 4, sizeB: 3 };
const all: ZipValues[] = [
	base,
	...parameters.fn.options.map((fn) => ({ ...base, mode: 'zipWith' as const, fn }))
];

describe.each(all)('%j', (kind) => {
	it('pairs up to the shorter list and drops the rest', () => {
		for (const sizeA of [0, 1, 3, 6]) {
			for (const sizeB of [0, 2, 6]) {
				const params = { ...kind, sizeA, sizeB };
				const frames = run(params, sizeA + sizeB);
				const last = frames.at(-1)!;
				const { xs, ys } = generate(params, sizeA + sizeB);
				expect(last.state.zs).toHaveLength(Math.min(sizeA, sizeB));
				expect(last.stats!.combined).toBe(Math.min(sizeA, sizeB));
				expect(last.state.dropped).toBe(sizeA !== sizeB);
				expect([xs.length, ys.length]).toEqual([sizeA, sizeB]);
				expect(frames).toEqual(run(params, sizeA + sizeB));
			}
		}
	});
});

it('combines each pair with the chosen function', () => {
	const result = (fn: ZipValues['fn'], mode: ZipValues['mode'] = 'zipWith') => {
		const params = { ...base, mode, fn, sizeA: 3, sizeB: 3 };
		const { xs, ys } = generate(params, 2);
		return { xs, ys, out: run(params, 2).at(-1)!.state.result };
	};
	const plus = result('plus');
	expect(plus.out).toBe(show(plus.xs.map((x, i) => (x as number) + (plus.ys[i] as number))));
	const append = result('append');
	expect(append.out).toBe(show(append.xs.map((x, i) => `${x}${append.ys[i]}`)));
	const rep = result('replicate');
	expect(rep.out).toBe(
		show(rep.xs.map((x, i) => (rep.ys[i] as { char: string }).char.repeat(x as number)))
	);
	const zip = result('plus', 'zip');
	expect(zip.out).toBe(show(zip.xs.map((x, i) => ({ tuple: [x, zip.ys[i]!] }))));
});

const cases: ZipValues[] = [
	...all,
	{ ...base, sizeA: 0 },
	{ ...base, sizeB: 0 },
	...all.slice(1).map((params) => ({ ...params, sizeA: 0, sizeB: 2 }))
];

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
