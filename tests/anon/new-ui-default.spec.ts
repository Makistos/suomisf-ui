import { test, expect } from '../fixtures/guard';
import { NEW_UI_PAGES, newPage } from '../fixtures/new-ui-pages';

// Every page renders for a visitor. The old pages and their switch are gone (2026-12-20); an old choice left in the
// browser: tests/admin/no-old-pages.spec.ts.
for (const p of NEW_UI_PAGES) {
    test(`a visitor gets the page at ${p.url}`, async ({ page }) => {
        await page.goto(p.url);
        await expect(page.locator(newPage(p.marker))).toBeVisible({ timeout: 20000 });
    });
}
