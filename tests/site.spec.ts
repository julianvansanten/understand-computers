import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const visualizations = [
	'algorithms/sorting',
	'algorithms/pathfinding',
	'networking/distance-vector',
	'networking/packet-routing',
	'networking/reliable-delivery',
	'functional-programming/map',
	'functional-programming/filter',
	'functional-programming/zip',
	'functional-programming/fold',
	'compilers/first-follow-start'
];
const open = async (page: Page, path: string) => {
	await page.goto(path);
	// Hydrated: before this, clicks would do nothing.
	await page.waitForFunction(() => document.querySelector('input[type=range].timeline, main'));
	await page.waitForLoadState('networkidle');
};
const explanation = (page: Page) => page.locator('.explanation p');
const step = (page: Page) => page.locator('.position');
const timeline = (page: Page) => page.locator('input.timeline');
const seek = (page: Page, value: number) =>
	timeline(page).evaluate((input: HTMLInputElement, v) => {
		input.value = String(v);
		input.dispatchEvent(new Event('input', { bubbles: true }));
	}, value);

test.beforeEach(async ({ page }) => {
	// Anything going wrong in the console or leaving the site fails the test.
	page.on('pageerror', (error) => expect(error.message).toBe(''));
	page.on('request', (request) => expect(new URL(request.url()).hostname).toBe('127.0.0.1'));
});

test('from welcome page to a visualization', async ({ page }) => {
	await open(page, './');
	await page.getByRole('link', { name: 'Kies een onderwerp' }).click();
	await expect(page).toHaveURL(/\/subjects\/$/);
	await page.getByRole('link', { name: 'Netwerken' }).click();
	await expect(page).toHaveURL(/\/subjects\/networking\/$/);
	await expect(page.getByRole('table').getByRole('row')).toHaveCount(4);
	await page.getByRole('link', { name: 'Pakketten routeren' }).click();
	await expect(page).toHaveURL(/\/subjects\/networking\/packet-routing\/$/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pakketten routeren');
});

test('step, step back, play', async ({ page }) => {
	await open(page, 'subjects/algorithms/sorting/');
	const first = await explanation(page).textContent();
	await page.getByRole('button', { name: 'Stap vooruit' }).click();
	await expect(explanation(page)).not.toHaveText(first!);
	await page.getByRole('button', { name: 'Stap terug' }).click();
	await expect(explanation(page)).toHaveText(first!);
	await page.getByLabel('Snelheid').selectOption('8');
	await page.locator('.controls').getByRole('button', { name: 'Afspelen' }).click();
	await expect(explanation(page)).toContainText('Gesorteerd', { timeout: 20_000 });
});

test('changing a setting restarts the run and ends up in the address', async ({ page }) => {
	await open(page, 'subjects/algorithms/sorting/');
	await page.getByRole('button', { name: 'Stap vooruit' }).click();
	await page.getByLabel('Algoritme').selectOption('quick');
	await expect(step(page)).toContainText('Stap 1 van');
	await expect(page.getByLabel('Keuze van de pivot')).toBeVisible();
	await expect(page).toHaveURL(/algorithm=quick/);
	await page.reload();
	await expect(page.getByLabel('Algoritme')).toHaveValue('quick');
});

test('a shared link gives everyone the same situation; nonsense is corrected', async ({
	page,
	browser
}) => {
	const link = 'subjects/algorithms/sorting/?algorithm=merge&size=20&seed=77';
	await open(page, link);
	const other = await browser.newPage();
	await other.goto(page.url());
	await expect(other.getByLabel('Aantal getallen')).toHaveValue('20');
	const bars = (p: Page) => p.locator('.main svg text').allTextContents();
	expect(await bars(page)).toEqual(await bars(other));

	await open(page, 'subjects/algorithms/sorting/?algorithm=<script>&size=9e9&seed=-1');
	await expect(page.getByLabel('Algoritme')).toHaveValue('bubble');
	await expect(page.getByLabel('Aantal getallen')).toHaveValue('64');
});

test('switching language keeps the run and the settings', async ({ page }) => {
	await open(page, 'subjects/algorithms/sorting/');
	await page.getByLabel('Aantal getallen').fill('10');
	await expect(page).toHaveURL(/size=10/);
	for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Stap vooruit' }).click();
	await expect(step(page)).toContainText('Stap 5 van');
	await page.getByRole('link', { name: 'English' }).click();
	await expect(page).toHaveURL(/\/en\/subjects\/algorithms\/sorting\/\?.*size=10/);
	await expect(step(page)).toContainText('Step 5 of');
	await expect(page.locator('html')).toHaveAttribute('lang', 'en');
	await page.reload();
	await expect(page.getByLabel('Amount of numbers')).toHaveValue('10');
});

test('breaking a link loses packets, and the timeline can be rewound', async ({ page }) => {
	await open(page, 'subjects/networking/packet-routing/');
	await seek(page, 1500);
	await page.getByRole('button', { name: 'Verbreek de verbinding tussen R5 en R6' }).click();
	await expect(page.getByRole('button', { name: /Herstel.*R5 en R6/ })).toBeAttached();
	const lost = page.locator('dl div', { hasText: 'Verloren' }).locator('dd');
	await expect(lost).not.toHaveText('0');
	await seek(page, 500);
	await expect(lost).toHaveText('0');
	await page.getByRole('button', { name: 'Opnieuw' }).click();
	await seek(page, 1e9);
	await expect(explanation(page)).toContainText('20 aangekomen, 0 verloren');
});

test('works with the keyboard alone', async ({ page }) => {
	await open(page, 'subjects/networking/packet-routing/');
	await page.keyboard.press('ArrowRight');
	await expect(step(page)).toContainText('Stap 2 van');
	await page.keyboard.press('ArrowLeft');
	await expect(step(page)).toContainText('Stap 1 van');
	await page.getByRole('button', { name: /Verbreek.*S en R1/ }).focus();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('button', { name: /Herstel.*S en R1/ })).toBeFocused();
	// Space on a focused button presses it once, and does not also start playing.
	await page.getByRole('button', { name: 'Stap vooruit' }).focus();
	const before = await step(page).textContent();
	await page.keyboard.press(' ');
	await expect(step(page)).not.toHaveText(before!);
	await expect(page.locator('.controls').getByRole('button', { name: 'Pauze' })).toHaveCount(0);
});

