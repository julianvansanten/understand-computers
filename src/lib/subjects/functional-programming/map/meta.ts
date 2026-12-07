import type { VisualizationMeta } from '#lib/platform/visualization.ts';

export default {
	order: 1,
	level: 2,
	minutes: 20,
	curriculum: [],
	text: {
		nl: {
			title: 'map en fmap',
			description:
				'Pas een functie toe op elk element van een lijst, een boom of een Maybe, en zie dat de vorm hetzelfde blijft.',
			concepts: ['hogere-ordefunctie', 'map', 'fmap', 'Functor']
		},
		en: {
			title: 'map and fmap',
			description:
				'Apply a function to every element of a list, a tree or a Maybe, and see that the shape stays the same.',
			concepts: ['higher-order function', 'map', 'fmap', 'Functor']
		}
	}
} satisfies VisualizationMeta;
