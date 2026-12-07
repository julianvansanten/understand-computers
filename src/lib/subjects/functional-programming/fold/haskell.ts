import { literal } from '#lib/platform/haskell.ts';
import { fnOf, generate, result, startValue } from './model.ts';
import type { FoldValues } from './parameters.ts';

const signatures = {
	foldl: '-- foldl :: (b -> a -> b) -> b -> [a] -> b',
	foldr: '-- foldr :: (a -> b -> b) -> b -> [a] -> b',
	scanl: '-- scanl :: (b -> a -> b) -> b -> [a] -> [b]',
	scanr: '-- scanr :: (a -> b -> b) -> b -> [a] -> [b]'
};
const definitions = {
	minus: { name: '(-)', lines: ['-- (-) :: Int -> Int -> Int'] },
	reverse: { name: '(flip (:))', lines: ['-- flip (:) :: [Int] -> Int -> [Int]'] },
	evens: {
		name: 'keepEven',
		lines: ['keepEven :: Int -> [Int] -> [Int]', 'keepEven x acc = if even x then x : acc else acc']
	}
};

/** The call with its real arguments, such as `foldl (-) 0 [6, 1, 5]`. An empty list needs its type in code. */
export function call(params: FoldValues, xs: number[], typed = false): string {
	const list = xs.length || !typed ? literal(xs) : '([] :: [Int])';
	return `${params.op} ${definitions[fnOf(params)].name} ${literal(startValue(fnOf(params)))} ${list}`;
}

/** A complete program: model.test.ts compiles and runs it, so it must stay valid Haskell. */
export function haskell(params: FoldValues, seed: number): string {
	const { xs } = generate(params, seed);
	const fn = definitions[fnOf(params)];
	return [
		signatures[params.op],
		...fn.lines,
		'',
		'main :: IO ()',
		`main = print (${call(params, xs, true)})`,
		`-- ${result(params, xs)}`
	].join('\n');
}
