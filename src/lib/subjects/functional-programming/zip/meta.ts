import type { VisualizationMeta } from '#lib/platform/visualization.ts';

export default {
	order: 3,
	level: 2,
	minutes: 15,
	curriculum: [],
	text: {
		nl: {
			title: 'zip en zipWith',
			description:
				'Combineer twee lijsten element voor element, en zie wat er gebeurt met elementen zonder partner.',
			concepts: ['hogere-ordefunctie', 'zip', 'zipWith', 'tupel']
		},
		en: {
			title: 'zip and zipWith',
			description:
				'Combine two lists element by element, and see what happens to elements without a partner.',
			concepts: ['higher-order function', 'zip', 'zipWith', 'tuple']
		}
	}
} satisfies VisualizationMeta;
