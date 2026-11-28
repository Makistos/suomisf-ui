import { test, expect } from '../fixtures/auth';

// The new people list is an admin-only trial (tests/admin/people-new.spec.ts).
test('a regular user sees the current people list, no switch, and the hotkey does nothing', async ({ userPage: page }) => {
    await page.evaluate(() => localStorage.setItem('suomisf.peoplePageVersion', 'uusi'));
    await page.goto('/people');
    await expect(page.getByRole('heading', { name: /Henkilöluettelo/i })).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId('page-version')).toHaveCount(0);
    await page.keyboard.press('Shift+KeyU');
    await expect(page.locator('[data-people-page="uusi"]')).toHaveCount(0);
});
