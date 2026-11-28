import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';

// The new award list (docs/ui-redesign/pages/awards.md, identity style) under trial. Everyone else gets the current list
// (tests/anon|user/awards-version.spec.ts).
type ListAward = { id: number; name: string; domestic: boolean; categories: unknown[]; winner_count: number; first_year: number | null; last_year: number | null };
const newPage = (page: Page) => page.locator('[data-awards-page="uusi"]');
const rows = (page: Page) => page.locator('.aw-table tbody tr');

async function openNew(page: Page, query = '') {
    const response = page.waitForResponse(r => new URL(r.url()).pathname.endsWith('/api/awards')).then(r => r.json() as Promise<ListAward[]>);
    await page.goto('/faq');
    await page.evaluate(() => localStorage.setItem('suomisf.awardsPageVersion', 'uusi'));
    await page.goto(`/awards${query}`);
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
    const data = await response;
    await expect(rows(page).first()).toBeVisible({ timeout: 20000 });
    return data;
}

test('the switch button and Shift+U swap the award list, apart from the award page\'s choice', async ({ adminPage: page }) => {
    await page.goto('/awards');
    const toggle = page.getByTestId('page-version');
    await expect(toggle).toHaveText('Uusi palkintoluettelo', { timeout: 20000 });
    await toggle.click();
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
    await page.waitForLoadState('networkidle');
    await page.goto('/awards/2');
    await expect(page.locator('main.award-page h1')).toBeVisible({ timeout: 20000 });
    await page.waitForLoadState('networkidle');
    await page.goto('/awards');
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
    await page.keyboard.press('Shift+KeyU');
    await expect(page.locator('main.all-content h1.maintitle', { hasText: 'Palkinnot' })).toBeVisible({ timeout: 20000 });
});

test('domestic and foreign tables with years, winners and categories from the list; the caveat as a note', async ({ adminPage: page }) => {
    const data = await openNew(page);
    const domestic = data.filter(a => a.domestic).length;
    await expect(page.locator('.aw-lead')).toHaveText(`${data.length} palkintoa: ${domestic} kotimaista ja ${data.length - domestic} ulkomaista.`);
    await expect(page.locator('.aw-note')).toContainText('luetellaan vain teokset ja henkilöt');
    await expect(page.getByRole('heading', { name: /^Kotimaiset palkinnot/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: /^Ulkomaiset palkinnot/ })).toBeVisible();
    await expect(rows(page)).toHaveCount(data.length);
    const hugo = data.find(a => a.name === 'Hugo')!;
    const row = rows(page).filter({ has: page.getByRole('link', { name: 'Hugo', exact: true }) });
    await expect(row.locator('.aw-y')).toHaveText(`${hugo.first_year}–${hugo.last_year}`);
    await expect(row.locator('.aw-n').first()).toContainText(String(hugo.winner_count));
    await expect(row.locator('.aw-n').last()).toContainText(String(hugo.categories.length));
    await expect(row.getByRole('link')).toHaveAttribute('href', `/awards/${hugo.id}`);
    // the description is clamped to two lines
    const p = row.locator('.aw-name p');
    expect(await p.evaluate(el => el.scrollHeight > el.clientHeight || getComputedStyle(el).webkitLineClamp === '2')).toBe(true);
});

test('name search and origin chips filter in the URL; columns sort; Tyhjennä clears', async ({ adminPage: page }) => {
    const data = await openNew(page);
    await page.getByRole('searchbox', { name: 'Nimi' }).fill('hugo');
    await expect(page).toHaveURL(/haku=hugo/);
    await expect(rows(page)).toHaveCount(data.filter(a => a.name.toLowerCase().includes('hugo')).length);
    await page.getByRole('searchbox', { name: 'Nimi' }).fill('');
    await page.getByRole('group', { name: 'Alkuperä' }).getByRole('button', { name: /^Kotimaiset/ }).click();
    await expect(page).toHaveURL(/alkupera=kotimaiset/);
    await expect(rows(page)).toHaveCount(data.filter(a => a.domestic).length);
    await expect(page.getByRole('heading', { name: /^Ulkomaiset palkinnot/ })).toHaveCount(0);
    await page.getByRole('button', { name: 'Voittajia' }).first().click();
    await expect(page).toHaveURL(/jarjestys=voittajia/);
    const most = data.filter(a => a.domestic).sort((a, b) => b.winner_count - a.winner_count)[0];
    await expect(rows(page).first().locator('.aw-name a')).toHaveText(most.name);
    await page.getByRole('button', { name: 'Vuodet' }).first().click();
    await expect(page.locator('th.aw-y').first()).toHaveAttribute('aria-sort', 'ascending');
    await page.reload();
    await expect(page.locator('th.aw-y').first()).toHaveAttribute('aria-sort', 'ascending', { timeout: 20000 });
    await page.getByRole('button', { name: 'Tyhjennä', exact: true }).click();
    await expect(page).toHaveURL(/\/awards$/);
});

test('an admin can open the new award form', async ({ adminPage: page }) => {
    await openNew(page);
    await page.getByRole('button', { name: 'Lisää palkinto' }).click();
    await expect(page.getByRole('dialog', { name: 'Lisää palkinto' })).toBeVisible();
});

test('on a phone the rows are cards with a sort select; a failed request has retry; no accessibility violations', async ({ adminPage: page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openNew(page);
    await expect(page.getByLabel('Järjestys')).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await page.getByLabel('Järjestys').selectOption({ label: 'Eniten voittajia' });
    await expect(page).toHaveURL(/jarjestys=voittajia/);
    await page.setViewportSize({ width: 1280, height: 900 });
    const [site, own] = await page.evaluate(() => [
        getComputedStyle(document.body).backgroundColor,
        getComputedStyle(document.querySelector('[data-awards-page="uusi"]')!).backgroundColor,
    ]);
    expect(own).toBe(site);
    await page.waitForLoadState('networkidle');
    await expectAccessible(page, { include: '[data-awards-page="uusi"]' });
    let fail = true;
    await page.route('**/api/awards', route => (fail ? route.fulfill({ status: 500, body: '{}' }) : route.fallback()));
    await page.evaluate(() => sessionStorage.clear());
    await page.reload();
    await expect(page.getByRole('alert')).toContainText('Palkintoja ei saatu haettua.', { timeout: 20000 });
    fail = false;
    await page.getByRole('button', { name: 'Yritä uudelleen' }).click();
    await expect(rows(page).first()).toBeVisible({ timeout: 20000 });
});
