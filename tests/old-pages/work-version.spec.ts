import { test, expect } from '../fixtures/old-pages';

// Visitors always get the current work page: the new version is an admin-only
// trial (tests/admin/work-new.spec.ts). Also checks the bug fixed on the
// current page (docs/ui-redesign/pages/work.md, "Series navigator").
const LE_GUIN_LEFT_HAND = 3984;

test('the current page\'s series arrows follow the series order, not the database order', async ({ page }) => {
    await page.goto(`/works/${LE_GUIN_LEFT_HAND}`);
    // Hain-sarja has neither order nor numbers, so the original years decide:
    // Harhakaupunki (1967), Pimeyden vasen käsi (1969), Maailma, vihreä metsä (1972).
    const series = page.locator('main.work-page').locator('a[href="/bookseries/"], a[href^="/bookseries/"]').first().locator('..');
    await expect(series.locator('a:has(.pi-caret-left)')).toHaveAttribute('href', '/works/3966', { timeout: 20000 });
    await expect(series.locator('a:has(.pi-caret-right)')).toHaveAttribute('href', '/works/3972');
});
