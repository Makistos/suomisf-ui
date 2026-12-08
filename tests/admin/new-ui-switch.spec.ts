import { test, expect } from '../fixtures/auth';
import type { Page } from '@playwright/test';
import { NEW_UI_PAGES, newPage, storageKey } from '../fixtures/new-ui-pages';

// The new pages are the default (2026-12-08). An admin gets the new page too, with no switch button; Shift+U switches to
// the old page and back, and the choice is remembered per page type.
const PAGES = [...NEW_UI_PAGES,
    { key: 'profile', url: '/users/2', marker: 'profile' },
    { key: 'users', url: '/users', marker: 'users' },
    { key: 'admin', url: '/admin', marker: 'admin' }];

// Shift+U, away from any field: a page may focus its search box, and the hotkey does nothing while typing
const shiftU = async (page: Page) => {
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.keyboard.press('Shift+KeyU');
};
// the old page has rendered: text beyond the menu (not every old page has a <main>)
const rendered = (page: Page) => expect.poll(() => page.evaluate(() => document.body.innerText.trim().length), { timeout: 20000 })
    .toBeGreaterThan(150);

for (const p of PAGES) {
    test(`an admin gets the new page at ${p.url} with no button; Shift+U switches to the old one and back`, async ({ adminPage: page }) => {
        await page.goto(p.url);
        const next = page.locator(newPage(p.marker));
        await expect(next).toBeVisible({ timeout: 20000 });
        await expect(page.getByTestId('page-version')).toHaveCount(0);
        await page.waitForLoadState('networkidle');
        await shiftU(page);
        await expect(next).toHaveCount(0, { timeout: 20000 });
        await rendered(page);
        expect(await page.evaluate(k => localStorage.getItem(k), storageKey(p.key))).toBe('vanha');
        // (loading a page with "vanha" stored is what the admin old-page specs do)
        await page.waitForLoadState('networkidle');
        await shiftU(page);
        await expect(next).toBeVisible({ timeout: 20000 });
        expect(await page.evaluate(k => localStorage.getItem(k), storageKey(p.key))).toBe('uusi');
    });
}

test('each page type keeps its own choice: the old tag list leaves the tag page new', async ({ adminPage: page }) => {
    await page.goto('/tags');
    await expect(page.locator(newPage('tags'))).toBeVisible({ timeout: 20000 });
    await page.waitForLoadState('networkidle');
    await shiftU(page);
    await expect(page.locator(newPage('tags'))).toHaveCount(0, { timeout: 20000 });
    await page.goto('/tags/303');
    await expect(page.locator(newPage('tag'))).toBeVisible({ timeout: 20000 });
});
