import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';

// The new profile, user list and admin page (docs/ui-redesign/pages/users-admin.md, identity style) under trial. The profile's
// lists come from GET /api/users/:id/books, paged on the server. User 2 has a large collection in the test data.
const profile = (page: Page) => page.locator('[data-profile-page="uusi"]');
const rows = (page: Page) => page.locator('.usr-table tbody tr');

async function open(page: Page, key: 'profile' | 'users' | 'admin', url: string) {
    await page.goto('/faq');
    await page.evaluate(k => localStorage.setItem(`suomisf.${k}PageVersion`, 'uusi'), key);
    await page.goto(url);
}

test('the switch buttons and Shift+U swap each page on its own', async ({ adminPage: page }) => {
    await page.goto('/users/2');
    const toggle = page.getByTestId('page-version');
    await expect(toggle).toHaveText('Uusi profiilisivu', { timeout: 20000 });
    await toggle.click();
    await expect(profile(page)).toBeVisible({ timeout: 20000 });
    await page.waitForLoadState('networkidle');
    await page.goto('/users');
    await expect(toggle).toHaveText('Uusi käyttäjäluettelo', { timeout: 20000 });
    await page.goto('/admin');
    await expect(toggle).toHaveText('Uusi ylläpitosivu', { timeout: 20000 });
    await page.keyboard.press('Shift+KeyU');
    await expect(page.locator('[data-admin-page="uusi"]')).toBeVisible({ timeout: 20000 });
});

