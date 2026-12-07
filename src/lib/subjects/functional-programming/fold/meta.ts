import type { VisualizationMeta } from '#lib/platform/visualization.ts';

export default {
	order: 4,
	level: 3,
	minutes: 25,
	curriculum: [],
	text: {
		nl: {
			title: 'fold en scan',
			description:
				'Vouw een lijst op tot één waarde met foldl en foldr, en zie met scanl en scanr elke tussenstand.',
			concepts: ['hogere-ordefunctie', 'foldl', 'foldr', 'scanl', 'scanr', 'accumulator']
		},
		en: {
			title: 'fold and scan',
			description:
				'Reduce a list to one value with foldl and foldr, and see every intermediate result with scanl and scanr.',
			concepts: ['higher-order function', 'foldl', 'foldr', 'scanl', 'scanr', 'accumulator']
		}
	}
} satisfies VisualizationMeta;
