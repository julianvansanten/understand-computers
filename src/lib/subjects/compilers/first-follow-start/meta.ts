import type { VisualizationMeta } from '#lib/platform/visualization.ts';

export default {
	order: 1,
	level: 3,
	minutes: 30,
	curriculum: [],
	text: {
		nl: {
			title: 'FIRST, FOLLOW en START',
			description:
				'Bereken stap voor stap met welke tokens een regel kan beginnen en wat erna kan volgen, en zie of een grammatica LL(1) is.',
			concepts: ['FIRST', 'FOLLOW', 'START', 'LL(1)', 'parser']
		},
		en: {
			title: 'FIRST, FOLLOW and START',
			description:
				'Compute step by step which tokens a rule can start with and what can follow, and see whether a grammar is LL(1).',
			concepts: ['FIRST', 'FOLLOW', 'START', 'LL(1)', 'parser']
		}
	}
} satisfies VisualizationMeta;