test('presentation mode on a digiboard', async ({ page }) => {
	await page.setViewportSize({ width: 1920, height: 1080 });
	await open(page, 'subjects/algorithms/pathfinding/');
	await page.getByRole('button', { name: 'Presenteren', exact: true }).click();
	await expect(page.getByLabel('Algoritme')).toHaveCount(0);
	await page.keyboard.press('PageDown');
	await expect(step(page)).toContainText('Stap 2 van');
	for (const button of await page.locator('.shell button').all()) {
		const box = (await button.boundingBox())!;
		expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(48);
		expect(box.y + box.height).toBeLessThanOrEqual(1080);
	}
	await expect(page.getByRole('region', { name: 'Code' })).toHaveCount(0);
	await page.getByRole('button', { name: 'Toon zijpaneel' }).click();
	// Presenting keeps the pseudocode in the side panel, below the settings.
	const settings = (await page.locator('aside').getByLabel('Algoritme').boundingBox())!;
	const code = (await page.locator('aside').getByRole('region', { name: 'Code' }).boundingBox())!;
	expect(code.y).toBeGreaterThan(settings.y);
	await expect(page.getByLabel('Algoritme')).toBeVisible();
	await page.getByRole('button', { name: 'Stop presenteren' }).click();
	await expect(page.locator('html')).not.toHaveAttribute('data-present');
});

test('the pseudocode is below the controls, which stay in place', async ({ page }) => {
	await open(page, 'subjects/algorithms/sorting/');
	const controls = (await page.locator('.controls').boundingBox())!;
	expect(controls.y + controls.height).toBeLessThanOrEqual(768);
	const code = page.locator('.main').getByRole('region', { name: 'Code' });
	expect((await code.boundingBox())!.y).toBeGreaterThan(controls.y + controls.height);
	await code.scrollIntoViewIfNeeded();
	await expect(code).toBeInViewport();
});

