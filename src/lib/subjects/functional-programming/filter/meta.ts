import type { VisualizationMeta } from '#lib/platform/visualization.ts';

export default {
	order: 2,
	level: 2,
	minutes: 15,
	curriculum: [],
	text: {
		nl: {
			title: 'filter',
			description:
				'Houd alleen de elementen over waarvoor een predicaat True geeft, en zie welke elementen afvallen.',
			concepts: ['hogere-ordefunctie', 'filter', 'predicaat', 'Bool']
		},
		en: {
			title: 'filter',
			description:
				'Keep only the elements for which a predicate gives True, and see which elements drop out.',
			concepts: ['higher-order function', 'filter', 'predicate', 'Bool']
		}
	}
} satisfies VisualizationMeta;
