import { test, expect } from '../fixtures/guard';

// The new magazine list, magazine and issue pages are admin-only trials (tests/admin/magazines-new.spec.ts, magazine-new.spec.ts,
// issue-new.spec.ts).
test('a visitor sees the current magazine pages, no switch, and the hotkey does nothing', async ({ page }) => {
    await page.goto('/faq');    await page.evaluate(() => {
        for (const k of ['magazines', 'magazine', 'issue']) localStorage.setItem(`suomisf.${k}PageVersion`, 'uusi');
    });
    for (const [url, current, next] of [
        ['/magazines', 'main.all-content h1.title', '[data-magazines-page="uusi"]'],
        ['/magazines/47', 'main.magazine-page h1', '[data-magazine-page="uusi"]'],
        ['/issues/767', 'main.issue-page h1', '[data-issue-page="uusi"]'],
    ]) {
        await page.goto(url);
        await expect(page.locator(current).first()).toBeVisible({ timeout: 20000 });
        await expect(page.getByTestId('page-version')).toHaveCount(0);
        await page.keyboard.press('Shift+KeyU');
        await expect(page.locator(next)).toHaveCount(0);
    }
});