test('the code panel switches between pseudocode and tested Python', async ({ page }) => {
	await open(page, 'subjects/algorithms/sorting/?algorithm=merge');
	const tabs = page.getByRole('tablist', { name: 'Taal van de code' });
	const panel = page.getByRole('tabpanel');
	await expect(tabs.getByRole('tab', { name: 'Pseudocode' })).toHaveAttribute(
		'aria-selected',
		'true'
	);
	await expect(panel).toContainText('split in two halves');
	await tabs.getByRole('tab', { name: 'Pseudocode' }).focus();
	await page.keyboard.press('ArrowRight');
	await expect(tabs.getByRole('tab', { name: 'Python' })).toBeFocused();
	await expect(panel).toContainText('def merge_sort(a):');
	// Line markers are hidden, and the current step is followed in Python too.
	await expect(panel).not.toContainText('# @');
	for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Stap vooruit' }).click();
	// Splitting is a block of three lines, all highlighted together.
	const current = panel.locator('li[aria-current]');
	await expect(current).toHaveCount(3);
	await expect(current.first()).toContainText('middle = len(a) // 2');
	await expect(current.last()).toContainText('right = merge_sort(a[middle:])');
	// The run did not move when the arrow key changed tabs.
	await expect(step(page)).toContainText('Stap 4 van');
	await page.getByLabel('Algoritme').selectOption('bubble');
	await expect(panel).toContainText('def bubble_sort(a):');
	await tabs.getByRole('tab', { name: 'Python' }).focus();
	await page.keyboard.press('ArrowRight');
	await expect(tabs.getByRole('tab', { name: 'Java' })).toHaveAttribute('aria-selected', 'true');
	await expect(panel).toContainText('public class BubbleSort');
	await expect(panel).not.toContainText('// @');
});

test('the legend opens from the corner of the drawing, in both modes', async ({ page }) => {
	await open(page, 'subjects/networking/packet-routing/');
	const legend = page.locator('.stage').getByText('Legenda');
	const item = page.getByText('Pakket onderweg');
	await expect(item).toBeHidden();
	const stage = (await page.locator('.main svg[role="group"]').boundingBox())!;
	const button = (await legend.boundingBox())!;
	expect(button.x - stage.x).toBeLessThan(20);
	expect(button.y - stage.y).toBeLessThan(20);
	await legend.click();
	await expect(item).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(item).toBeHidden();
	await expect(legend).toBeFocused();

	await page.getByRole('button', { name: 'Presenteren', exact: true }).click();
	await legend.click();
	await expect(item).toBeVisible();
});

const fp = 'subjects/functional-programming';
const stepTo = async (page: Page, times: number) => {
	for (let i = 0; i < times; i++) await page.getByRole('button', { name: 'Stap vooruit' }).click();
};
const drawing = (page: Page) => page.locator('.main svg[role="group"]');
const code = (page: Page) => page.locator('.main').getByRole('region', { name: 'Code' });

test('map shows input, f and output, for a list, a tree and a Maybe', async ({ page }) => {
	await open(page, `${fp}/map/?size=3&seed=4`);
	await expect(drawing(page)).toContainText('map :: (a -> b) -> [a] -> [b]');
	await expect(drawing(page)).toContainText('f = double :: Int -> Int');
	await expect(code(page)).toContainText('main = print (map double [');
	// The code block has one language, so no tabs.
	await expect(page.getByRole('tablist')).toHaveCount(0);
	await stepTo(page, 3);
	await expect(explanation(page)).toContainText('Zet');
	await page.getByLabel('Structuur').selectOption('tree');
	await expect(drawing(page)).toContainText('fmap :: (a -> b) -> Tree a -> Tree b');
	await expect(code(page)).toContainText('instance Functor Tree where');
	await page.getByLabel('Structuur').selectOption('maybe');
	await page.getByLabel('Waarde').selectOption('nothing');
	await expect(explanation(page)).toContainText('f wordt niet aangeroepen');
	await expect(code(page)).toContainText('Nothing :: Maybe Int');
});

