// Test helper: runs a Haskell program with runghc. Not part of the site.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const hasGhc = (() => {
	try {
		execFileSync('runghc', ['--version'], { stdio: 'ignore' });
		return true;
	} catch {
		return false;
	}
})();

/** Prints what the program prints. A runaway program is stopped after 60 s. */
export function runghc(source: string): string {
	const folder = mkdtempSync(join(tmpdir(), 'haskell-'));
	try {
		const file = join(folder, 'Main.hs');
		writeFileSync(file, source);
		return execFileSync('runghc', [file], { encoding: 'utf8', timeout: 60_000 }).trim();
	} finally {
		rmSync(folder, { recursive: true, force: true });
	}
}
