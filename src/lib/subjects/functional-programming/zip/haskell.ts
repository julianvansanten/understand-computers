import { literal, show, type Hs } from '#lib/platform/haskell.ts';
import { generate, kindOf, kinds, zipped, type ElementType } from './model.ts';
import type { ZipValues } from './parameters.ts';

const signatures = {
	zip: [],
	plus: ['-- (+) :: Int -> Int -> Int'],
	append: ['-- (++) :: String -> String -> String'],
	replicate: ['-- replicate :: Int -> Char -> String']
};
const functionName = { zip: '', plus: '(+) ', append: '(++) ', replicate: 'replicate ' };

/** An empty list needs its type in Haskell; a list of characters is written as a String. */
function list(values: Hs[], type: ElementType): string {
	if (type === 'Char')
		return JSON.stringify(values.map((v) => (v as { char: string }).char).join(''));
	return values.length ? literal(values) : `([] :: [${type}])`;
}

/** A complete program: model.test.ts compiles and runs it, so it must stay valid Haskell. */
export function haskell(params: ZipValues, seed: number): string {
	const { xs, ys } = generate(params, seed);
	const kind = kindOf(params);
	const [typeA, typeB] = kinds[kind].types;
	const call = params.mode === 'zip' ? 'zip ' : `zipWith ${functionName[kind]}`;
	return [
		params.mode === 'zip'
			? '-- zip :: [a] -> [b] -> [(a, b)]'
			: '-- zipWith :: (a -> b -> c) -> [a] -> [b] -> [c]',
		...signatures[kind],
		'',
		'main :: IO ()',
		`main = print (${call}${list(xs, typeA)} ${list(ys, typeB)})`,
		`-- ${show(zipped(params, xs, ys))}`
	].join('\n');
}
