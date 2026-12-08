import type { SubjectInfo } from '#lib/platform/visualization.ts';

export default {
	order: 4,
	accent: 'orange',
	icon: 'M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16',
	text: {
		nl: {
			title: 'Talen en compilers',
			description: 'Zie hoe een parser een grammatica leest: van FIRST en FOLLOW tot LL(1).'
		},
		en: {
			title: 'Languages and compilers',
			description: 'See how a parser reads a grammar: from FIRST and FOLLOW to LL(1).'
		}
	}
} satisfies SubjectInfo;
