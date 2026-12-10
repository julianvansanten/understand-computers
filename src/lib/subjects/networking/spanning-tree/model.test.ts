import { describe, expect, it } from 'vitest';
import { collectFrames } from '#lib/platform/engine/model.ts';
import { better, decide, model } from './model.ts';
import type { StpValues } from './parameters.ts';

const networks: StpValues['network'][] = ['ring', 'campus', 'mesh'];
const run = (network: StpValues['network']) =>
	collectFrames(model, { params: { network }, seed: 1, actions: [] });

describe.each(networks)('%s', (network) => {
	const { frames, truncated } = run(network);
	const end = frames.at(-1)!;
	const { switches, links, devices } = end.state;
	const ids = Object.keys(switches);
	const switchLinks = links.filter((l) => l.a in switches && l.b in switches);

	it('has at least 7 switches, end nodes, and loops', () => {
		expect(ids.length).toBeGreaterThanOrEqual(7);
		expect(devices.some((d) => d.host)).toBe(true);
		expect(switchLinks.length).toBeGreaterThan(ids.length - 1);
	});

	it('settles, with the lowest ID as root for everyone', () => {
		expect(truncated).toBe(false);
		expect(end.explain.key).toBe('stable');
		for (const d of Object.values(switches)) expect(d.root).toBe('S1');
		expect(switches.S1!.via).toBeNull();
	});

	it('finds the shortest path to the root, ties going to the smaller ID', () => {
		// Breadth-first search from the root, independent of the model.
		const hops: Record<string, number> = { S1: 0 };
		const queue = ['S1'];
		const next = (id: string) =>
			switchLinks.filter((l) => l.a === id || l.b === id).map((l) => (l.a === id ? l.b : l.a));
		while (queue.length) {
			const id = queue.shift()!;
			for (const n of next(id).filter((n) => !(n in hops))) {
				hops[n] = hops[id]! + 1;
				queue.push(n);
			}
		}
		for (const id of ids) {
			expect(switches[id]!.distance, id).toBe(hops[id]);
			if (id === 'S1') continue;
			const closer = next(id)
				.filter((n) => hops[n] === hops[id]! - 1)
				.sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
			expect(switches[id]!.via, id).toBe(closer[0]);
		}
	});

	it('gives every link one designated end, and the open links form a tree', () => {
		const open = switchLinks.filter((l) => {
			const roles = [switches[l.a]!.ports[l.b], switches[l.b]!.ports[l.a]];
			expect(
				roles.filter((r) => r === 'designated'),
				l.id
			).toHaveLength(1);
			return !roles.includes('blocked');
		});
		expect(open).toHaveLength(ids.length - 1);
		const reached = new Set(['S1']);
		for (let i = 0; i < ids.length; i++) {
			for (const l of open) if (reached.has(l.a) || reached.has(l.b)) reached.add(l.a).add(l.b);
		}
		expect(reached.size).toBe(ids.length);
	});

	it('only explains port changes that say something', () => {
		for (const f of frames.filter((f) => f.explain.key === 'update.ports')) {
			expect([f.explain.values!.designated, f.explain.values!.blocked]).not.toEqual(['—', '—']);
		}
	});

	it('starts with every switch as its own root, and the news spreads one hop per round', () => {
		for (const [id, d] of Object.entries(frames[0]!.state.switches)) expect(d.root).toBe(id);
		expect(end.stats!.round).toBeLessThanOrEqual(
			Math.max(...ids.map((id) => switches[id]!.distance)) + 3
		);
	});
});

it('ring: S5 and S7 are equally far; the lower ID S5 is designated', () => {
	const { switches } = run('ring').frames.at(-1)!.state;
	expect(switches.S5!.ports.S7).toBe('designated');
	expect(switches.S7!.ports.S5).toBe('blocked');
});

it('campus: each access switch blocks its uplink to the second core', () => {
	const { switches } = run('campus').frames.at(-1)!.state;
	for (const id of ['S3', 'S4', 'S5', 'S6', 'S7']) {
		expect(switches[id]!.ports.S1).toBe('root');
		expect(switches[id]!.ports.S2).toBe('blocked');
	}
});

it('mesh: S6 first follows a wrong root, then the real one', () => {
	const { frames } = run('mesh');
	const roots = frames.map((f) => f.state.switches.S6!.root);
	expect(roots).toContain('S2');
	expect(roots.at(-1)).toBe('S1');
	expect(frames.at(-1)!.state.switches.S6!.via).toBe('S2');
});

it('compares messages as the book does', () => {
	const c = (root: string, distance: number, sender: string) => ({ root, distance, sender });
	expect(better(c('S1', 5, 'S9'), c('S2', 0, 'S2'))).toBe(true);
	expect(better(c('S1', 1, 'S9'), c('S1', 2, 'S3'))).toBe(true);
	expect(better(c('S1', 1, 'S3'), c('S1', 1, 'S5'))).toBe(true);
	expect(better(c('S1', 1, 'S5'), c('S1', 1, 'S3'))).toBe(false);
	expect(decide('S3', { S2: c('S2', 0, 'S2'), S5: c('S1', 1, 'S5') }).via).toBe('S5');
	expect(decide('S1', { S2: c('S2', 0, 'S2') }).ports.S2).toBe('designated');
});
