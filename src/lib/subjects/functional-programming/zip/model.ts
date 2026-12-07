import type { Frame, Model } from '#lib/platform/engine/model.ts';
import { createRng, randomInt, type Rng } from '#lib/platform/engine/rng.ts';
import { argument, show, type Hs } from '#lib/platform/haskell.ts';
import type { MessageValues } from '#lib/platform/i18n/translate.ts';
import type { ZipValues } from './parameters.ts';

export type Kind = 'zip' | ZipValues['fn'];
export type ElementType = 'Int' | 'Char' | 'String';

const pick = <T>(rng: Rng, options: T[]) => options[randomInt(rng, 0, options.length - 1)]!;
const letter = (rng: Rng): Hs => ({ char: pick(rng, [...'abcdefgh']) });

/** Each kind has its own lists, with element types and how one pair combines. */
export const kinds: Record<
	Kind,
	{
		types: [ElementType, ElementType];
		x: (rng: Rng) => Hs;
		y: (rng: Rng) => Hs;
		combine: (x: Hs, y: Hs) => Hs;
		/** How the step reads in code, such as `3 + 40`. */
		call: (x: Hs, y: Hs) => string;
	}
> = {
	zip: {
		types: ['Int', 'Char'],
		x: (rng) => randomInt(rng, 1, 9),
		y: letter,
		combine: (x, y) => ({ tuple: [x, y] }),
		call: (x, y) => `(${show(x)}, ${show(y)})`
	},
	plus: {
		types: ['Int', 'Int'],
		x: (rng) => randomInt(rng, 1, 9),
		y: (rng) => randomInt(rng, 1, 9) * 10,
		combine: (x, y) => (x as number) + (y as number),
		call: (x, y) => `${show(x)} + ${show(y)}`
	},
	append: {
		types: ['String', 'String'],
		x: (rng) => pick(rng, ['fold', 'scan', 'zip', 'map']),
		y: (rng) => pick(rng, ['l', 'r', 'With', 'M']),
		combine: (x, y) => (x as string) + (y as string),
		call: (x, y) => `${show(x)} ++ ${show(y)}`
	},
	replicate: {
		types: ['Int', 'Char'],
		x: (rng) => randomInt(rng, 1, 3),
		y: letter,
		combine: (x, y) => (y as { char: string }).char.repeat(x as number),
		call: (x, y) => `replicate ${argument(x)} ${show(y)}`
	}
};

export const kindOf = (params: ZipValues): Kind => (params.mode === 'zip' ? 'zip' : params.fn);

export interface ZipState {
	xs: Hs[];
	ys: Hs[];
	zs: (Hs | null)[];
	current: number | null;
	phase: 'take' | 'apply' | 'write' | null;
	/** Leftovers of the longer list have been dropped. */
	dropped: boolean;
	result: string | null;
}

/** The input lists: the code block uses them too, so both show the same values. */
export function generate(params: ZipValues, seed: number) {
	const rng = createRng(seed);
	const kind = kinds[kindOf(params)];
	const xs = Array.from({ length: params.sizeA }, () => kind.x(rng));
	const ys = Array.from({ length: params.sizeB }, () => kind.y(rng));
	return { xs, ys };
}

export const zipped = (params: ZipValues, xs: Hs[], ys: Hs[]) =>
	xs
		.slice(0, Math.min(xs.length, ys.length))
		.map((x, i) => kinds[kindOf(params)].combine(x, ys[i]!));

export const model: Model<ZipValues, ZipState> = {
	*run({ params, seed }) {
		const { xs, ys } = generate(params, seed);
		const kind = kinds[kindOf(params)];
		const pairs = Math.min(xs.length, ys.length);
		let zs: (Hs | null)[] = Array.from({ length: pairs }, () => null);
		let dropped = false;
		let combined = 0;
		let t = 0;
		const frame = (
			key: string,
			values: MessageValues,
			current: number | null = null,
			phase: ZipState['phase'] = null,
			result: string | null = null
		): Frame<ZipState> => ({
			t: t++,
			state: { xs, ys, zs, current, phase, dropped, result },
			explain: { key, values },
			stats: { combined }
		});

		yield frame(pairs ? `start.${params.mode}` : 'empty', { count: pairs });
		for (let i = 0; i < pairs; i++) {
			const [x, y] = [xs[i]!, ys[i]!];
			yield frame('take', { x: show(x), y: show(y) }, i, 'take');
			const z = kind.combine(x, y);
			combined++;
			yield frame(`apply.${params.mode}`, { call: kind.call(x, y), z: show(z) }, i, 'apply');
			zs = zs.with(i, z);
			yield frame('write', { z: show(z) }, i, 'write');
		}
		const leftover = Math.max(xs.length, ys.length) - pairs;
		if (leftover) {
			dropped = true;
			yield frame('drop', { count: leftover, list: xs.length > ys.length ? 'xs' : 'ys' });
		}
		const result = show(zs as Hs[]);
		yield frame('done', { result }, null, null, result);
	}
};
