import type { CodeLine } from '../visualization.ts';

export type TokenKind = 'keyword' | 'number' | 'string' | 'comment' | 'call' | 'plain';

// shortcut: fixed word lists, so these words are also marked inside prose lines; enough for teaching code.
const keywords: Record<string, string> = {
	pseudocode: 'for|each|from|down|to|while|if|then|else|do|break|return|not|and|or|stop|done',
	python:
		'def|return|for|in|while|if|elif|else|not|and|or|is|None|True|False|break|continue|import|from|lambda|pass',
	java: 'public|private|static|final|class|void|int|double|boolean|var|new|return|for|while|if|else|switch|case|default|break|continue|import|null|true|false',
	haskell: 'data|deriving|instance|where|module|import|let|in|if|then|else|case|of|type|class'
};
const comments: Record<string, string> = { java: '//.*$', haskell: '--.*$' };

/** Splits a line of code into parts to color. Joined, they give the line back. */
export function highlight(
	text: string,
	language = 'pseudocode'
): { text: string; kind: TokenKind }[] {
	const words = keywords[language] ?? keywords.pseudocode;
	const pattern = new RegExp(
		`(${comments[language] ?? '#.*$'})|("[^"]*"|'[^']*')|\\b(${words})\\b|\\b(\\d+)\\b|\\b([a-z_]\\w*)(?=\\()`,
		'gi'
	);
	const tokens: { text: string; kind: TokenKind }[] = [];
	let last = 0;
	for (const match of text.matchAll(pattern)) {
		if (match.index > last) tokens.push({ text: text.slice(last, match.index), kind: 'plain' });
		const kinds = ['comment', 'string', 'keyword', 'number', 'call'] as const;
		tokens.push({ text: match[0], kind: kinds[match.slice(1).findIndex(Boolean)]! });
		last = match.index + match[0].length;
	}
	if (last < text.length) tokens.push({ text: text.slice(last), kind: 'plain' });
	return tokens;
}

/**
 * Turns a source file into lines to show, with markers that link lines to a model's frame.codeLine:
 * a trailing `# @id` (or `// @id`) marks one line; `# @id begin` and `# @id end` mark every line from the first to
 * the second. Markers are not shown.
 */
export function codeLines(source: string): CodeLine[] {
	let block: string | null = null;
	return source
		.trimEnd()
		.split('\n')
		.map((line, index) => {
			const marker = /\s*(?:#|\/\/) @([\w-]+)(?: (begin|end))?$/.exec(line);
			const text = marker ? line.slice(0, marker.index) : line;
			if (marker?.[2] === 'begin') block = marker[1]!;
			const id = block ?? marker?.[1] ?? `line-${index}`;
			if (marker?.[2] === 'end') block = null;
			return { id, text };
		});
}
