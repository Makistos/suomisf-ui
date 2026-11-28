import { test, expect } from '../fixtures/auth';

// The new Tietoja sivustosta page is an admin-only trial (tests/admin/faq-new.spec.ts).
test('a regular user sees the current FAQ page, no switch, and the hotkey does nothing', async ({ userPage: page }) => {
    await page.evaluate(() => localStorage.setItem('suomisf.faqPageVersion', 'uusi'));
    await page.goto('/faq');
    await expect(page.getByRole('heading', { name: 'UKK' })).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId('page-version')).toHaveCount(0);
    await page.keyboard.press('Shift+KeyU');
    await expect(page.locator('[data-faq-page="uusi"]')).toHaveCount(0);
});
