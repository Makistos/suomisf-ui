import { test, expect } from '../fixtures/guard';

// The new latest additions and changes pages are admin-only trials (tests/admin/latest-changes-new.spec.ts).
test('a visitor sees the current latest additions and changes pages, no switch, and the hotkey does nothing', async ({ page }) => {
    await page.goto('/faq');    await page.evaluate(() => {
        localStorage.setItem('suomisf.latestPageVersion', 'uusi');
        localStorage.setItem('suomisf.changesPageVersion', 'uusi');
    });
    for (const [url, next] of [['/latest', '[data-latest-page="uusi"]'], ['/changes', '[data-changes-page="uusi"]']]) {
        await page.goto(url);
        await expect(page.locator('main').first()).toBeVisible({ timeout: 20000 });
        await expect(page.getByTestId('page-version')).toHaveCount(0);
        await page.keyboard.press('Shift+KeyU');
        await expect(page.locator(next)).toHaveCount(0);
    }
});
