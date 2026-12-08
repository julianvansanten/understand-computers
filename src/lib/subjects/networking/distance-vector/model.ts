import type { Frame, Model } from '#lib/platform/engine/model.ts';
import type { MessageValues } from '#lib/platform/i18n/translate.ts';
import type { CodeLine } from '#lib/platform/visualization.ts';
import type { DvValues } from './parameters.ts';
import { buildNetwork, type Link, type Router } from './topologies.ts';

export interface Route {
	cost: number;
	next: string | null;
}
/** tables[X][D]: what router X knows about destination D. */
export type Tables = Record<string, Record<string, Route>>;

export interface DvState {
	routers: Router[];
	links: Link[];
	tables: Tables;
	me: string;
	round: number;
	/** The neighbour whose vector the followed router is processing. */
	neighbor: string | null;
	/** link + V[D] for each destination in that vector. */
	via: Record<string, number> | null;
	/** The destination being compared. */
	destination: string | null;
	/** Destinations of the followed router that improved this round. */
	updated: string[];
	/** Cells changed in this step, as "X:D". */
	changed: string[];
	sending: boolean;
}

export const show = (cost: number) => (cost === Infinity ? '∞' : String(cost));

export function neighbours(links: Link[], id: string): { id: string; cost: number }[] {
	return links
		.filter((link) => link.a === id || link.b === id)
		.map((link) => ({ id: link.a === id ? link.b : link.a, cost: link.cost }))
		.sort((x, y) => x.id.localeCompare(y.id));
}

/** Table 16 before any exchange: 0 to itself, link costs to neighbours, ∞ elsewhere. */
export function initialTables(routers: Router[], links: Link[]): Tables {
	const tables: Tables = {};
	for (const { id } of routers) {
		tables[id] = Object.fromEntries(
			routers.map((r) => [r.id, { cost: r.id === id ? 0 : Infinity, next: null }])
		);
		tables[id]![id] = { cost: 0, next: id };
		for (const n of neighbours(links, id)) tables[id]![n.id] = { cost: n.cost, next: n.id };
	}
	return tables;
}

const copy = (tables: Tables): Tables =>
	Object.fromEntries(Object.entries(tables).map(([id, row]) => [id, { ...row }]));

export const model: Model<DvValues, DvState> = {
	*run({ params, seed }) {
		const { routers, links } = buildNetwork(params, seed);
		const me = params.node;
		let tables = initialTables(routers, links);
		let round = 0;
		let messages = 0;
		let changes = 0;
		let t = 0;
		let updated: string[] = [];
		const frame = (
			key: string,
			values: MessageValues,
			codeLine: string | undefined,
			extra: Partial<DvState> = {}
		): Frame<DvState> => ({
			t: t++,
			state: {
				routers,
				links,
				tables,
				me,
				round,
				neighbor: null,
				via: null,
				destination: null,
				updated,
				changed: [],
				sending: false,
				...extra
			},
			explain: { key, values: { me, round, ...values } },
			codeLine,
			stats: { round, messages, changes }
		});

		yield frame('start', {}, 'start');
		// Bellman-Ford needs at most n - 1 rounds, plus one in which nothing changes.
		while (round <= routers.length) {
			round++;
			updated = [];
			const previous = tables;
			messages += links.length * 2;
			yield frame('send', {}, 'send', { sending: true });

			// The followed router, step by step; it works on vectors from the end of the previous round.
			let roundChanges = 0;
			for (const n of neighbours(links, me)) {
				const vector = previous[n.id]!;
				const via = Object.fromEntries(
					routers
						.filter((r) => r.id !== me && vector[r.id]!.cost !== Infinity)
						.map((r) => [r.id, n.cost + vector[r.id]!.cost])
				);
				yield frame('receive', { n: n.id }, 'receive', { neighbor: n.id, via });
				for (const [destination, cost] of Object.entries(via)) {
					const old = tables[me]![destination]!;
					const better = cost < old.cost || (old.next === n.id && cost !== old.cost);
					const values = {
						n: n.id,
						d: destination,
						link: n.cost,
						v: show(vector[destination]!.cost),
						cost: show(cost),
						old: show(old.cost)
					};
					const context = { neighbor: n.id, via, destination };
					yield frame(better ? 'compare.better' : 'compare.same', values, 'compare', context);
					if (!better) continue;
					tables = copy(tables);
					tables[me]![destination] = { cost, next: n.id };
					updated = [...updated, destination];
					roundChanges++;
					changes++;
					yield frame('update', values, 'update', {
						...context,
						changed: [`${me}:${destination}`]
					});
				}
			}

			// All other routers do the same at once.
			const changed: string[] = [];
			tables = copy(tables);
			for (const { id } of routers) {
				if (id === me) continue;
				for (const n of neighbours(links, id)) {
					for (const { id: destination } of routers) {
						if (destination === id) continue;
						const cost = n.cost + previous[n.id]![destination]!.cost;
						const old = tables[id]![destination]!;
						if (cost < old.cost || (old.next === n.id && cost !== old.cost)) {
							tables[id]![destination] = { cost, next: n.id };
							if (!changed.includes(`${id}:${destination}`)) changed.push(`${id}:${destination}`);
						}
					}
				}
			}
			roundChanges += changed.length;
			changes += changed.length;
			yield frame('others', { count: changed.length }, undefined, { changed });
			if (roundChanges === 0) {
				yield frame('converged', {}, 'until');
				return;
			}
		}
	}
};

export const pseudocode = (): CodeLine[] => [
	{
		id: 'start',
		text: 'start: cost[me] = 0; cost[N] = link(me, N) for each neighbour N; others ∞'
	},
	{ id: 'round', text: 'each round:' },
	{ id: 'send', text: '  send my vector (D, cost[D]) to every neighbour' },
	{ id: 'neighbours', text: '  for each neighbour N:' },
	{ id: 'receive', text: '    receive vector V from N' },
	{ id: 'destinations', text: '    for each destination D in V:' },
	{ id: 'compare', text: '      if link(me, N) + V[D] < cost[D] or next[D] = N:' },
	{ id: 'update', text: '        cost[D] = link(me, N) + V[D]; next[D] = N' },
	{ id: 'until', text: '  until no router changed anything this round' }
];
