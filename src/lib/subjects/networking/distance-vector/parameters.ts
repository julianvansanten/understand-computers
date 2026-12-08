import {
	choice,
	defineParameters,
	range,
	type ParameterValues
} from '#lib/platform/engine/parameters.ts';

const nodes = ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const;

export const parameters = defineParameters({
	topology: choice(['book', 'line', 'ring'], 'book'),
	size: range({ min: 3, max: 7, step: 1, default: 7 }),
	costs: choice(['equal', 'random'], 'equal'),
	node: choice(nodes, 'A', { available: (v) => nodes.slice(0, v.size as number) })
});
export type DvValues = ParameterValues<typeof parameters>;
