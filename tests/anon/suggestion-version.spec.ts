import { test, expect } from '../fixtures/guard';

// The new suggestions page is an admin-only trial (tests/admin/suggestion-new.spec.ts).
test('a visitor sees the current suggestions page, no switch, and the hotkey does nothing', async ({ page }) => {
    await page.goto('/faq');    await page.evaluate(() => localStorage.setItem('suomisf.suggestionPageVersion', 'uusi'));
    await page.goto('/suggestions');
    await expect(page.getByRole('button', { name: 'Aloita alusta' })).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId('page-version')).toHaveCount(0);
    await page.keyboard.press('Shift+KeyU');
    await expect(page.locator('[data-suggestion-page="uusi"]')).toHaveCount(0);
});
