import { literal, show } from '#lib/platform/haskell.ts';
import { generate, predicates } from './model.ts';
import type { FilterValues } from './parameters.ts';

const definitions: Record<FilterValues['predicate'], string[]> = {
	even: ['-- even :: Int -> Bool   (from the Prelude)'],
	greater: ['-- (> 5) :: Int -> Bool'],
	isLong: ['isLong :: String -> Bool', 'isLong w = length w > 3']
};

/** A complete program: model.test.ts compiles and runs it, so it must stay valid Haskell. */
export function haskell(params: FilterValues, seed: number): string {
	const { xs } = generate(params, seed);
	const predicate = predicates[params.predicate];
	const type = params.predicate === 'isLong' ? 'String' : 'Int';
	const list = xs.length ? literal(xs) : `([] :: [${type}])`;
	return [
		'-- filter :: (a -> Bool) -> [a] -> [a]',
		...definitions[params.predicate],
		'',
		'main :: IO ()',
		`main = print (filter ${predicate.code} ${list})`,
		`-- ${show(xs.filter(predicate.test))}`
	].join('\n');
}
