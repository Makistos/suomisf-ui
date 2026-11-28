import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';

// The new magazine list (docs/ui-redesign/pages/magazines.md, identity style) under trial. Everyone else gets the current list
// (tests/anon|user/magazines-version.spec.ts).
const newPage = (page: Page) => page.locator('[data-magazines-page="uusi"]');
const rows = (page: Page) => page.locator('.mg-table tbody tr');
type Mag = { id: number; name: string; type: { id: number; name: string }; issues: { id: number; year: number }[] };

async function openNew(page: Page, query = '') {
    const response = page.waitForResponse(r => new URL(r.url()).pathname.endsWith('/api/magazines')).then(r => r.json() as Promise<Mag[]>);
    await page.goto('/faq');
    await page.evaluate(() => localStorage.setItem('suomisf.magazinesPageVersion', 'uusi'));
    await page.goto(`/magazines${query}`);
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
    const data = await response;
    await expect(rows(page).first()).toBeVisible({ timeout: 20000 });
    return data;
}

test('the switch button and Shift+U swap the magazine list, apart from the magazine page\'s choice', async ({ adminPage: page }) => {
    await page.goto('/magazines');
    const toggle = page.getByTestId('page-version');
    await expect(toggle).toHaveText('Uusi lehtiluettelo', { timeout: 20000 });
    await toggle.click();
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
    await expect(toggle).toHaveText('Nykyinen lehtiluettelo');
    await page.waitForLoadState('networkidle');
    await page.goto('/magazines/47');
    await expect(page.locator('main.magazine-page h1')).toBeVisible({ timeout: 20000 });
    await page.waitForLoadState('networkidle');
    await page.goto('/magazines');
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
    await page.keyboard.press('Shift+KeyU');
    await expect(page.locator('main.all-content h1.title', { hasText: 'Lehdet' })).toBeVisible({ timeout: 20000 });
});

test('every magazine with its type, years and issue count; the header counts the catalogued ones', async ({ adminPage: page }) => {
    const data = await openNew(page);
    const catalogued = data.filter(m => m.issues.length > 0).length;
    await expect(page.locator('.mg-head > p').first()).toHaveText(`${data.length} lehteä, joista ${catalogued}:n numerot on luetteloitu.`);
    await expect(rows(page)).toHaveCount(data.length);
    const t = data.find(m => m.id === 47)!;
    const years = t.issues.map(i => i.year);
    const row = rows(page).filter({ has: page.getByRole('link', { name: t.name, exact: true }) });
    await expect(row.locator('.mg-type')).toHaveText(t.type.name);
    await expect(row.locator('.mg-y')).toHaveText(`${Math.min(...years)}–${Math.max(...years)}`);
    await expect(row.locator('.mg-n')).toContainText(String(t.issues.length));
    await expect(row.getByRole('link')).toHaveAttribute('href', '/magazines/47');
    // A magazine without catalogued issues says so instead of an empty row (magazines.md).
    const empty = data.find(m => m.issues.length === 0)!;
    await expect(rows(page).filter({ hasText: empty.name }).locator('.mg-zero')).toHaveText('numeroita ei ole vielä luetteloitu');
});

test('name search, type chips and "Vain luetteloidut" filter in the URL; Tyhjennä clears', async ({ adminPage: page }) => {
    const data = await openNew(page);
    await page.getByRole('searchbox', { name: 'Nimi' }).fill('tähti');
    await expect(page).toHaveURL(/haku=t%C3%A4hti|haku=tähti/);
    await expect(rows(page)).toHaveCount(data.filter(m => m.name.toLowerCase().includes('tähti')).length);
    await page.getByRole('searchbox', { name: 'Nimi' }).fill('');
    const types = page.getByRole('group', { name: 'Tyyppi' });
    await types.getByRole('button', { name: 'SF-lehdet' }).click();
    await expect(page).toHaveURL(/tyyppi=2/);
    await expect(rows(page)).toHaveCount(data.filter(m => m.type.id === 2).length);
    await types.getByRole('button', { name: 'Kaikki' }).click();
    // the checkbox follows the URL, so it changes after the click (check() looks too soon)
    await page.getByLabel(/Vain luetteloidut/).click();
    await expect(page).toHaveURL(/luetteloidut=1/);
    await expect(rows(page)).toHaveCount(data.filter(m => m.issues.length > 0).length);
    await expect(page.locator('.mg-zero')).toHaveCount(0);
    await page.reload();
    await expect(page.getByLabel(/Vain luetteloidut/)).toBeChecked({ timeout: 20000 });
    await page.getByRole('button', { name: 'Tyhjennä', exact: true }).click();
    await expect(page).toHaveURL(/\/magazines$/);
});

test('every column sorts; by issue count the biggest first, magazines without issues last', async ({ adminPage: page }) => {
    const data = await openNew(page);
    await page.getByRole('button', { name: 'Numeroita' }).click();
    await expect(page).toHaveURL(/jarjestys=numerot$/);
    const biggest = [...data].sort((a, b) => b.issues.length - a.issues.length)[0];
    await expect(rows(page).first().locator('.mg-name')).toHaveText(biggest.name);
    await expect(rows(page).last().locator('.mg-zero')).toBeVisible();
    await page.getByRole('button', { name: 'Numeroita' }).click();
    await expect(page).toHaveURL(/suunta=nouseva/);
    await page.getByRole('button', { name: 'Vuodet' }).click();
    await expect(page.locator('th.mg-y')).toHaveAttribute('aria-sort', 'ascending');
    await page.getByRole('button', { name: 'Tyyppi' }).click();
    await expect(page).toHaveURL(/jarjestys=tyyppi/);
    await page.getByRole('button', { name: 'Nimi' }).click();
    await expect(page).toHaveURL(/\/magazines$/);
});

test('on a phone the rows are cards with a sort select; the page fits', async ({ adminPage: page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openNew(page);
    // the sort select shows only in the phone layout. Other specs add magazines with long one-word names in parallel, which once
    // overflowed the cards (names now wrap anywhere).
    await expect(page.getByLabel('Järjestys')).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await page.getByLabel('Järjestys').selectOption({ label: 'Eniten numeroita' });
    await expect(page).toHaveURL(/jarjestys=numerot/);
    await expect(rows(page).first().locator('.mg-unit')).toBeVisible();
});

test('a failed request shows an error with retry; no accessibility violations', async ({ adminPage: page }) => {
    let fail = true;
    await page.route('**/api/magazines', route => (fail ? route.fulfill({ status: 500, body: '{}' }) : route.fallback()));
    await page.goto('/faq');
    await page.evaluate(() => localStorage.setItem('suomisf.magazinesPageVersion', 'uusi'));
    await page.goto('/magazines');
    await expect(page.getByRole('alert')).toContainText('Lehtiä ei saatu haettua.', { timeout: 20000 });
    fail = false;
    await page.getByRole('button', { name: 'Yritä uudelleen' }).click();
    await expect(rows(page).first()).toBeVisible({ timeout: 20000 });
    const [site, own] = await page.evaluate(() => [
        getComputedStyle(document.body).backgroundColor,
        getComputedStyle(document.querySelector('[data-magazines-page="uusi"]')!).backgroundColor,
    ]);
    expect(own).toBe(site);
    await page.waitForLoadState('networkidle');
    await expectAccessible(page, { include: '[data-magazines-page="uusi"]' });
});