test('filter tests each element and keeps the ones that give True', async ({ page }) => {
	await open(page, `${fp}/filter/?predicate=greater&size=4&seed=3`);
	await expect(drawing(page)).toContainText('filter :: (a -> Bool) -> [a] -> [a]');
	await expect(drawing(page)).toContainText('p = (> 5) :: Int -> Bool');
	await stepTo(page, 2);
	await expect(explanation(page)).toContainText(/Test: \(> 5\) \d = (True|False)\./);
	await page.getByLabel('Predicaat p', { exact: true }).selectOption('isLong');
	await expect(code(page)).toContainText('isLong w = length w > 3');
	await page.getByRole('slider', { name: 'Tijdlijn' }).fill('1000');
	await expect(explanation(page)).toContainText('Klaar:');
});

test('the subject lists its pages in order', async ({ page }) => {
	await open(page, `${fp}/`);
	await expect(page.locator('tbody th a')).toHaveText([
		'map en fmap',
		'filter',
		'zip en zipWith',
		'fold en scan'
	]);
});

test('zip drops leftovers, zipWith uses the chosen function', async ({ page }) => {
	await open(page, `${fp}/zip/?sizeA=3&sizeB=1&seed=2`);
	await expect(drawing(page)).toContainText('zip :: [a] -> [b] -> [(a, b)]');
	await stepTo(page, 4);
	await expect(explanation(page)).toContainText('2 element(en) hebben geen partner');
	await page.getByLabel('Functie', { exact: true }).selectOption('zipWith');
	await page.getByLabel('Combinatiefunctie f').selectOption('replicate');
	await expect(drawing(page)).toContainText('f = replicate :: Int -> Char -> String');
	await expect(code(page)).toContainText('zipWith replicate');
});

test('foldl and foldr with (-) give different results, scan keeps every step', async ({ page }) => {
	const result = async (op: string) => {
		await open(page, `${fp}/fold/?op=${op}&size=3&seed=5`);
		await page.getByRole('slider', { name: 'Tijdlijn' }).fill('1000');
		return explanation(page).textContent();
	};
	const left = await result('foldl');
	const right = await result('foldr');
	expect(left).not.toBe(right);
	await open(page, `${fp}/fold/?op=scanr&functionR=evens&size=3&seed=5`);
	await expect(drawing(page)).toContainText('scanr :: (a -> b -> b) -> b -> [a] -> [b]');
	await expect(code(page)).toContainText('keepEven x acc = if even x then x : acc else acc');
	await page.getByRole('slider', { name: 'Tijdlijn' }).fill('1000');
	await expect(explanation(page)).toContainText('is wat foldr geeft');
});

test('distance vector follows one router and builds every table', async ({ page }) => {
	await open(page, 'subjects/networking/distance-vector/?size=5&node=E');
	const node = page.getByLabel('Volg router');
	await expect(node.locator('option')).toHaveText(['A', 'B', 'C', 'D', 'E']);
	await expect(node).toHaveValue('E');
	// Fewer routers than the one followed: back to A.
	await page.getByLabel('Aantal routers').fill('4');
	await expect(node).toHaveValue('A');
	await expect(page.locator('.main svg[role="group"]')).toContainText('Routeringstabel van A');
	const global = page.getByRole('table', { name: /Globaal beeld/ });
	await expect(global.locator('tr[aria-current]')).toHaveCount(1);
	await expect(global.locator('tr[aria-current] th')).toHaveText('A');
	await page.getByRole('slider', { name: 'Tijdlijn' }).fill('1000');
	await expect(explanation(page)).toContainText('alle routeringstabellen zijn klaar');
	await expect(global).not.toContainText('∞');
});

