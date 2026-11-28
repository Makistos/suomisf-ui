import { test, expect } from '../fixtures/guard';
import { expectAccessible } from '../fixtures/axe';

// Every public page type, scanned once its content has loaded.
// Pages so big that axe alone can take over 30 s in firefox (/tags lists
// every tag, ~4000) get triple the time.
const SLOW = new Set(['/tags']);
const PAGES: [string, RegExp | string][] = [
    ['/', ''],
    ['/works/63', ''],
    ['/editions/1731', ''],
    ['/people/368', 'Johanna Sinisalo'],
    ['/shorts/4985', ''],
    ['/tags', 'Asiasanat'],
    ['/tags/521', 'dystopia'],
    ['/awards', 'Palkinnot'],
    ['/awards/27', 'Apollo'],
    ['/magazines', ''],
    ['/magazines/6', 'Alienisti'],
    ['/bookindex', ''],
    ['/shortstoryindex', ''],
    ['/stats', ''],
    ['/stats?tab=julkaisut', 'Kustantajat vuosikymmenittäin'],
    ['/stats?tab=sisalto', 'Teokset genreittäin'],
    ['/stats?tab=henkilot', 'Kansallisuudet'],
    ['/stats?tab=kustantajat', 'Suurimmat kustantajat'],
    ['/stats?tab=novellit', 'Novellit vuosittain'],
    ['/stats?tab=lehdet', 'Lehdet vuosittain'],
    ['/stats?tab=kirjat', 'Sivumäärät'],
    ['/stats?tab=palkinnot', 'Palkitut palkinnoittain'],
    ['/stats?tab=kattavuus', 'Painokset'],
    ['/latest', ''],
    ['/publishers', ''],
    ['/bookseries', 'Kirjasarjat'],
    ['/bookseries/1', ''],
    ['/pubseries', ''],
    ['/people', ''],
    ['/changes', ''],
    ['/faq', ''],
    ['/login', ''],
    ['/nonfiction', ''],
    ['/search?q=maailma&titles=1', 'Haku: maailma'],
];

for (const [path, heading] of PAGES) {
    test(`${path} has no accessibility violations`, async ({ page }) => {
        test.slow(SLOW.has(path));
        await page.goto(path);
        if (heading) await expect(page.getByRole('heading', { name: heading }).first()).toBeVisible({ timeout: 20000 });
        await expect(page.getByRole('progressbar')).toHaveCount(0, { timeout: 20000 });
        await page.waitForLoadState('networkidle');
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
