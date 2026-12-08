import { describe, expect, it } from 'vitest';
import { collectFrames } from '#lib/platform/engine/model.ts';
import { initialTables, model, neighbours, type DvState } from './model.ts';
import { parameters, type DvValues } from './parameters.ts';
import { buildNetwork, NODE_IDS } from './topologies.ts';

const run = (params: DvValues, seed = 1) =>
	collectFrames(model, { params, seed, actions: [] }).frames;
const base: DvValues = { topology: 'book', size: 7, costs: 'equal', node: 'A' };

/** Floyd-Warshall: every shortest distance, to check the outcome against. */
function shortest(params: DvValues, seed: number) {
	const { routers, links } = buildNetwork(params, seed);
	const d: Record<string, Record<string, number>> = {};
	for (const a of routers) {
		d[a.id] = {};
		for (const b of routers) d[a.id]![b.id] = a.id === b.id ? 0 : Infinity;
	}
	for (const l of links) d[l.a]![l.b] = d[l.b]![l.a] = Math.min(d[l.a]![l.b]!, l.cost);
	for (const k of routers)
		for (const i of routers)
			for (const j of routers) {
				d[i.id]![j.id] = Math.min(d[i.id]![j.id]!, d[i.id]![k.id]! + d[k.id]![j.id]!);
			}
	return d;
}

describe.each(parameters.topology.options)('%s', (topology) => {
	describe.each(parameters.costs.options)('%s costs', (costs) => {
		it.each([3, 4, 5, 6, 7])(
			'every router ends with the shortest distances (%i routers)',
			(size) => {
				for (const seed of [1, 2, 3]) {
					for (const node of NODE_IDS.slice(0, size)) {
						const params = { topology, size, costs, node };
						const frames = run(params, seed);
						const last = frames.at(-1)!;
						const { tables, links, routers } = last.state as DvState;
						const best = shortest(params, seed);
						expect(last.explain.key).toBe('converged');
						expect(last.state.round).toBeLessThanOrEqual(size);
						for (const x of routers) {
							for (const y of routers) {
								const route = tables[x.id]![y.id]!;
								expect(route.cost).toBe(best[x.id]![y.id]);
								if (x.id === y.id) continue;
								// The next hop is a neighbour, and its own cost explains this one.
								const via = neighbours(links, x.id).find((n) => n.id === route.next)!;
								expect(via).toBeDefined();
								expect(route.cost).toBe(via.cost + tables[via.id]![y.id]!.cost);
							}
						}
					}
					expect(run({ topology, size, costs, node: 'A' }, seed)).toEqual(
						run({ topology, size, costs, node: 'A' }, seed)
					);
				}
			}
		);
	});
});

it("starts like the book's Table 16 and ends like Table 18", () => {
	const { routers, links } = buildNetwork(base, 1);
	const start = initialTables(routers, links);
	expect(NODE_IDS.map((d) => start.A![d]!.cost)).toEqual([0, 1, 1, Infinity, 1, 1, Infinity]);
	const end = run(base).at(-1)!.state.tables.A!;
	expect(end.D).toEqual({ cost: 2, next: 'C' });
	expect(end.G).toEqual({ cost: 2, next: 'F' });
});

it('only offers routers that exist, and follows the chosen one', () => {
	expect(parameters.node.available!({ size: 4 })).toEqual(['A', 'B', 'C', 'D']);
	const frames = run({ ...base, node: 'D' });
	expect(frames.every((frame) => frame.state.me === 'D')).toBe(true);
	expect(frames.some((frame) => frame.explain.key === 'update')).toBe(true);
});
