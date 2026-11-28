import { test, expect } from '../fixtures/guard';

// The new profile, user list and admin page are admin-only trials (tests/admin/user-pages-new.spec.ts).
test('a visitor sees the current profile, user list and admin page, no switch, and the hotkey does nothing', async ({ page }) => {
    await page.goto('/faq');    await page.evaluate(() => {
        for (const k of ['profile', 'users', 'admin']) localStorage.setItem(`suomisf.${k}PageVersion`, 'uusi');
    });
    for (const [url, next] of [['/users/2', '[data-profile-page="uusi"]'], ['/users', '[data-users-page="uusi"]'], ['/admin', '[data-admin-page="uusi"]']]) {
        await page.goto(url);
        await expect(page.locator('main').first()).toBeVisible({ timeout: 20000 });
        await expect(page.getByTestId('page-version')).toHaveCount(0);
        await page.keyboard.press('Shift+KeyU');
        await expect(page.locator(next)).toHaveCount(0);
    }
    // the admin page is for admins only (users-admin.md)
    await expect(page.getByText('Ei käyttöoikeutta')).toBeVisible({ timeout: 20000 });
});
