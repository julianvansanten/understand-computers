export const EPSILON = 'ε';
export const EOF = 'eof';

export interface Rule {
	lhs: string;
	/** Empty for A → ε. */
	rhs: string[];
}

export interface Grammar {
	start: string;
	rules: Rule[];
	nonterminals: string[];
	terminals: string[];
}

/** Written as on the slides: one line per nonterminal, alternatives split by |, symbols by spaces. */
const sources = {
	slide1: ['A → a B', 'B → b C | ε', 'C → c'],
	slide2: ['A → B a', 'B → C b | ε', 'C → c'],
	slide3: ['A → B C | a', 'B → C b | ε', 'C → c B | ε'],
	// The book's expression grammar; its rules are numbered 0 to 11 in this order.
	expression: [
		'Goal → Expr',
		"Expr → Term Expr'",
		"Expr' → + Term Expr' | - Term Expr' | ε",
		"Term → Factor Term'",
		"Term' → × Factor Term' | ÷ Factor Term' | ε",
		'Factor → ( Expr ) | num | name'
	],
	'left-recursive': ['Expr → Expr + num | Expr - num | num']
};
export type GrammarId = keyof typeof sources;
export const grammarIds = Object.keys(sources) as GrammarId[];

function parse(lines: string[]): Grammar {
	const rules = lines.flatMap((line) => {
		const [lhs, alternatives] = line.split(' → ') as [string, string];
		return alternatives.split(' | ').map((alternative) => ({
			lhs,
			rhs: alternative === EPSILON ? [] : alternative.split(' ')
		}));
	});
	const nonterminals = [...new Set(rules.map((rule) => rule.lhs))];
	const terminals = [
		...new Set(rules.flatMap((rule) => rule.rhs).filter((s) => !nonterminals.includes(s)))
	];
	return { start: rules[0]!.lhs, rules, nonterminals, terminals };
}

export const grammar = (id: GrammarId): Grammar => parse(sources[id]);
