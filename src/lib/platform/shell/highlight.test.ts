import { expect, it } from 'vitest';
import { codeLines, highlight } from './highlight.ts';

const show = (text: string) =>
	highlight(text)
		.map((t) => (t.kind === 'plain' ? t.text : `[${t.kind}:${t.text}]`))
		.join('');

it('marks keywords, numbers and calls', () => {
	expect(show('  for i from 0 to end-1:')).toBe(
		'  [keyword:for] i [keyword:from] [number:0] [keyword:to] end-[number:1]:'
	);
	expect(show('sort(left), sort(right)')).toBe('[call:sort](left), [call:sort](right)');
	expect(show('if a[i+1] > a[i]: stop')).toBe(
		'[keyword:if] a[i+[number:1]] > a[i]: [keyword:stop]'
	);
});

it('leaves words that only contain a keyword alone', () => {
	expect(show('format fore iffy 2x')).toBe('format fore iffy 2x');
});

it('always gives the line back', () => {
	for (const line of ['', '   ', 'x', 'while frontier is not empty:', 'a(b(c(1)))']) {
		expect(
			highlight(line)
				.map((t) => t.text)
				.join('')
		).toBe(line);
	}
});

it('marks Python keywords, strings and comments only in Python', () => {
	expect(show2('if x is None:  # "done"', 'python')).toBe(
		'[keyword:if] x [keyword:is] [keyword:None]:  [comment:# "done"]'
	);
	expect(show2('p = "last" in a', 'python')).toBe('p = [string:"last"] [keyword:in] a');
	expect(show2('a[end] is in place')).toBe('a[end] is in place');
});

it('marks a block of lines from begin to end', () => {
	const source = 'a = 1  # @split begin\nb = 2\nc = 3  # @split end\nd = 4  # @rest\ne = 5';
	expect(codeLines(source).map((line) => `${line.id}:${line.text}`)).toEqual([
		'split:a = 1',
		'split:b = 2',
		'split:c = 3',
		'rest:d = 4',
		'line-4:e = 5'
	]);
});

it('handles Java comments, keywords and // markers', () => {
	expect(show2('int i = 0; // @take', 'java')).toBe(
		'[keyword:int] i = [number:0]; [comment:// @take]'
	);
	expect(codeLines('} // @rest end\nx++;').map((line) => line.text)).toEqual(['}', 'x++;']);
});

it('reads line markers and hides them', () => {
	expect(codeLines('def f(a):\n    return a  # @done\n\n')).toEqual([
		{ id: 'line-0', text: 'def f(a):' },
		{ id: 'done', text: '    return a' }
	]);
});

function show2(text: string, language?: string) {
	return highlight(text, language)
		.map((t) => (t.kind === 'plain' ? t.text : `[${t.kind}:${t.text}]`))
		.join('');
}
