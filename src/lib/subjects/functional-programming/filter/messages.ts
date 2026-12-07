import { defineMessages } from '#lib/platform/i18n/translate.ts';

export const messages = defineMessages({
	nl: {
		'stage.label': 'De invoerlijst, het predicaat p per element en de elementen die overblijven',
		'param.predicate': 'Predicaat p',
		'param.predicate.even': 'even',
		'param.predicate.greater': '(> 5)',
		'param.predicate.isLong': 'isLong (meer dan 3 letters)',
		'param.size': 'Aantal elementen',
		'stat.tests': 'Keer p getest',
		'stat.kept': 'Overgehouden',
		'legend.idle': 'Nog niet aan de beurt',
		'legend.candidate': 'Gepakt',
		'legend.active': 'Wordt getest',
		'legend.done': 'Blijft over (True)',
		'legend.failed': 'Valt af (False)',
		start:
			'filter test elk van de {count} elementen met p, en houdt alleen de elementen over waarvoor p True geeft.',
		empty: 'De lijst is leeg: filter p [] = [], en p wordt niet aangeroepen.',
		take: 'Pak {x}.',
		test: 'Test: {call} = {verdict}.',
		keep: '{x} blijft over en komt achteraan in de uitvoer.',
		drop: '{x} valt af.',
		done: 'Klaar: {result}'
	},
	en: {
		'stage.label': 'The input list, the predicate p per element and the elements that remain',
		'param.predicate': 'Predicate p',
		'param.predicate.even': 'even',
		'param.predicate.greater': '(> 5)',
		'param.predicate.isLong': 'isLong (more than 3 letters)',
		'param.size': 'Number of elements',
		'stat.tests': 'Times p was tested',
		'stat.kept': 'Kept',
		'legend.idle': 'Not its turn yet',
		'legend.candidate': 'Taken',
		'legend.active': 'Being tested',
		'legend.done': 'Kept (True)',
		'legend.failed': 'Dropped (False)',
		start:
			'filter tests each of the {count} elements with p, and keeps only the elements for which p gives True.',
		empty: 'The list is empty: filter p [] = [], and p is never called.',
		take: 'Take {x}.',
		test: 'Test: {call} = {verdict}.',
		keep: '{x} is kept and goes at the end of the output.',
		drop: '{x} is dropped.',
		done: 'Done: {result}'
	}
});
