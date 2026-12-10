import { choice, defineParameters, type ParameterValues } from '#lib/platform/engine/parameters.ts';

export const parameters = defineParameters({
	network: choice(['ring', 'campus', 'mesh'], 'ring')
});
export type StpValues = ParameterValues<typeof parameters>;
