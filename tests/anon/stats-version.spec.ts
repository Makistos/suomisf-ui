import { test, expect } from '../fixtures/guard';

// The new statistics page is an admin-only trial (tests/admin/stats-new.spec.ts).
test('a visitor sees the current statistics page, no switch, and the hotkey does nothing', async ({ page }) => {
    await page.goto('/faq');    await page.evaluate(() => localStorage.setItem('suomisf.statsPageVersion', 'uusi'));
    await page.goto('/stats');
    await expect(page.getByRole('heading', { name: 'Tilastoja' })).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId('page-version')).toHaveCount(0);
    await page.keyboard.press('Shift+KeyU');
    await expect(page.locator('[data-stats-page="uusi"]')).toHaveCount(0);
});