test('first-follow-start reaches the lecture sets and the LL(1) verdict', async ({ page }) => {
	await open(page, 'subjects/compilers/first-follow-start/?set=follow&grammar=slide3');
	const stage = page.getByRole('group', { name: 'Grammatica met de FOLLOW-verzamelingen' });
	await seek(page, 100000);
	await expect(explanation(page)).toContainText('veranderde geen enkele FOLLOW-verzameling');
	await expect(stage).toContainText('eof c b');
	await expect(page.getByRole('table', { name: 'FIRST (al berekend)' })).toContainText('{c, ε}');
	await page.getByLabel('Bereken').selectOption('start');
	await seek(page, 100000);
	await expect(explanation(page)).toHaveText('Er is overlap: de grammatica is niet LL(1).');
	await expect(page.getByRole('group', { name: /START/ })).toContainText(
		'Geen LL(1): START-verzamelingen overlappen'
	);
});

test('reliable delivery shows both window rules and the maximum rate', async ({ page }) => {
	await open(page, 'subjects/networking/reliable-delivery/?protocol=sliding-window&sws=3&rws=2');
	const info = page.getByRole('region', { name: 'Vensters en snelheid' });
	await expect(info).toContainText('LFS − LAR ≤ SWS');
	await expect(info).toContainText('LAF − LFR ≤ RWS');
	await expect(info).toContainText('3 × 1000 / 680 = 4,4 pakketten per seconde');
	await expect(page.getByLabel('Ontvangstvenster (RWS)').locator('option')).toHaveText([
		'1',
		'2',
		'3'
	]);
	await page.getByLabel('Protocol').selectOption('stop-and-wait');
	await expect(info).toContainText('1 pakket per RTT = 1000 / 680 = 1,5 pakketten per seconde');
	await expect(page.locator('.main').getByRole('region', { name: 'Code' })).toContainText(
		'on timeout: send the same frame again'
	);
	await page.getByRole('slider', { name: 'Tijdlijn' }).fill('100000');
	// Stop-and-wait at the end: everything sent and acknowledged.
	await expect(info).toContainText('9 − 9 ≤ 1');
	await expect(info).toContainText('10 − 9 ≤ 1');
});

test('unknown pages explain themselves in the right language', async ({ page }) => {
	for (const path of ['en/subjects/nope/', 'en/nope/deeper/still/', 'nl/subjects/']) {
		const response = await page.goto(path);
		expect(response!.status()).toBe(404);
		const expected = path.startsWith('en/')
			? 'This page does not exist'
			: 'Deze pagina bestaat niet';
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(expected);
	}
});

for (const size of [
	{ width: 1366, height: 768 },
	{ width: 390, height: 844 }
]) {
	for (const path of ['', 'about/', 'subjects/', 'subjects/algorithms/', ...visualizations]) {
		const url = visualizations.includes(path) ? `subjects/${path}/` : path;
		test(`/${url} fits ${size.width}px and is accessible in both themes`, async ({ page }) => {
			await page.setViewportSize(size);
			for (const colorScheme of ['light', 'dark'] as const) {
				await page.emulateMedia({ colorScheme });
				await open(page, `./${url}`);
				if (visualizations.includes(path)) {
					const next = page.getByRole('button', { name: 'Stap vooruit' });
					// Short runs end earlier; the button is then disabled.
					for (let i = 0; i < 12 && (await next.isEnabled()); i++) await next.click();
				}
				const overflow = await page.evaluate(
					() => document.documentElement.scrollWidth - window.innerWidth
				);
				expect(overflow).toBeLessThanOrEqual(0);
				const { violations } = await new AxeBuilder({ page })
					.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
					.analyze();
				expect(
					violations.map((v) => `${v.id}: ${v.nodes.map((node) => node.target).join(' | ')}`)
				).toEqual([]);
			}
		});
	}
}

for (const path of visualizations) {
	test(`${path}: playback controls are visible without scrolling on a laptop`, async ({ page }) => {
		await open(page, `subjects/${path}/`);
		const box = (await page.locator('.controls').boundingBox())!;
		expect(box.y + box.height).toBeLessThanOrEqual(768);
	});
}
