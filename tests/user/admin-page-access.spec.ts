import { test, expect } from '../fixtures/auth';

// The admin page (/admin) is only for admins; others get a notice, not the tools. Checked before a tool is chosen,
// so ?tyokalu= links are refused the same way.
test('a regular user cannot use the admin page', async ({ userPage }) => {
    await userPage.goto('/admin');
    await expect(userPage.getByRole('heading', { name: 'Ei käyttöoikeutta' })).toBeVisible({ timeout: 20000 });
    await expect(userPage.getByText('Sivu on vain ylläpitäjille.')).toBeVisible();
    await expect(userPage.getByRole('navigation', { name: 'Työkalut' })).toHaveCount(0);
});

test('an anonymous visitor cannot use the admin page', async ({ page }) => {
    await page.goto('/admin');
    await expect(page.getByRole('heading', { name: 'Ei käyttöoikeutta' })).toBeVisible({ timeout: 20000 });
    await expect(page.getByRole('navigation', { name: 'Työkalut' })).toHaveCount(0);
});
