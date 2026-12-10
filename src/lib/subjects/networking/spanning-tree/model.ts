import type { Frame, Model } from '#lib/platform/engine/model.ts';
import type { MessageValues } from '#lib/platform/i18n/translate.ts';
import type { CodeLine } from '#lib/platform/visualization.ts';
import type { StpValues } from './parameters.ts';
import { buildNetwork, type Device, type Link } from './topologies.ts';

/** The book's (Y, d, X): switch X says the root is Y, at distance d from X. */
export interface Config {
	root: string;
	distance: number;
	sender: string;
}
export type Role = 'root' | 'designated' | 'blocked';
export interface Decision {
	root: string;
	distance: number;
	/** The neighbour on the root port; null for a switch that thinks it is the root. */
	via: string | null;
	/** Role of the port towards each neighbouring switch. */
	ports: Record<string, Role>;
}
export interface StpState {
	devices: Device[];
	links: Link[];
	switches: Record<string, Decision>;
	/** Configuration messages on their way in this step. */
	sending: (Config & { to: string })[];
	/** The switch that is updating in this step. */
	active: string | null;
}

const number = (id: string) => Number(id.slice(1));
/** Better: a smaller root; then a shorter distance; then a smaller sender. */
export function better(a: Config, b: Config): boolean {
	if (a.root !== b.root) return number(a.root) < number(b.root);
	if (a.distance !== b.distance) return a.distance < b.distance;
	return number(a.sender) < number(b.sender);
}

/** A switch's view, from the best message it heard on each port. */
export function decide(me: string, best: Record<string, Config | undefined>): Decision {
	let root = me;
	let distance = 0;
	let via: string | null = null;
	let top: Config | null = null;
	for (const [neighbour, heard] of Object.entries(best)) {
		// Only a smaller root beats (me, 0, me); among those, the best message wins.
		if (!heard || number(heard.root) >= number(me)) continue;
		if (!top || better(heard, top)) {
			top = heard;
			via = neighbour;
		}
	}
	if (top) {
		root = top.root;
		distance = top.distance + 1;
	}
	const mine = { root, distance, sender: me };
	const ports = Object.fromEntries(
		Object.entries(best).map(([neighbour, heard]): [string, Role] => [
			neighbour,
			neighbour === via ? 'root' : !heard || better(mine, heard) ? 'designated' : 'blocked'
		])
	);
	return { root, distance, via, ports };
}

const same = (a: Decision, b: Decision) => JSON.stringify(a) === JSON.stringify(b);
const list = (ids: string[]) => (ids.length ? ids.join(', ') : '—');
export const show = (d: Decision) => `(${d.root}, ${d.distance})`;

export const model: Model<StpValues, StpState> = {
	*run({ params }) {
		const { devices, links } = buildNetwork(params.network);
		const ids = devices
			.filter((d) => !d.host)
			.map((d) => d.id)
			.sort((a, b) => number(a) - number(b));
		const isSwitch = new Set(ids);
		const neighbours = (id: string) =>
			links
				.filter((l) => (l.a === id || l.b === id) && isSwitch.has(l.a) && isSwitch.has(l.b))
				.map((l) => (l.a === id ? l.b : l.a));
		// The best message heard per port; at first nothing, so every switch is its own root.
		const best: Record<string, Record<string, Config | undefined>> = Object.fromEntries(
			ids.map((id) => [id, Object.fromEntries(neighbours(id).map((n) => [n, undefined]))])
		);
		let switches = Object.fromEntries(ids.map((id) => [id, decide(id, best[id]!)]));
		let round = 0;
		let messages = 0;
		let t = 0;
		const blocked = () =>
			Object.values(switches)
				.flatMap((d) => Object.values(d.ports))
				.filter((r) => r === 'blocked').length;
		const frame = (
			key: string,
			values: MessageValues,
			codeLine: string,
			extra: Partial<StpState> = {}
		): Frame<StpState> => ({
			t: t++,
			state: { devices, links, switches, sending: [], active: null, ...extra },
			explain: { key, values: { round, ...values } },
			codeLine,
			stats: { round, messages, blocked: blocked() }
		});

		yield frame('start', {}, 'start');
		// Each round the root's news travels one hop further; the network is small.
		while (round < ids.length + 2) {
			round++;
			const sending = ids.flatMap((id) => {
				const d = switches[id]!;
				return Object.entries(d.ports)
					.filter(([, role]) => role === 'designated')
					.map(([to]) => ({ root: d.root, distance: d.distance, sender: id, to }));
			});
			messages += sending.length;
			yield frame('send', { count: sending.length }, 'send', { sending });
			for (const { to, ...config } of sending) {
				const old = best[to]![config.sender];
				if (!old || better(config, old)) best[to]![config.sender] = config;
			}

			let changes = 0;
			for (const id of ids) {
				const before = switches[id]!;
				const after = decide(id, best[id]!);
				if (same(before, after)) continue;
				changes++;
				switches = { ...switches, [id]: after };
				const having = (d: Decision, role: Role) =>
					list(Object.keys(d.ports).filter((n) => d.ports[n] === role));
				const values = {
					me: id,
					root: after.root,
					distance: after.distance,
					via: after.via ?? '—',
					designated: having(after, 'designated'),
					blocked: having(after, 'blocked')
				};
				const learned =
					before.root !== after.root ||
					before.distance !== after.distance ||
					before.via !== after.via;
				if (learned) yield frame('update.root', values, 'root', { active: id });
				// A new root port alone is told above; this is for designated and blocked ports.
				const roles = (d: Decision) => having(d, 'designated') + having(d, 'blocked');
				if (roles(before) !== roles(after) && Object.keys(after.ports).length > 1) {
					yield frame('update.ports', values, 'designated', { active: id });
				}
			}
			if (changes === 0) {
				yield frame('stable', { blocked: blocked() }, 'until');
				return;
			}
		}
	}
};

export const pseudocode = (): CodeLine[] => [
	{
		id: 'start',
		text: 'each switch S: root = S; d = 0   (until it learns otherwise, it is the root)'
	},
	{ id: 'period', text: 'periodically:' },
	{ id: 'send', text: '  send config (root, d, S) on every port where S is designated' },
	{
		id: 'receive',
		text: '  on config (Y, d, X) at port p: if it is better than best[p], keep it as best[p]'
	},
	{
		id: 'better',
		text: '  better = smaller root; if equal, smaller d; if equal, smaller sender X'
	},
	{
		id: 'root',
		text: '  if some best[p] is better than (S, 0, S): root port = that p; root = Y; d = d of best[p] + 1'
	},
	{
		id: 'designated',
		text: '  designated for port p if (root, d, S) is better than best[p]; other ports are blocked'
	},
	{
		id: 'until',
		text: 'until no switch changes anything: only root and designated ports forward frames'
	}
];
