import { test, expect } from '../fixtures/guard';

// The new short story index is an admin-only trial (tests/admin/shortindex-new.spec.ts).
test('a visitor sees the current short story search, no switch, and the hotkey does nothing', async ({ page }) => {
    await page.goto('/faq');    await page.evaluate(() => localStorage.setItem('suomisf.shortindexPageVersion', 'uusi'));
    await page.goto('/shortstoryindex');
    await expect(page.locator('main h1').first()).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId('page-version')).toHaveCount(0);
    await page.keyboard.press('Shift+KeyU');
    await expect(page.locator('[data-shortindex-page="uusi"]')).toHaveCount(0);
});
