/** A Haskell value as the visualizations use it; `show` gives what Haskell's `show`/`print` gives. */
export type Hs = number | boolean | string | { char: string } | { tuple: Hs[] } | Hs[];

export function show(value: Hs): string {
	if (typeof value === 'number') return String(value);
	if (typeof value === 'boolean') return value ? 'True' : 'False';
	if (typeof value === 'string') return JSON.stringify(value);
	if (Array.isArray(value)) {
		// A list of characters is a String, and Haskell shows it as one.
		if (value.length && value.every((v) => typeof v === 'object' && 'char' in v)) {
			return JSON.stringify(value.map((v) => (v as { char: string }).char).join(''));
		}
		return `[${value.map(show).join(',')}]`;
	}
	if ('char' in value) return `'${value.char}'`;
	return `(${value.tuple.map(show).join(',')})`;
}

/** The same value written in source code, with spaces after commas. */
export const literal = (value: Hs): string =>
	Array.isArray(value) ? `[${value.map(literal).join(', ')}]` : show(value);

/** An argument in an application: negative numbers need brackets, `f (-1)`. */
export const argument = (value: Hs) => {
	const text = show(value);
	return /^-|\s/.test(text) ? `(${text})` : text;
};
