// Compiles the Java code shown in the visualizations and runs each folder's *Test class.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';

const tests = readdirSync('src/lib/subjects', { recursive: true })
	.filter((file) => /(^|\/)java\/\w+Test\.java$/.test(file))
	.map((file) => join('src/lib/subjects', file));

for (const test of tests) {
	const folder = dirname(test);
	const out = mkdtempSync(join(tmpdir(), 'java-'));
	try {
		const sources = readdirSync(folder)
			.filter((f) => f.endsWith('.java'))
			.map((f) => join(folder, f));
		execFileSync('javac', ['-d', out, ...sources], { stdio: 'inherit' });
		// A runaway test stops at 256 MB instead of filling all memory.
		execFileSync('java', ['-Xmx256m', '-cp', out, basename(test, '.java')], {
			stdio: 'inherit',
			timeout: 120_000
		});
	} finally {
		rmSync(out, { recursive: true, force: true });
	}
}
