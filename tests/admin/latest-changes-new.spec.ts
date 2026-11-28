import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';

// The new latest additions and changes pages (docs/ui-redesign/pages/latest-changes.md, identity style) under trial.
const latest = (page: Page) => page.locator('[data-latest-page="uusi"]');
const changes = (page: Page) => page.locator('[data-changes-page="uusi"]');

async function open(page: Page, key: 'latest' | 'changes', url: string) {
    await page.goto('/faq');
    await page.evaluate(k => localStorage.setItem(`suomisf.${k}PageVersion`, 'uusi'), key);
    await page.goto(url);
}

test('the switch buttons and Shift+U swap each page; the two pages link to each other', async ({ adminPage: page }) => {
    await page.goto('/latest');
    const toggle = page.getByTestId('page-version');
    await expect(toggle).toHaveText('Uusi uusimpien sivu', { timeout: 20000 });
    await toggle.click();
    await expect(latest(page)).toBeVisible({ timeout: 20000 });
    await page.getByRole('navigation', { name: 'Uusimmat ja muutokset' }).getByRole('link', { name: 'Muutokset' }).click();
    await expect(page).toHaveURL(/\/changes$/);
    await expect(toggle).toHaveText('Uusi muutossivu', { timeout: 20000 });
    await page.keyboard.press('Shift+KeyU');
    await expect(changes(page)).toBeVisible({ timeout: 20000 });
});

test('latest works newest first, 20 at a time; "Näytä seuraavat 20" adds 20', async ({ adminPage: page }) => {
    const response = page.waitForResponse(r => r.url().includes('/api/bookindex?') && r.url().includes('sort=added')).then(r => r.json());
    await open(page, 'latest', '/latest');
    const data = await response;
    const rows = page.locator('.bn-row');
    await expect(rows).toHaveCount(20, { timeout: 20000 });
    await expect(rows.first().locator('a.bn-t')).toHaveAttribute('href', `/works/${data.works[0].id}`);
    await page.getByRole('button', { name: 'Näytä seuraavat 20' }).click();
    await expect(rows).toHaveCount(40);
});

test('each tab by name in the URL: painokset, novellit, henkilöt, kannet', async ({ adminPage: page }) => {
    await open(page, 'latest', '/latest?tyyppi=painokset');
    await expect(page.getByRole('tab', { name: 'Painokset' })).toHaveAttribute('aria-selected', 'true', { timeout: 20000 });
    await expect(page.locator('.er-row')).toHaveCount(20, { timeout: 20000 });
    await expect(page.locator('.er-row .er-pub a').first()).toHaveAttribute('href', /\/publishers\/\d+$/);
    await page.getByRole('tab', { name: 'Novellit' }).click();
    await expect(page).toHaveURL(/tyyppi=novellit/);
    await expect(page.locator('.sr-row')).toHaveCount(20, { timeout: 20000 });
    await page.getByRole('tab', { name: 'Henkilöt' }).click();
    await expect(page.locator('.lt-people li')).toHaveCount(20, { timeout: 20000 });
    await page.getByRole('tab', { name: 'Kannet' }).click();
    await expect(page.locator('.lt-covers li')).toHaveCount(20, { timeout: 20000 });
    await page.getByRole('button', { name: 'Näytä seuraavat 20' }).click();
    await expect(page.locator('.lt-covers li')).toHaveCount(40, { timeout: 20000 });
    await page.getByRole('tab', { name: 'Teokset' }).click();
    await expect(page).toHaveURL(/\/latest$/);
});

test('changes: day bars, a feed of days newest first, filters in the URL, the user for admins, Historia', async ({ adminPage: page }) => {
    const response = page.waitForResponse(r => r.url().includes('/api/changefeed')).then(r => r.json());
    await open(page, 'changes', '/changes');
    const feed = await response;
    await expect(page.locator('.lt-bars button')).toHaveCount(31, { timeout: 20000 });
    const days = page.locator('.lt-day');
    await expect(days.first()).toBeVisible();
    expect(await days.count()).toBe(feed.days.length);
    await expect(page.getByRole('combobox', { name: 'Käyttäjä' })).toBeVisible();
    await page.getByRole('group', { name: 'Tyyppi' }).getByRole('button', { name: 'Asiasanat' }).click();
    await expect(page).toHaveURL(/tyyppi=asiasanat/);
    await expect.poll(async () => (await page.locator('.lt-obj > span').allInnerTexts()).every(t => t === 'Asiasana')).toBe(true);
    await page.getByRole('group', { name: 'Tyyppi' }).getByRole('button', { name: 'Kaikki' }).click();
    await page.getByRole('group', { name: 'Tyyppi' }).getByRole('button', { name: 'Teokset' }).click();
    const hist = page.getByRole('button', { name: 'Historia' }).first();
    await expect(hist).toBeVisible({ timeout: 20000 });
    await hist.click();
    await expect(page.getByRole('dialog')).toBeVisible({ timeout: 20000 });
    await page.keyboard.press('Escape');
    if (feed.next_before) {
        const before = await days.count();
        await page.getByRole('button', { name: 'Vanhemmat muutokset' }).click();
        await expect.poll(() => days.count()).toBeGreaterThan(before);
    }
});

test('a bar starts the feed from its day', async ({ adminPage: page }) => {
    await open(page, 'changes', '/changes');
    const bars = page.locator('.lt-bars button:not([disabled])');
    await expect(bars.first()).toBeVisible({ timeout: 20000 });
    const last = bars.last();
    const label = await last.getAttribute('aria-label');
    await last.click();
    // a day already loaded scrolls into view; an older one starts the feed there (alkaen in the URL)
    if (/alkaen=/.test(page.url())) await expect(page.locator('.lt-day').first()).toBeVisible({ timeout: 20000 });
    expect(label).toMatch(/muutosta$/);
});

test('on a phone both pages fit; no accessibility violations', async ({ adminPage: page }) => {
    await open(page, 'changes', '/changes');
    await expect(page.locator('.lt-feed li').first()).toBeVisible({ timeout: 20000 });
    await page.waitForLoadState('networkidle');
    await expectAccessible(page, { include: '[data-changes-page="uusi"]' });
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await open(page, 'latest', '/latest?tyyppi=painokset');
    await expect(page.locator('.er-row').first()).toBeVisible({ timeout: 20000 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.waitForLoadState('networkidle');
    await expectAccessible(page, { include: '[data-latest-page="uusi"]' });
});
