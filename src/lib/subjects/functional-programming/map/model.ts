import type { Frame, Model } from '#lib/platform/engine/model.ts';
import { createRng, randomInt, type Rng } from '#lib/platform/engine/rng.ts';
import { argument, show, type Hs } from '#lib/platform/haskell.ts';
import type { MessageValues } from '#lib/platform/i18n/translate.ts';
import type { MapValues } from './parameters.ts';

/** Short words, so they fit in the boxes of a tree. */
const WORDS = [
	'id',
	'map',
	'zip',
	'fold',
	'head',
	'tail',
	'sum',
	'max',
	'fst',
	'show',
	'init',
	'elem'
];

export const functions: Record<MapValues['fn'], (x: Hs) => Hs> = {
	double: (x) => (x as number) * 2,
	even: (x) => (x as number) % 2 === 0,
	length: (x) => (x as string).length
};

export interface Item {
	id: number;
	input: Hs;
	output: Hs | null;
	/** Tree only: children (null is a Leaf), depth, and position from left to right. */
	left: number | null;
	right: number | null;
	depth: number;
	order: number;
}
export interface MapState {
	/** List elements in order, or tree nodes in the order fmap visits them. */
	items: Item[];
	root: number | null;
	current: number | null;
	phase: 'take' | 'apply' | 'write' | null;
	result: string | null;
}

/** The input for these parameters: the code block uses it too, so both show the same values. */
export function generate(params: MapValues, seed: number) {
	const rng = createRng(seed);
	const value = (): Hs =>
		params.fn === 'length' ? WORDS[randomInt(rng, 0, WORDS.length - 1)]! : randomInt(rng, 0, 9);
	const item = (input: Hs, depth = 0): Item => ({
		id: 0,
		input,
		output: null,
		left: null,
		right: null,
		depth,
		order: 0
	});
	const items: Item[] = [];
	let root: number | null = null;
	if (params.structure === 'list') {
		for (let i = 0; i < params.size; i++) items.push({ ...item(value()), id: i, order: i });
	} else if (params.structure === 'tree') {
		root = buildTree(params.size, 0, items, rng, value);
		let order = 0;
		const inOrder = (id: number | null) => {
			if (id === null) return;
			inOrder(items[id]!.left);
			items[id]!.order = order++;
			inOrder(items[id]!.right);
		};
		inOrder(root);
	} else if (params.maybe === 'just') {
		items.push(item(value()));
	}
	return { items, root };
}

/** A random tree shape, at most four levels deep. Nodes are stored in preorder. */
function buildTree(
	n: number,
	depth: number,
	items: Item[],
	rng: Rng,
	value: () => Hs
): number | null {
	if (n === 0) return null;
	const cap = 2 ** (3 - depth) - 1;
	const leftSize = randomInt(rng, Math.max(0, n - 1 - cap), Math.min(n - 1, cap));
	const id = items.length;
	items.push({ id, input: value(), output: null, left: null, right: null, depth, order: 0 });
	items[id]!.left = buildTree(leftSize, depth + 1, items, rng, value);
	items[id]!.right = buildTree(n - 1 - leftSize, depth + 1, items, rng, value);
	return id;
}

/** A tree as Haskell's derived Show writes it. */
export function showTree(items: Item[], id: number | null, side: 'input' | 'output'): string {
	if (id === null) return 'Leaf';
	const node = items[id]!;
	const sub = (child: number | null) =>
		child === null ? 'Leaf' : `(${showTree(items, child, side)})`;
	return `Node ${argument(node[side]!)} ${sub(node.left)} ${sub(node.right)}`;
}

export function showResult(params: MapValues, items: Item[], root: number | null): string {
	if (params.structure === 'list') return show(items.map((item) => item.output!));
	if (params.structure === 'tree') return showTree(items, root, 'output');
	return items.length ? `Just ${argument(items[0]!.output!)}` : 'Nothing';
}

export const model: Model<MapValues, MapState> = {
	*run({ params, seed }) {
		const generated = generate(params, seed);
		let items = generated.items;
		const { root } = generated;
		const apply = functions[params.fn];
		let applications = 0;
		let t = 0;
		const frame = (
			key: string,
			values: MessageValues,
			current: number | null = null,
			phase: MapState['phase'] = null,
			result: string | null = null
		): Frame<MapState> => ({
			t: t++,
			state: { items, root, current, phase, result },
			explain: { key, values },
			stats: { applications }
		});

		if (params.structure === 'maybe' && !items.length) {
			yield frame('nothing', {});
		} else if (!items.length) {
			yield frame(`empty.${params.structure}`, {});
		} else {
			yield frame(`start.${params.structure}`, { count: items.length });
			for (const { id } of items) {
				const x = items[id]!.input;
				yield frame('take', { x: show(x) }, id, 'take');
				const y = apply(x);
				applications++;
				yield frame('apply', { fn: params.fn, x: argument(x), y: show(y) }, id, 'apply');
				items = items.with(id, { ...items[id]!, output: y });
				yield frame('write', { y: show(y) }, id, 'write');
			}
		}
		const result = showResult(params, items, root);
		yield frame('done', { result }, null, null, result);
	}
};