test('the profile: facts and tab counts from the API; the collection 25 a page with written-out printings and prices in words', async ({ adminPage: page }) => {
    const response = page.waitForResponse(r => r.url().includes('/api/users/2/books?')).then(r => r.json());
    await open(page, 'profile', '/users/2');
    const data = await response;
    await expect(page.locator('.usr-facts')).toContainText(`${data.counts.owned.toLocaleString('fi-FI').replace(/\s/g, ' ')} painosta kokoelmassa`);
    await expect(page.getByRole('tab', { name: /^Kokoelma/ })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tab', { name: /^Muistilista/ }).locator('small')).toHaveText(String(data.counts.wishlist));
    await expect(rows(page)).toHaveCount(25);
    await expect(page.locator('.usr-paging')).toContainText('Näytetään 1–25');
    const header = await page.locator('.usr-table th').allInnerTexts();
    expect(header).toEqual(['Kirja', 'Kustantaja ja vuosi', 'Painos', 'Kunto', 'Hinta', 'Huomautus']);
    await expect(rows(page).first().locator('.usr-book a')).toHaveAttribute('href', /\/works\/\d+$/);
    await expect(page.locator('.usr-price small').first()).toHaveText(/vastine|sama painos/);
    // another user's profile: no owner note, no export
    await expect(page.locator('.usr-note')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Lataa CSV' })).toHaveCount(0);
});

test('tabs by name in the URL; search, condition chips and sort; paging', async ({ adminPage: page }) => {
    await open(page, 'profile', '/users/2');
    await expect(rows(page).first()).toBeVisible({ timeout: 20000 });
    await page.getByRole('group', { name: 'Kunto' }).getByRole('button', { name: 'K3' }).click();
    await expect(page).toHaveURL(/kunto=3/);
    await expect.poll(async () => (await page.locator('tbody .usr-cond').allInnerTexts()).every(t => t.endsWith('K3'))).toBe(true);
    await page.getByLabel('Järjestys').selectOption({ label: 'Uusimmat ensin' });
    await expect(page).toHaveURL(/jarjestys=uusin/);
    await page.getByLabel('Hae').fill('asimov');
    await page.getByLabel('Hae').press('Enter');
    await expect(page).toHaveURL(/haku=asimov/);
    await expect(rows(page).first().locator('.usr-book small')).toContainText('Asimov');
    await page.reload();
    await expect(page.getByLabel('Hae')).toHaveValue('asimov', { timeout: 20000 });
    await page.getByRole('tab', { name: /^Muistilista/ }).click();
    await expect(page).toHaveURL(/nakyma=muistilista$/);
    await expect(page.locator('.usr-table th')).not.toContainText(['Kunto']);
    await page.getByRole('tab', { name: /^Luetut/ }).click();
    await expect(page).toHaveURL(/nakyma=luetut/);
    await expect(page.getByRole('group', { name: 'Mielipide' })).toBeVisible();
    await page.goto('/users/2');
    await page.getByRole('button', { name: 'Seuraava ›' }).click();
    await expect(page).toHaveURL(/sivu=2/);
    await expect(page.locator('.usr-paging')).toContainText('Näytetään 26–50');
});

test('statistics: four numbers, the value with its breakdown, bars for genres, publishers and years', async ({ adminPage: page }) => {
    await open(page, 'profile', '/users/2?nakyma=tilastot');
    await expect(page.locator('.usr-numbers > div')).toHaveCount(4, { timeout: 20000 });
    await expect(page.locator('.usr-bars h3')).toContainText(['Genret', 'Kustantajat', 'Painovuodet']);
    await expect(page.locator('.usr-bar').first()).toBeVisible();
    await page.getByRole('button', { name: 'Kokoelman arvon erittely' }).click();
    await expect(page.getByRole('dialog')).toBeVisible({ timeout: 20000 });
});

test('the user list: sorted by collection size, search and chips in the URL, "–" for empty counts', async ({ adminPage: page }) => {
    await open(page, 'users', '/users');
    await expect(rows(page).first()).toBeVisible({ timeout: 20000 });
    const owned = (await page.locator('tbody tr td:nth-child(2)').allInnerTexts()).map(t => Number(t.replace(/\D/g, '')) || 0);
    expect(owned).toEqual([...owned].sort((a, b) => b - a));
    await expect(page.locator('tbody .usr-dim').first()).toHaveText('–');
    await page.getByRole('group', { name: 'Rajaus' }).getByRole('button', { name: 'Ylläpitäjät' }).click();
    await expect(page).toHaveURL(/rajaus=yllapitajat/);
    await expect(rows(page).filter({ hasNot: page.locator('.usr-role') })).toHaveCount(0);
    await expect(rows(page).first().locator('.usr-role')).toHaveText('Ylläpitäjä');
    await page.getByRole('searchbox', { name: 'Nimi' }).fill('test');
    await expect(page).toHaveURL(/haku=test/);
    await expect(rows(page).first().getByRole('link')).toHaveAttribute('href', /\/users\/\d+$/);
});

test('the admin page: the tool buttons on top, one tool at a time in the URL, quick actions', async ({ adminPage: page }) => {
    await open(page, 'admin', '/admin');
    const tools = page.getByRole('navigation', { name: 'Työkalut' }).getByRole('button');
    await expect(tools).toHaveCount(6, { timeout: 20000 });
    // Palaute first, and the tool the page opens with (feedback.md 3)
    await expect(page.getByRole('region', { name: 'Palaute' })).toBeVisible();
    // the buttons come before the tool, and the tool has no heading of its own
    await expect(page.locator('.usr-tool h2')).toHaveCount(0);
    await tools.filter({ hasText: 'Samankaltaiset asiasanat' }).click();
    await expect(page).toHaveURL(/tyokalu=asiasanaparit/);
    await expect(page.getByRole('region', { name: 'Samankaltaiset asiasanat' })).toBeVisible();
    await tools.filter({ hasText: 'Sovitukset: linkit puuttuvat' }).click();
    await expect(page).toHaveURL(/tyokalu=sovituslinkit/);
    await expect(page.getByRole('region', { name: 'Sovitukset: linkit puuttuvat' }).getByRole('button', { name: 'Hae teoksia' })).toBeVisible();
    await page.goto('/admin?tyokalu=linkkilahteet');
    await expect(page.getByRole('region', { name: 'Teosten linkkien lähteet' })).toBeVisible({ timeout: 20000 });
    await expect(tools.filter({ hasText: 'Teosten linkkien lähteet' })).toHaveAttribute('aria-current', 'true');
    await page.getByRole('button', { name: 'Uusi henkilö' }).click();
    await expect(page.getByRole('dialog', { name: 'Uusi henkilö' })).toBeVisible({ timeout: 20000 });
    await page.keyboard.press('Escape');
    await expect(page.getByRole('link', { name: 'Muutokset' })).toHaveAttribute('href', '/changes');
});

test('an unknown user says so; on a phone the pages fit; no accessibility violations', async ({ adminPage: page }) => {
    await open(page, 'profile', '/users/2');
    await expect(rows(page).first()).toBeVisible({ timeout: 20000 });
    const [site, own] = await page.evaluate(() => [
        getComputedStyle(document.body).backgroundColor,
        getComputedStyle(document.querySelector('[data-profile-page="uusi"]')!).backgroundColor,
    ]);
    expect(own).toBe(site);
    await page.waitForLoadState('networkidle');
    await expectAccessible(page, { include: '[data-profile-page="uusi"]' });
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await open(page, 'users', '/users');
    await expect(rows(page).first()).toBeVisible({ timeout: 20000 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.waitForLoadState('networkidle');
    await expectAccessible(page, { include: '[data-users-page="uusi"]' });
    await page.goto('/users/99999999');
    await expect(page.getByText('Käyttäjää ei löytynyt')).toBeVisible({ timeout: 20000 });
});
