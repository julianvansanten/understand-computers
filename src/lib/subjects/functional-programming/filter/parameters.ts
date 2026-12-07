import {
	choice,
	defineParameters,
	range,
	type ParameterValues
} from '#lib/platform/engine/parameters.ts';

export const parameters = defineParameters({
	predicate: choice(['even', 'greater', 'isLong'], 'even'),
	size: range({ min: 0, max: 7, step: 1, default: 6 })
});
export type FilterValues = ParameterValues<typeof parameters>;
