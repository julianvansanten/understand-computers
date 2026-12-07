import type { Frame, Model } from '#lib/platform/engine/model.ts';
import { createRng, randomInt } from '#lib/platform/engine/rng.ts';
import { show, type Hs } from '#lib/platform/haskell.ts';
import type { MessageValues } from '#lib/platform/i18n/translate.ts';
import type { FoldValues } from './parameters.ts';

export type Fn = 'minus' | 'reverse' | 'evens';

export const isLeft = (params: FoldValues) => params.op === 'foldl' || params.op === 'scanl';
export const fnOf = (params: FoldValues): Fn =>
	isLeft(params) ? params.functionL : params.functionR;
export const startValue = (fn: Fn): Hs => (fn === 'minus' ? 0 : []);

/** Brackets around anything that is not a single token, as Haskell needs for an argument. */
const wrap = (text: string) => (/^-|\s/.test(text) ? `(${text})` : text);

/** One application in code: foldl passes (acc, x), foldr passes (x, acc). */
function call(params: FoldValues, acc: string, x: number): string {
	const fn = fnOf(params);
	if (fn === 'minus') return isLeft(params) ? `${wrap(acc)} - ${x}` : `${x} - ${wrap(acc)}`;
	return fn === 'reverse' ? `flip (:) ${wrap(acc)} ${x}` : `keepEven ${x} ${wrap(acc)}`;
}

function combine(params: FoldValues, acc: Hs, x: number): Hs {
	const fn = fnOf(params);
	if (fn === 'minus') return isLeft(params) ? (acc as number) - x : x - (acc as number);
	if (fn === 'reverse') return [x, ...(acc as number[])];
	return x % 2 === 0 ? [x, ...(acc as number[])] : acc;
}

/** The whole expression still to evaluate, with the part done so far as its value. */
function expression(params: FoldValues, acc: Hs, remaining: number[]): string {
	const xs = isLeft(params) ? remaining : [...remaining].reverse();
	return xs.reduce((text, x) => call(params, text, x), show(acc));
}

export interface FoldState {
	xs: number[];
	/** Accumulators between the nodes: index k sits left of element k; null is not computed yet. */
	accs: (Hs | null)[];
	current: number | null;
	phase: 'take' | 'apply' | null;
	expression: string;
	result: string | null;
}

export function generate(params: FoldValues, seed: number) {
	const rng = createRng(seed);
	return { xs: Array.from({ length: params.size }, () => randomInt(rng, 1, 9)) };
}

/** Every accumulator, which is what scanl and scanr return. */
export function accumulators(params: FoldValues, xs: number[]): Hs[] {
	const accs: Hs[] = new Array(xs.length + 1);
	if (isLeft(params)) {
		accs[0] = startValue(fnOf(params));
		xs.forEach((x, i) => (accs[i + 1] = combine(params, accs[i]!, x)));
	} else {
		accs[xs.length] = startValue(fnOf(params));
		for (let i = xs.length - 1; i >= 0; i--) accs[i] = combine(params, accs[i + 1]!, xs[i]!);
	}
	return accs;
}

/** What the fold returns: the last accumulator for foldl, the first for foldr. */
export const foldResult = (params: FoldValues, xs: number[]) => {
	const accs = accumulators(params, xs);
	return isLeft(params) ? accs.at(-1)! : accs[0]!;
};

export function result(params: FoldValues, xs: number[]): string {
	return show(params.op.startsWith('scan') ? accumulators(params, xs) : foldResult(params, xs));
}

export const model: Model<FoldValues, FoldState> = {
	*run({ params, seed }) {
		const { xs } = generate(params, seed);
		const left = isLeft(params);
		let acc = startValue(fnOf(params));
		let accs: (Hs | null)[] = [...xs.map((): Hs | null => null), null].with(
			left ? 0 : xs.length,
			acc
		);
		let applications = 0;
		let t = 0;
		const frame = (
			key: string,
			values: MessageValues,
			remaining: number[],
			current: number | null = null,
			phase: FoldState['phase'] = null,
			done: string | null = null
		): Frame<FoldState> => ({
			t: t++,
			state: {
				xs,
				accs,
				current,
				phase,
				expression: expression(params, acc, remaining),
				result: done
			},
			explain: { key, values },
			stats: { applications }
		});

		yield frame(xs.length ? `start.${params.op}` : 'empty', { z: show(acc) }, xs);
		for (const i of left ? [...xs.keys()] : [...xs.keys()].reverse()) {
			const x = xs[i]!;
			const remaining = left ? xs.slice(i) : xs.slice(0, i + 1);
			yield frame('take', { acc: show(acc), x }, remaining, i, 'take');
			const step = call(params, show(acc), x);
			acc = combine(params, acc, x);
			applications++;
			accs = accs.with(left ? i + 1 : i, acc);
			yield frame(
				'apply',
				{ call: step, value: show(acc) },
				left ? xs.slice(i + 1) : xs.slice(0, i),
				i,
				'apply'
			);
		}
		const done = result(params, xs);
		const key = params.op.startsWith('scan') ? `done.${params.op}` : 'done.fold';
		yield frame(key, { result: done, fold: show(acc) }, [], null, null, done);
	}
};
