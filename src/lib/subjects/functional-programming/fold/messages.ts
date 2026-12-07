import { defineMessages } from '#lib/platform/i18n/translate.ts';

export const messages = defineMessages({
	nl: {
		'stage.label': 'De lijst, de keten van f-toepassingen met de tussenstanden en de uitkomst',
		'param.op': 'Functie',
		'param.op.foldl': 'foldl',
		'param.op.foldr': 'foldr',
		'param.op.scanl': 'scanl',
		'param.op.scanr': 'scanr',
		'param.functionL': 'Functie f',
		'param.functionL.minus': '(-), start 0',
		'param.functionL.reverse': 'flip (:), start []',
		'param.functionR': 'Functie f',
		'param.functionR.minus': '(-), start 0',
		'param.functionR.evens': 'keepEven, start []',
		'param.size': 'Aantal elementen',
		'stat.applications': 'Keer f toegepast',
		'legend.idle': 'Nog niet aan de beurt',
		'legend.candidate': 'Gepakt',
		'legend.active': 'f wordt toegepast',
		'legend.done': 'Verwerkt',
		'start.foldl':
			'foldl begint links met startwaarde {z} en verwerkt de lijst van links naar rechts.',
		'start.foldr':
			'foldr begint rechts met startwaarde {z} en verwerkt de lijst van rechts naar links.',
		'start.scanl': 'scanl werkt als foldl, maar bewaart elke tussenstand, te beginnen met {z}.',
		'start.scanr': 'scanr werkt als foldr, maar bewaart elke tussenstand, eindigend met {z}.',
		empty: 'De lijst is leeg: f wordt nooit aangeroepen en de startwaarde {z} is het antwoord.',
		take: 'Combineer de tussenstand {acc} met {x}.',
		apply: '{call} = {value}',
		'done.fold': 'Klaar: {result}',
		'done.scanl': 'Klaar: {result}. De laatste waarde, {fold}, is wat foldl geeft.',
		'done.scanr': 'Klaar: {result}. De eerste waarde, {fold}, is wat foldr geeft.'
	},
	en: {
		'stage.label':
			'The list, the chain of applications of f with intermediate results, and the result',
		'param.op': 'Function',
		'param.op.foldl': 'foldl',
		'param.op.foldr': 'foldr',
		'param.op.scanl': 'scanl',
		'param.op.scanr': 'scanr',
		'param.functionL': 'Function f',
		'param.functionL.minus': '(-), start 0',
		'param.functionL.reverse': 'flip (:), start []',
		'param.functionR': 'Function f',
		'param.functionR.minus': '(-), start 0',
		'param.functionR.evens': 'keepEven, start []',
		'param.size': 'Number of elements',
		'stat.applications': 'Times f was applied',
		'legend.idle': 'Not its turn yet',
		'legend.candidate': 'Taken',
		'legend.active': 'f is being applied',
		'legend.done': 'Processed',
		'start.foldl':
			'foldl starts on the left with start value {z} and works through the list from left to right.',
		'start.foldr':
			'foldr starts on the right with start value {z} and works through the list from right to left.',
		'start.scanl':
			'scanl works like foldl, but keeps every intermediate result, starting with {z}.',
		'start.scanr': 'scanr works like foldr, but keeps every intermediate result, ending with {z}.',
		empty: 'The list is empty: f is never called and the start value {z} is the answer.',
		take: 'Combine the result so far, {acc}, with {x}.',
		apply: '{call} = {value}',
		'done.fold': 'Done: {result}',
		'done.scanl': 'Done: {result}. The last value, {fold}, is what foldl returns.',
		'done.scanr': 'Done: {result}. The first value, {fold}, is what foldr returns.'
	}
});
