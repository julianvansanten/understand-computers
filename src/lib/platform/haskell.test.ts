import { expect, it } from 'vitest';
import { argument, literal, show } from './haskell.ts';

it('shows values like Haskell does', () => {
	expect(show([3, -1, 4])).toBe('[3,-1,4]');
	expect(show([true, false])).toBe('[True,False]');
	expect(show(['map', 'zip'])).toBe('["map","zip"]');
	expect(show({ tuple: [3, { char: 'a' }] })).toBe("(3,'a')");
	expect(show([{ char: 'a' }, { char: 'b' }])).toBe('"ab"');
	expect(show([[], [1], [2, 1]])).toBe('[[],[1],[2,1]]');
	expect(literal([3, 1])).toBe('[3, 1]');
	expect(argument(-6)).toBe('(-6)');
	expect(argument(6)).toBe('6');
});
