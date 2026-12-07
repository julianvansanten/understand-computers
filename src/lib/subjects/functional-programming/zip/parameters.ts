import {
	choice,
	defineParameters,
	range,
	type ParameterValues
} from '#lib/platform/engine/parameters.ts';

export const parameters = defineParameters({
	mode: choice(['zip', 'zipWith'], 'zip'),
	fn: choice(['plus', 'append', 'replicate'], 'plus', { when: (v) => v.mode === 'zipWith' }),
	sizeA: range({ min: 0, max: 6, step: 1, default: 4 }),
	sizeB: range({ min: 0, max: 6, step: 1, default: 3 })
});
export type ZipValues = ParameterValues<typeof parameters>;
