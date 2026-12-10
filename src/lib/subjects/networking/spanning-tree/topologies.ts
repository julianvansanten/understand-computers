import type { StpValues } from './parameters.ts';

export interface Device {
	id: string;
	x: number;
	y: number;
	/** End nodes (squares) take no part in the algorithm. */
	host: boolean;
}
export interface Link {
	id: string;
	a: string;
	b: string;
}
export interface Network {
	devices: Device[];
	links: Link[];
}

/** Switch IDs are mixed up on purpose: the root is not simply the first one you look at. */
const networks: Record<
	StpValues['network'],
	{
		switches: Record<string, [number, number]>;
		hosts: Record<string, [number, number, string]>;
		links: string;
	}
> = {
	// Seven switches in a ring: S5 and S7 are equally far from the root, so the lower ID decides.
	ring: {
		switches: {
			S5: [470, 70],
			S7: [681, 130],
			S3: [733, 266],
			S6: [587, 374],
			S1: [353, 374],
			S4: [207, 266],
			S2: [259, 130]
		},
		hosts: { A: [840, 70, 'S7'], B: [100, 330, 'S4'], C: [220, 405, 'S1'] },
		links: 'S5-S7 S7-S3 S3-S6 S6-S1 S1-S4 S4-S2 S2-S5'
	},
	// Two core switches, every access switch connected to both: redundant, so full of loops.
	campus: {
		switches: {
			S2: [300, 90],
			S1: [640, 90],
			S5: [130, 290],
			S3: [300, 290],
			S7: [470, 290],
			S4: [640, 290],
			S6: [810, 290]
		},
		hosts: { A: [130, 400, 'S5'], B: [470, 400, 'S7'], C: [810, 400, 'S6'] },
		links: 'S1-S2 S1-S5 S1-S3 S1-S7 S1-S4 S1-S6 S2-S5 S2-S3 S2-S7 S2-S4 S2-S6'
	},
	// An irregular mesh; S6 is equally far via S2 and via S8, and picks S2 for its lower ID.
	mesh: {
		switches: {
			S4: [210, 100],
			S7: [420, 80],
			S2: [640, 100],
			S6: [840, 140],
			S5: [170, 300],
			S1: [400, 250],
			S8: [620, 300],
			S3: [830, 340]
		},
		hosts: { A: [90, 170, 'S4'], B: [900, 50, 'S6'], C: [170, 405, 'S5'] },
		links: 'S4-S7 S7-S2 S2-S6 S4-S1 S7-S1 S1-S2 S5-S1 S1-S8 S2-S8 S6-S8 S6-S3 S8-S3'
	}
};

export function buildNetwork(name: StpValues['network']): Network {
	const { switches, hosts, links } = networks[name];
	const pairs = [
		...links.split(' ').map((link) => link.split('-') as [string, string]),
		...Object.entries(hosts).map(([host, [, , to]]) => [to, host] as [string, string])
	];
	return {
		devices: [
			...Object.entries(switches).map(([id, [x, y]]) => ({ id, x, y, host: false })),
			...Object.entries(hosts).map(([id, [x, y]]) => ({ id, x, y, host: true }))
		],
		links: pairs.map(([a, b]) => ({ id: `${a}-${b}`, a, b }))
	};
}
