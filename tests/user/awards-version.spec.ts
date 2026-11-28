import { test, expect } from '../fixtures/auth';

// The new award list and award page are admin-only trials (tests/admin/awards-new.spec.ts, award-new.spec.ts).
test('a regular user sees the current award pages, no switch, and the hotkey does nothing', async ({ userPage: page }) => {
    await page.evaluate(() => {
        localStorage.setItem('suomisf.awardsPageVersion', 'uusi');
        localStorage.setItem('suomisf.awardPageVersion', 'uusi');
    });
    for (const [url, current, next] of [
        ['/awards', 'main.all-content h1.maintitle', '[data-awards-page="uusi"]'],
        ['/awards/2', 'main.award-page h1', '[data-award-page="uusi"]'],
    ]) {
        await page.goto(url);
        await expect(page.locator(current).first()).toBeVisible({ timeout: 20000 });
        await expect(page.getByTestId('page-version')).toHaveCount(0);
        await page.keyboard.press('Shift+KeyU');
        await expect(page.locator(next)).toHaveCount(0);
    }
});
