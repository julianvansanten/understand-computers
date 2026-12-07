import type { Frame, Model } from '#lib/platform/engine/model.ts';
import { createRng, randomInt } from '#lib/platform/engine/rng.ts';
import { argument, show, type Hs } from '#lib/platform/haskell.ts';
import type { MessageValues } from '#lib/platform/i18n/translate.ts';
import type { FilterValues } from './parameters.ts';

const WORDS = ['id', 'map', 'zip', 'fold', 'head', 'tail', 'sum', 'curry', 'show', 'filter'];

export const predicates: Record<
	FilterValues['predicate'],
	{ test: (x: Hs) => boolean; code: string }
> = {
	even: { test: (x) => (x as number) % 2 === 0, code: 'even' },
	greater: { test: (x) => (x as number) > 5, code: '(> 5)' },
	isLong: { test: (x) => (x as string).length > 3, code: 'isLong' }
};

export interface Item {
	id: number;
	value: Hs;
	/** What the predicate said; null when not tested yet. */
	verdict: boolean | null;
}
export interface FilterState {
	items: Item[];
	/** Kept elements, in order: the output so far. */
	kept: Hs[];
	current: number | null;
	phase: 'take' | 'test' | 'decide' | null;
	result: string | null;
}

/** The input list: the code block uses it too, so both show the same values. */
export function generate(params: FilterValues, seed: number) {
	const rng = createRng(seed);
	const xs: Hs[] = Array.from({ length: params.size }, () =>
		params.predicate === 'isLong'
			? WORDS[randomInt(rng, 0, WORDS.length - 1)]!
			: randomInt(rng, 0, 9)
	);
	return { xs };
}

export const model: Model<FilterValues, FilterState> = {
	*run({ params, seed }) {
		const { xs } = generate(params, seed);
		const predicate = predicates[params.predicate];
		let items: Item[] = xs.map((value, id) => ({ id, value, verdict: null }));
		let kept: Hs[] = [];
		let tests = 0;
		let t = 0;
		const frame = (
			key: string,
			values: MessageValues,
			current: number | null = null,
			phase: FilterState['phase'] = null,
			result: string | null = null
		): Frame<FilterState> => ({
			t: t++,
			state: { items, kept, current, phase, result },
			explain: { key, values },
			stats: { tests, kept: kept.length }
		});

		yield frame(items.length ? 'start' : 'empty', { count: items.length });
		for (const { id, value } of items) {
			yield frame('take', { x: show(value) }, id, 'take');
			const verdict = predicate.test(value);
			tests++;
			items = items.with(id, { ...items[id]!, verdict });
			yield frame(
				'test',
				{ call: `${predicate.code} ${argument(value)}`, verdict: verdict ? 'True' : 'False' },
				id,
				'test'
			);
			if (verdict) kept = [...kept, value];
			yield frame(verdict ? 'keep' : 'drop', { x: show(value) }, id, 'decide');
		}
		const result = show(kept);
		yield frame('done', { result }, null, null, result);
	}
};
