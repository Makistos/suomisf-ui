import { test, expect } from '../fixtures/guard';

// The new book series list and page are admin-only trials (tests/admin/bookseries-new.spec.ts).
test('a visitor sees the current book series pages, no switch, and the hotkey does nothing', async ({ page }) => {
    await page.goto('/faq');    await page.evaluate(() => {
        localStorage.setItem('suomisf.bookseriesListVersion', 'uusi');
        localStorage.setItem('suomisf.bookseriesPageVersion', 'uusi');
    });
    for (const [url, current, next] of [
        ['/bookseries', 'main h1', '[data-bookseries-list="uusi"]'],
        ['/bookseries/488', 'main.bookseries-page h1', '[data-bookseries-page="uusi"]'],
    ]) {
        await page.goto(url);
        await expect(page.locator(current).first()).toBeVisible({ timeout: 20000 });
        await expect(page.getByTestId('page-version')).toHaveCount(0);
        await page.keyboard.press('Shift+KeyU');
        await expect(page.locator(next)).toHaveCount(0);
    }
});
