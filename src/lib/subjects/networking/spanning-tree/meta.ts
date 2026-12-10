import type { VisualizationMeta } from '#lib/platform/visualization.ts';

export default {
	order: 1,
	level: 2,
	minutes: 20,
	curriculum: [],
	text: {
		nl: {
			title: 'Spanning tree',
			description:
				'Zie hoe switches een root kiezen en poorten blokkeren, zodat een netwerk met lussen toch geen pakketjes laat rondzingen.',
			concepts: ['spanning tree', 'switch', 'root', 'lus', 'configuratiebericht']
		},
		en: {
			title: 'Spanning tree',
			description:
				'See how switches elect a root and block ports, so that a network with loops does not let frames circle forever.',
			concepts: ['spanning tree', 'switch', 'root', 'loop', 'configuration message']
		}
	}
} satisfies VisualizationMeta;
