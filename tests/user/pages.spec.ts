import { test, expect } from '../fixtures/auth';
import { PAGES, pageMarker, watchApi } from '../fixtures/pages';

// Every page opens with its data for a logged-in user who is no admin. A visitor: tests/anon/a11y.spec.ts; an admin:
// each page's own spec in tests/admin/.
const USER_PAGES = [...PAGES, { url: '/users/2', marker: 'profile' }, { url: '/users', marker: 'users' }];

for (const p of USER_PAGES) {
    test(`a user gets ${p.url} with its data`, async ({ userPage: page }) => {
        const noneFailed = watchApi(page);
        await page.goto(p.url);
        await expect(page.locator(pageMarker(p.marker))).toBeVisible({ timeout: 20000 });
        await expect(page.getByRole('progressbar')).toHaveCount(0, { timeout: 20000 });
        await page.waitForLoadState('networkidle');
        noneFailed();
    });
}
