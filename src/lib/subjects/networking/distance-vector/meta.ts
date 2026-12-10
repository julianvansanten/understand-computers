import type { VisualizationMeta } from '#lib/platform/visualization.ts';

export default {
	order: 2,
	level: 2,
	minutes: 25,
	curriculum: [],
	text: {
		nl: {
			title: 'Distance vector',
			description:
				'Zie hoe routers hun routeringstabellen opbouwen door alleen met hun buren afstanden uit te wisselen.',
			concepts: ['distance vector', 'Bellman-Ford', 'routeringstabel', 'RIP']
		},
		en: {
			title: 'Distance vector',
			description:
				'See how routers build their routing tables by exchanging distances with their neighbours only.',
			concepts: ['distance vector', 'Bellman-Ford', 'routing table', 'RIP']
		}
	}
} satisfies VisualizationMeta;
