import { describe, expect, it } from 'vitest';
import { collectFrames } from '#lib/platform/engine/model.ts';
import { show } from '#lib/platform/haskell.ts';
import { hasGhc, runghc } from '#lib/platform/runghc.ts';
import { haskell } from './haskell.ts';
import { generate, model, predicates } from './model.ts';
import { parameters, type FilterValues } from './parameters.ts';

const run = (params: FilterValues, seed = 1) =>
	collectFrames(model, { params, seed, actions: [] }).frames;

describe.each(parameters.predicate.options)('%s', (predicate) => {
	it.each([0, 1, 4, 7])('keeps what Array.filter keeps, for %i elements', (size) => {
		for (const seed of [1, 2, 3, 4]) {
			const params = { predicate, size };
			const { xs } = generate(params, seed);
			const frames = run(params, seed);
			const last = frames.at(-1)!;
			expect(last.state.result).toBe(show(xs.filter(predicates[predicate].test)));
			expect(last.stats!.tests).toBe(size);
			// Every element was judged, and the verdicts match the kept list.
			expect(last.state.items.map((item) => item.verdict)).toEqual(
				xs.map(predicates[predicate].test)
			);
			expect(frames).toEqual(run(params, seed));
		}
	});
});

const cases: FilterValues[] = parameters.predicate.options.flatMap((predicate) => [
	{ predicate, size: 6 },
	{ predicate, size: 0 }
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
