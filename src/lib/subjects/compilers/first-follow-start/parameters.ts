import { choice, defineParameters, type ParameterValues } from '#lib/platform/engine/parameters.ts';
import { grammarIds } from './grammars.ts';

export const parameters = defineParameters({
	set: choice(['first', 'follow', 'start'], 'first'),
	grammar: choice(grammarIds, 'slide1')
});
export type GrammarValues = ParameterValues<typeof parameters>;
