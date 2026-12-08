import { createRng, randomInt } from '#lib/platform/engine/rng.ts';
import type { DvValues } from './parameters.ts';

export const NODE_IDS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const;

export interface Router {
	id: string;
	x: number;
	y: number;
}
export interface Link {
	id: string;
	a: string;
	b: string;
	cost: number;
}

// After figure 85 in Peterson & Davie, Computer Networks: A Systems Approach.
const BOOK_POSITIONS: [number, number][] = [
	[300, 255],
	[170, 145],
	[400, 125],
	[530, 215],
	[120, 320],
	[300, 395],
	[510, 360]
];

/** Positions for all seven routers; smaller networks use the first n. */
const positions: Record<DvValues['topology'], (i: number, n: number) => [number, number]> = {
	line: (i, n) => [90 + (i * 470) / Math.max(1, n - 1), 260],
	ring: (i, n) => {
		const angle = -Math.PI / 2 + (2 * Math.PI * i) / n;
		return [320 + 165 * Math.cos(angle), 250 + 145 * Math.sin(angle)];
	},
	book: (i) => BOOK_POSITIONS[i]!
};

/** The book's example network; cut to the first n routers it stays connected for every n >= 3. */
const BOOK = 'AB AC AE AF BC CD DG FG'.split(' ');

export function buildNetwork(params: DvValues, seed: number) {
	const n = params.size;
	const ids: string[] = NODE_IDS.slice(0, n);
	const routers: Router[] = ids.map((id, i) => {
		const [x, y] = positions[params.topology](i, n);
		return { id, x, y };
	});
	let pairs: string[];
	if (params.topology === 'book')
		pairs = BOOK.filter((p) => ids.includes(p[0]!) && ids.includes(p[1]!));
	else {
		pairs = ids.slice(1).map((id, i) => `${ids[i]}${id}`);
		if (params.topology === 'ring') pairs.push(`${ids[n - 1]}${ids[0]}`);
	}
	const rng = createRng(seed);
	const links: Link[] = pairs.map((pair) => ({
		id: pair,
		a: pair[0]!,
		b: pair[1]!,
		cost: params.costs === 'equal' ? 1 : randomInt(rng, 1, 5)
	}));
	return { routers, links };
}
