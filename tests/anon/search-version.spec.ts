import { test, expect } from '../fixtures/guard';

// The new search results page is an admin-only trial (tests/admin/search-new.spec.ts); the menu's search box is public.
test('a visitor sees the current search results page, no switch, and the hotkey does nothing', async ({ page }) => {
    await page.goto('/faq');    await page.evaluate(() => localStorage.setItem('suomisf.searchPageVersion', 'uusi'));
    await page.goto('/search?q=asimov&titles=1');
    await expect(page.getByRole('heading', { name: 'Haku: asimov', level: 1 })).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId('page-version')).toHaveCount(0);
    await page.keyboard.press('Shift+KeyU');
    await expect(page.locator('[data-search-page="uusi"]')).toHaveCount(0);
});
