import { defineMessages } from '#lib/platform/i18n/translate.ts';

export const messages = defineMessages({
	nl: {
		'stage.label': 'Grammatica met de {set}-verzamelingen',
		'param.set': 'Bereken',
		'param.set.first': 'FIRST',
		'param.set.follow': 'FOLLOW',
		'param.set.start': 'START en LL(1)',
		'param.grammar': 'Grammatica',
		'param.grammar.slide1': 'A → a B …',
		'param.grammar.slide2': 'A → B a …',
		'param.grammar.slide3': 'A → B C | a …',
		'param.grammar.expression': 'Expressies (uit het boek)',
		'param.grammar.left-recursive': 'Expr → Expr + num …',
		'stat.round': 'Ronde',
		'stat.changes': 'Symbolen toegevoegd',
		'legend.idle': 'Niet aan de beurt',
		'legend.candidate': 'Regel of verzameling die gelezen wordt',
		'legend.active': 'Symbool βᵢ, of verzameling die net bijgewerkt is',
		'legend.done': 'Gegroeid in deze ronde',
		'legend.failed': 'Overlap: geen LL(1)',
		'table.title': '{set} per ronde',
		'table.start': 'START',
		'result.yes': 'LL(1): geen overlap',
		'result.no': 'Geen LL(1): START-verzamelingen overlappen',
		'known.terminals': 'FIRST van een terminal, eof of ε is dat symbool zelf.',
		'known.first': 'FIRST (al berekend)',
		'known.follow': 'FOLLOW (al berekend)',
		'known.symbol': 'Symbool',
		'first.init':
			'Begin: FIRST van een terminal, eof en ε is dat symbool zelf. FIRST van elke nonterminal is nog leeg (∅).',
		round:
			'Ronde {round}: loop alle regels langs. {set} wordt ter plekke bijgewerkt, dus wat er net bij kwam, telt meteen mee.',
		'first.rhs': 'rhs begint met FIRST({symbol}) zonder ε: {rhs}.',
		'first.add':
			'ε zit in FIRST({symbol}), dus {symbol} kan leeg zijn. Tel ook FIRST({next}) zonder ε mee: rhs = {rhs}.',
		'first.stop':
			'ε zit niet in FIRST({symbol}): wat erna komt, kan nooit vooraan staan. Stop, trailing = false.',
		'first.epsilon':
			'Ook {symbol} kan leeg zijn, dus de hele rechterkant kan leeg zijn: ε komt in rhs. rhs = {rhs}.',
		'update.grew': '{set}({lhs}) krijgt er {added} bij en is nu {now}.',
		'update.same': '{set}({lhs}) blijft {now}: niets nieuws.',
		stable: 'In ronde {round} veranderde geen enkele {set}-verzameling meer: klaar.',
		'follow.init':
			'Begin: na het startsymbool {start} komt het einde van de invoer, dus FOLLOW({start}) bevat eof. De rest is nog leeg.',
		'follow.trailer':
			'TRAILER begint als FOLLOW({lhs}) = {trailer}: wat na {lhs} komt, kan ook na het laatste symbool van deze regel komen.',
		'follow.empty': '{lhs} → ε heeft geen symbolen: deze regel voegt niets toe.',
		'follow.terminal':
			'{symbol} is een terminal: vlak vóór {symbol} volgt altijd {symbol}. TRAILER wordt alleen {symbol}.',
		'follow.accumulate':
			'ε zit in FIRST({symbol}): {symbol} kan leeg zijn, dus wat erna kwam, kan ook verder naar links volgen. TRAILER groeit met FIRST({symbol}) zonder ε: {trailer}.',
		'follow.replace':
			'ε zit niet in FIRST({symbol}): vóór {symbol} volgt altijd iets uit FIRST({symbol}). TRAILER = {trailer}.',
		'start.intro':
			'FIRST en FOLLOW zijn al berekend (zie het paneel ernaast). Nu krijgt elke regel een START-verzameling: de tokens waaraan de parser ziet dat hij die regel moet kiezen.',
		'start.first': '{production}: START begint met FIRST({symbol}) zonder ε: {start}.',
		'start.next': 'ε zit in FIRST({symbol}): kijk ook naar {next}. START = {start}.',
		'start.follow':
			'De hele rechterkant kan leeg zijn. Dan beslist wat na {lhs} komt: voeg FOLLOW({lhs}) toe. START = {start}.',
		'check.ok':
			'De regels voor {lhs} delen geen tokens: de parser weet steeds welke regel hij moet kiezen.',
		'check.overlap':
			'Overlap bij {lhs}: bij {tokens} weet de parser niet welke regel hij moet kiezen.',
		'verdict.yes': 'Nergens overlap: de grammatica is LL(1). Eén token vooruitkijken is genoeg.',
		'verdict.no': 'Er is overlap: de grammatica is niet LL(1).'
	},
	en: {
		'stage.label': 'Grammar with the {set} sets',
		'param.set': 'Compute',
		'param.set.first': 'FIRST',
		'param.set.follow': 'FOLLOW',
		'param.set.start': 'START and LL(1)',
		'param.grammar': 'Grammar',
		'param.grammar.slide1': 'A → a B …',
		'param.grammar.slide2': 'A → B a …',
		'param.grammar.slide3': 'A → B C | a …',
		'param.grammar.expression': 'Expressions (from the book)',
		'param.grammar.left-recursive': 'Expr → Expr + num …',
		'stat.round': 'Round',
		'stat.changes': 'Symbols added',
		'legend.idle': 'Not its turn',
		'legend.candidate': 'Rule or set being read',
		'legend.active': 'Symbol βᵢ, or set just updated',
		'legend.done': 'Grew in this round',
		'legend.failed': 'Overlap: not LL(1)',
		'table.title': '{set} per round',
		'table.start': 'START',
		'result.yes': 'LL(1): no overlap',
		'result.no': 'Not LL(1): START sets overlap',
		'known.terminals': 'FIRST of a terminal, eof or ε is that symbol itself.',
		'known.first': 'FIRST (already computed)',
		'known.follow': 'FOLLOW (already computed)',
		'known.symbol': 'Symbol',
		'first.init':
			'Start: FIRST of a terminal, eof and ε is that symbol itself. FIRST of every nonterminal is still empty (∅).',
		round:
			'Round {round}: go through all rules. {set} is updated in place, so what was just added counts right away.',
		'first.rhs': 'rhs starts as FIRST({symbol}) without ε: {rhs}.',
		'first.add':
			'ε is in FIRST({symbol}), so {symbol} can be empty. Also count FIRST({next}) without ε: rhs = {rhs}.',
		'first.stop':
			'ε is not in FIRST({symbol}): what comes after it can never be in front. Stop, trailing = false.',
		'first.epsilon':
			'{symbol} can be empty too, so the whole right-hand side can be empty: ε goes into rhs. rhs = {rhs}.',
		'update.grew': '{set}({lhs}) gains {added} and is now {now}.',
		'update.same': '{set}({lhs}) stays {now}: nothing new.',
		stable: 'In round {round} no {set} set changed any more: done.',
		'follow.init':
			'Start: after the start symbol {start} comes the end of the input, so FOLLOW({start}) contains eof. The rest is still empty.',
		'follow.trailer':
			'TRAILER starts as FOLLOW({lhs}) = {trailer}: what comes after {lhs} can also come after the last symbol of this rule.',
		'follow.empty': '{lhs} → ε has no symbols: this rule adds nothing.',
		'follow.terminal':
			'{symbol} is a terminal: right before {symbol}, {symbol} always follows. TRAILER becomes just {symbol}.',
		'follow.accumulate':
			'ε is in FIRST({symbol}): {symbol} can be empty, so what came after it can also follow further left. TRAILER grows with FIRST({symbol}) without ε: {trailer}.',
		'follow.replace':
			'ε is not in FIRST({symbol}): before {symbol}, something from FIRST({symbol}) always follows. TRAILER = {trailer}.',
		'start.intro':
			'FIRST and FOLLOW are already computed (see the panel beside it). Now every rule gets a START set: the tokens that tell the parser to choose that rule.',
		'start.first': '{production}: START begins with FIRST({symbol}) without ε: {start}.',
		'start.next': 'ε is in FIRST({symbol}): look at {next} too. START = {start}.',
		'start.follow':
			'The whole right-hand side can be empty. Then what comes after {lhs} decides: add FOLLOW({lhs}). START = {start}.',
		'check.ok':
			'The rules for {lhs} share no tokens: the parser always knows which rule to choose.',
		'check.overlap': 'Overlap at {lhs}: on {tokens} the parser cannot tell which rule to choose.',
		'verdict.yes': 'No overlap anywhere: the grammar is LL(1). Looking one token ahead is enough.',
		'verdict.no': 'There is overlap: the grammar is not LL(1).'
	}
});
