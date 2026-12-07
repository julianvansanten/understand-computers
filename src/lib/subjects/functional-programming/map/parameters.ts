import {
	choice,
	defineParameters,
	range,
	type ParameterValues
} from '#lib/platform/engine/parameters.ts';

export const parameters = defineParameters({
	structure: choice(['list', 'tree', 'maybe'], 'list'),
	fn: choice(['double', 'even', 'length'], 'double'),
	size: range({ min: 0, max: 7, step: 1, default: 5, when: (v) => v.structure !== 'maybe' }),
	maybe: choice(['just', 'nothing'], 'just', { when: (v) => v.structure === 'maybe' })
});
export type MapValues = ParameterValues<typeof parameters>;
