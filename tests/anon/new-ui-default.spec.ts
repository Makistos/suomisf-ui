import { test, expect } from '../fixtures/guard';
import { NEW_UI_PAGES, newPage, storageKey } from '../fixtures/new-ui-pages';

// The new pages are the default for everyone (2026-12-08): a visitor gets the new page even with an old choice stored,
// sees no switch button, and Shift+U does nothing (it is for admins; tests/admin/new-ui-switch.spec.ts).
for (const p of NEW_UI_PAGES) {
    test(`a visitor gets the new page at ${p.url}, no switch, and the hotkey does nothing`, async ({ page }) => {
        await page.goto('/faq');
        await page.evaluate(k => localStorage.setItem(k, 'vanha'), storageKey(p.key));
        await page.goto(p.url);
        await expect(page.locator(newPage(p.marker))).toBeVisible({ timeout: 20000 });
        await expect(page.getByTestId('page-version')).toHaveCount(0);
        await page.locator('body').press('Shift+KeyU');
        await expect(page.locator(newPage(p.marker))).toBeVisible();
        expect(await page.evaluate(k => localStorage.getItem(k), storageKey(p.key))).toBe('vanha');
    });
}
