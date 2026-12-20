import { test, expect } from '../fixtures/auth';
import { NEW_UI_PAGES, newPage } from '../fixtures/new-ui-pages';

// Every page renders for a logged-in user. The old pages and their switch are gone (2026-12-20); an old choice left in
// the browser: tests/admin/no-old-pages.spec.ts.
const PAGES = [...NEW_UI_PAGES,
    { key: 'profile', url: '/users/2', marker: 'profile' },
    { key: 'users', url: '/users', marker: 'users' }];

for (const p of PAGES) {
    test(`a user gets the page at ${p.url}`, async ({ userPage: page }) => {
        await page.goto(p.url);
        await expect(page.locator(newPage(p.marker))).toBeVisible({ timeout: 20000 });
    });
}

test('the admin page stays for admins only', async ({ userPage: page }) => {
    await page.goto('/admin');
    await expect(page.getByText('Ei käyttöoikeutta')).toBeVisible({ timeout: 20000 });
});
