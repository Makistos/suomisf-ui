import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';

// The statistics page in the identity style, under trial: the current tabs and charts (docs/stats-plan.md) in the identity frame,
// the open tab in the URL as before (?tab=…).
const newPage = (page: Page) => page.locator('[data-stats-page="uusi"]');

async function openNew(page: Page, query = '') {
    await page.goto('/faq');
    await page.evaluate(() => localStorage.setItem('suomisf.statsPageVersion', 'uusi'));
    await page.goto(`/stats${query}`);
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
}

test('the switch button and Shift+U swap the statistics page', async ({ adminPage: page }) => {
    await page.goto('/stats');
    const toggle = page.getByTestId('page-version');
    await expect(toggle).toHaveText('Uusi tilastosivu', { timeout: 20000 });
    await toggle.click();
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
    await page.keyboard.press('Shift+KeyU');
    await expect(page.getByRole('heading', { name: 'Tilastoja' })).toBeVisible({ timeout: 20000 });
});

test('every tab opens from its button and from the URL, and shows its statistics; the admin tabs are there', async ({ adminPage: page }) => {
    await openNew(page);
    const tabs = page.getByRole('tablist', { name: 'Tilastojen aiheet' }).getByRole('tab');
    await expect(tabs).toHaveCount(12);
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('.surface-card').first()).toBeVisible({ timeout: 20000 });
    const names = await tabs.allInnerTexts();
    for (const name of names.slice(1)) {
        await tabs.filter({ hasText: new RegExp(`^${name}$`) }).click();
        await expect(tabs.filter({ hasText: new RegExp(`^${name}$`) })).toHaveAttribute('aria-selected', 'true');
        await expect(page).toHaveURL(/tab=/);
        // each tab renders its own content without breaking the page
        await expect(page.getByRole('tabpanel')).not.toBeEmpty({ timeout: 20000 });
    }
    await page.goto('/stats?tab=lehdet');
    await expect(tabs.filter({ hasText: /^Lehdet$/ })).toHaveAttribute('aria-selected', 'true', { timeout: 20000 });
    await expect(page.locator('.stat-card').first()).toBeVisible({ timeout: 20000 });
});

test('cards are rules, not boxes; the charts keep their table views', async ({ adminPage: page }) => {
    await openNew(page, '?tab=julkaisut');
    const card = page.locator('.stat-card').first();
    await expect(card).toBeVisible({ timeout: 20000 });
    const [shadow, border] = await card.evaluate(el => [getComputedStyle(el).boxShadow, getComputedStyle(el).borderTopWidth]);
    expect(shadow).toBe('none');
    expect(border).toBe('2px');
    await card.getByText('Näytä data').click();
    await expect(card.locator('details[open]')).toBeVisible();
});

test('on a phone the page fits; no accessibility violations', async ({ adminPage: page }) => {
    await openNew(page);
    await expect(page.locator('.surface-card').first()).toBeVisible({ timeout: 20000 });
    const [site, own] = await page.evaluate(() => [
        getComputedStyle(document.body).backgroundColor,
        getComputedStyle(document.querySelector('[data-stats-page="uusi"]')!).backgroundColor,
    ]);
    expect(own).toBe(site);
    await page.waitForLoadState('networkidle');
    await expectAccessible(page, { include: '[data-stats-page="uusi"]' });
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});
