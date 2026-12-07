import {
	choice,
	defineParameters,
	range,
	type ParameterValues
} from '#lib/platform/engine/parameters.ts';

const left = (v: Record<string, unknown>) => v.op === 'foldl' || v.op === 'scanl';

export const parameters = defineParameters({
	op: choice(['foldl', 'foldr', 'scanl', 'scanr'], 'foldl'),
	functionL: choice(['minus', 'reverse'], 'minus', { when: left }),
	functionR: choice(['minus', 'evens'], 'minus', { when: (v) => !left(v) }),
	size: range({ min: 0, max: 6, step: 1, default: 4 })
});
export type FoldValues = ParameterValues<typeof parameters>;
