import { describe, expect, it } from 'vitest';
import { collectFrames } from '#lib/platform/engine/model.ts';
import { show } from '#lib/platform/haskell.ts';
import { hasGhc, runghc } from '#lib/platform/runghc.ts';
import { haskell } from './haskell.ts';
import { functions, generate, model } from './model.ts';
import { parameters, type MapValues } from './parameters.ts';

const run = (params: MapValues, seed = 1) =>
	collectFrames(model, { params, seed, actions: [] }).frames;
const base: MapValues = { structure: 'list', fn: 'double', size: 5, maybe: 'just' };

describe.each(parameters.fn.options)('%s', (fn) => {
	it.each([0, 1, 5, 7])('maps a list of %i like Array.map', (size) => {
		for (const seed of [1, 2, 3]) {
			const params = { ...base, fn, size };
			const last = run(params, seed).at(-1)!.state;
			const input = generate(params, seed).items.map((item) => item.input);
			expect(last.result).toBe(show(input.map(functions[fn])));
			expect(run(params, seed)).toEqual(run(params, seed));
		}
	});

	it.each([0, 1, 4, 7])('keeps the shape of a tree with %i nodes', (size) => {
		for (const seed of [1, 2, 3, 4]) {
			const { items, root } = run({ ...base, structure: 'tree', fn, size }, seed).at(-1)!.state;
			expect(items).toHaveLength(size);
			expect(root === null).toBe(size === 0);
			for (const item of items) {
				expect(item.output).toEqual(functions[fn](item.input));
				expect(item.depth).toBeLessThanOrEqual(3);
			}
			// Every node is reachable exactly once from the root.
			const seen: number[] = [];
			const walk = (id: number | null) => {
				if (id === null) return;
				seen.push(id);
				walk(items[id]!.left);
				walk(items[id]!.right);
			};
			walk(root);
			expect(seen.sort((a, b) => a - b)).toEqual(items.map((item) => item.id));
		}
	});

	it('maps Just and leaves Nothing alone', () => {
		const just = run({ ...base, structure: 'maybe', fn }).at(-1)!;
		expect(just.state.result).toMatch(/^Just /);
		expect(just.stats!.applications).toBe(1);
		const nothing = run({ ...base, structure: 'maybe', maybe: 'nothing', fn }).at(-1)!;
		expect(nothing.state.result).toBe('Nothing');
		expect(nothing.stats!.applications).toBe(0);
	});
});

const cases: MapValues[] = [
	base,
	{ ...base, size: 0 },
	{ ...base, fn: 'even' },
	{ ...base, fn: 'length', size: 3 },
	{ ...base, fn: 'length', size: 0 },
	{ ...base, structure: 'tree', size: 6 },
	{ ...base, structure: 'tree', fn: 'length', size: 4 },
	{ ...base, structure: 'tree', size: 0 },
	{ ...base, structure: 'maybe', fn: 'even' },
	{ ...base, structure: 'maybe', maybe: 'nothing', fn: 'length' }
];

// Needs GHC; skipped where it is not installed, such as in CI.
it.skipIf(!hasGhc).each(cases)(
	'the Haskell code prints what the visualization shows: %j',
	(params) => {
		const result = run(params, 7).at(-1)!.state.result;
		const source = haskell(params, 7);
		expect(source).toContain(`-- ${result}`);
		expect(runghc(source)).toBe(result);
	},
	60_000
);
