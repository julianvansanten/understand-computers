import { literal } from '#lib/platform/haskell.ts';
import { functions, generate, showResult, showTree } from './model.ts';
import type { MapValues } from './parameters.ts';

const definitions: Record<MapValues['fn'], string[]> = {
	double: ['double :: Int -> Int', 'double x = x * 2'],
	even: ['-- even :: Int -> Bool   (from the Prelude)'],
	length: ['-- length :: String -> Int   (from the Prelude)']
};

/** A complete program: haskell.test.ts compiles and runs it, so it must stay valid Haskell. */
export function haskell(params: MapValues, seed: number): string {
	const { items, root } = generate(params, seed);
	const type = params.fn === 'length' ? 'String' : 'Int';
	let header: string[];
	let input: string;
	if (params.structure === 'list') {
		header = ['-- map :: (a -> b) -> [a] -> [b]'];
		input = items.length ? literal(items.map((item) => item.input)) : `([] :: [${type}])`;
	} else if (params.structure === 'tree') {
		header = [
			'data Tree a = Node a (Tree a) (Tree a) | Leaf',
			'  deriving Show',
			'',
			'instance Functor Tree where',
			'  -- fmap :: (a -> b) -> Tree a -> Tree b',
			'  fmap _ Leaf = Leaf',
			'  fmap f (Node x l r) = Node (f x) (fmap f l) (fmap f r)'
		];
		input = root === null ? `(Leaf :: Tree ${type})` : `(${showTree(items, root, 'input')})`;
	} else {
		header = ['-- fmap :: (a -> b) -> Maybe a -> Maybe b'];
		input = items.length ? `(Just ${literal(items[0]!.input)})` : `(Nothing :: Maybe ${type})`;
	}
	const done = items.map((item) => ({ ...item, output: functions[params.fn](item.input) }));
	return [
		...header,
		'',
		...definitions[params.fn],
		'',
		'main :: IO ()',
		`main = print (${params.structure === 'list' ? 'map' : 'fmap'} ${params.fn} ${input})`,
		`-- ${showResult(params, done, root)}`
	].join('\n');
}
