import { test, expect } from '../fixtures/guard';

// The new people list is an admin-only trial (tests/admin/people-new.spec.ts).
test('a visitor sees the current people list, no switch, and the hotkey does nothing', async ({ page }) => {
    await page.goto('/faq');    await page.evaluate(() => localStorage.setItem('suomisf.peoplePageVersion', 'uusi'));
    await page.goto('/people');
    await expect(page.getByRole('heading', { name: /Henkilöluettelo/i })).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId('page-version')).toHaveCount(0);
    await page.keyboard.press('Shift+KeyU');
    await expect(page.locator('[data-people-page="uusi"]')).toHaveCount(0);
});

// Bug 1 of people-list.md, fixed on the current page too: sorting by Teoksia gave a 500 and left the table under its overlay.
test('sorting the current list by Teoksia works and the table comes back', async ({ page }) => {
    await page.goto('/people');
    await expect(page.getByRole('heading', { name: /Henkilöluettelo/i })).toBeVisible({ timeout: 20000 });
    const response = page.waitForResponse(r => r.url().includes('/api/people/') && r.url().includes('sortField=workcount'));
    await page.getByRole('columnheader', { name: 'Teoksia' }).click();
    expect((await response).status()).toBe(200);
    await expect(page.locator('.p-datatable-loading-overlay')).toHaveCount(0, { timeout: 20000 });
    await expect(page.getByRole('row').nth(1)).toBeVisible();
});
