import { test, expect } from '../fixtures/auth';
import type { Page } from '@playwright/test';
import { NEW_UI_PAGES, newPage, storageKey } from '../fixtures/new-ui-pages';

// The old pages are gone (docs/ui-redesign/implementation/2026-12-20-retire-old-pages.md): an admin gets the new page
// even with an old "vanha" choice still in the browser, and Shift+U no longer switches.
const PAGES = [...NEW_UI_PAGES,
    { key: 'profile', url: '/users/2', marker: 'profile' },
    { key: 'users', url: '/users', marker: 'users' },
    { key: 'admin', url: '/admin', marker: 'admin' }];

// Shift+U, away from any field: a page may focus its search box
const shiftU = async (page: Page) => {
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.keyboard.press('Shift+KeyU');
};

for (const p of PAGES) {
    test(`an admin who once chose the old page gets the new one at ${p.url}, and Shift+U keeps it`, async ({ adminPage: page }) => {
        await page.addInitScript(k => localStorage.setItem(k, 'vanha'), storageKey(p.key));
        await page.goto(p.url);
        const next = page.locator(newPage(p.marker));
        await expect(next).toBeVisible({ timeout: 20000 });
        await page.waitForLoadState('networkidle');
        await shiftU(page);
        // give a switch the time it took before (the old page replaced the new one within a second)
        await page.waitForTimeout(1500);
        await expect(next).toBeVisible();
    });
}
