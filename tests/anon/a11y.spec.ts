import { test, expect } from '../fixtures/guard';
import { expectAccessible } from '../fixtures/axe';
import { pageMarker, watchApi } from '../fixtures/pages';

// Every page type a visitor can open: it comes with its data, and is scanned once that has loaded.
// Pages so big that axe alone can take over 30 s in firefox (/tags lists
// every tag, ~4000) get triple the time.
const SLOW = new Set(['/tags']);
// address, the page's marker (tests/fixtures/pages.ts), a heading
const PAGES: [string, string, string][] = [
    ['/', 'front', ''],
    ['/works/63', 'work', ''],
    ['/editions/1731', 'work', ''],
    ['/people/368', 'person', 'Johanna Sinisalo'],
    ['/shorts/4985', 'short', ''],
    ['/tags', 'tags', 'Asiasanat'],
    ['/tags/521', 'tag', 'dystopia'],
    ['/awards', 'awards', 'Palkinnot'],
    ['/awards/27', 'award', 'Apollo'],
    ['/magazines', 'magazines', 'Lehdet'],
    ['/magazines/6', 'magazine', 'Alienisti'],
    ['/issues/767', 'issue', '2 / 2000'],
    ['/bookindex', 'bookindex', ''],
    ['/shortstoryindex', 'shortindex', ''],
    ['/stats', 'stats', ''],
    ['/stats?tab=julkaisut', 'stats', 'Kustantajat vuosikymmenittäin'],
    ['/stats?tab=sisalto', 'stats', 'Teokset genreittäin'],
    ['/stats?tab=henkilot', 'stats', 'Kansallisuudet'],
    ['/stats?tab=kustantajat', 'stats', 'Suurimmat kustantajat'],
    ['/stats?tab=novellit', 'stats', 'Novellit vuosittain'],
    ['/stats?tab=lehdet', 'stats', 'Lehdet vuosittain'],
    ['/stats?tab=kirjat', 'stats', 'Sivumäärät'],
    ['/stats?tab=palkinnot', 'stats', 'Palkitut palkinnoittain'],
    ['/stats?tab=kattavuus', 'stats', 'Painokset'],
    ['/latest', 'latest', ''],
    ['/publishers', 'publishers', ''],
    ['/publishers/387', 'publisher', 'WSOY'],
    ['/bookseries', 'bookseries-list', 'Kirjasarjat'],
    ['/bookseries/1', 'bookseries', ''],
    ['/pubseries', 'pubseries-list', 'Kustantajien sarjat'],
    ['/pubseries/180', 'pubseries', 'Sci-fi -sarja'],
    ['/people', 'people', ''],
    ['/changes', 'changes', ''],
    ['/faq', 'faq', ''],
    ['/login', '', ''],
    ['/nonfiction', 'bookindex', ''],
    ['/search?q=maailma&titles=1', 'search', 'Haku'],
    ['/suggestions', 'suggestion', ''],
];

for (const [path, marker, heading] of PAGES) {
    test(`${path} opens with its data and has no accessibility violations`, async ({ page }) => {
        test.slow(SLOW.has(path));
        const noneFailed = watchApi(page);
        await page.goto(path);
        if (marker) await expect(page.locator(pageMarker(marker))).toBeVisible({ timeout: 20000 });
        if (heading) await expect(page.getByRole('heading', { name: heading }).first()).toBeVisible({ timeout: 20000 });
        await expect(page.getByRole('progressbar')).toHaveCount(0, { timeout: 20000 });
        await page.waitForLoadState('networkidle');
        noneFailed();
        await expectAccessible(page);
    });
}

// The login and register dialogs became pages (misc.md); tests/anon/account.spec.ts checks all four account pages.
test('the menu opens the register page, which has no accessibility violations', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('menuitem', { name: 'Käyttäjätili' }).click();
    await page.getByRole('menuitem', { name: 'Rekisteröidy' }).click();
    await expect(page.locator('.acc-card')).toBeVisible({ timeout: 20000 });
    await expectAccessible(page, { include: '.acc' });
});
