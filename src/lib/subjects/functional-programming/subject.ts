import type { SubjectInfo } from '#lib/platform/visualization.ts';

export default {
	order: 3,
	accent: 'purple',
	icon: 'M6 4h3l9 16M12 11l-6 9',
	text: {
		nl: {
			title: 'Functioneel programmeren',
			description: 'Zie hoe map, zip en fold een functie op een hele lijst toepassen.'
		},
		en: {
			title: 'Functional programming',
			description: 'See how map, zip and fold apply a function to a whole list.'
		}
	}
} satisfies SubjectInfo;
