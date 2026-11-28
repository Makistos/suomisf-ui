import { test, expect } from '../fixtures/guard';

// The new publisher series list and page are admin-only trials (tests/admin/pubseries-new.spec.ts).
test('a visitor sees the current publisher series pages, no switch, and the hotkey does nothing', async ({ page }) => {
    await page.goto('/faq');    await page.evaluate(() => {
        localStorage.setItem('suomisf.pubseriesListVersion', 'uusi');
        localStorage.setItem('suomisf.pubseriesPageVersion', 'uusi');
    });
    for (const [url, current, next] of [
        ['/pubseries', 'main.all-content h1.title', '[data-pubseries-list="uusi"]'],
        ['/pubseries/180', 'main.pubseries-page h1', '[data-pubseries-page="uusi"]'],
    ]) {
        await page.goto(url);
        await expect(page.locator(current).first()).toBeVisible({ timeout: 20000 });
        await expect(page.getByTestId('page-version')).toHaveCount(0);
        await page.keyboard.press('Shift+KeyU');
        await expect(page.locator(next)).toHaveCount(0);
    }
});
