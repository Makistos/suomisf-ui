import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';

// The new publisher series list and page (docs/ui-redesign/pages/pubseries.md, identity style) under trial. The books are the
// publisher page's edition rows (GET /api/pubseries/:id/editions). Sci-fi -sarja (WSOY) = 180, unnumbered; Kariston
// nuorisonkirjoja = 65, numbered.
const SCIFI = 180;
const KARISTO = 65;
const listPage = (page: Page) => page.locator('[data-pubseries-list="uusi"]');
const seriesPage = (page: Page) => page.locator('[data-pubseries-page="uusi"]');
const listRows = (page: Page) => page.locator('.psr-table tbody tr');
const books = (page: Page) => page.locator('.er-row');

async function open(page: Page, key: 'List' | 'Page', url: string) {
    await page.goto('/faq');
    await page.evaluate(k => localStorage.setItem(`suomisf.pubseries${k}Version`, 'uusi'), key);
    await page.goto(url);
}

test('the switch buttons and Shift+U swap the list and the series page, each on its own', async ({ adminPage: page }) => {
    await page.goto('/pubseries');
    const toggle = page.getByTestId('page-version');
    await expect(toggle).toHaveText('Uusi sarjaluettelo', { timeout: 20000 });
    await toggle.click();
    await expect(listPage(page)).toBeVisible({ timeout: 20000 });
    await page.waitForLoadState('networkidle');
    await page.goto(`/pubseries/${SCIFI}`);
    await expect(page.locator('main.pubseries-page h1')).toBeVisible({ timeout: 20000 });
    await expect(toggle).toHaveText('Uusi sarjasivu');
    await page.keyboard.press('Shift+KeyU');
    await expect(seriesPage(page)).toBeVisible({ timeout: 20000 });
});

test('the list loads without editions: name, linked publisher, books and years; trimmed names', async ({ adminPage: page }) => {
    const response = page.waitForResponse(r => new URL(r.url()).pathname.endsWith('/api/pubseriesindex'));
    await open(page, 'List', '/pubseries');
    const data = await (await response).json();
    await expect(listRows(page)).toHaveCount(data.length, { timeout: 20000 });
    const scifi = listRows(page).filter({ has: page.getByRole('link', { name: 'Sci-fi -sarja', exact: true }) });
    await expect(scifi.locator('.psr-pub a')).toHaveText('WSOY');
    await expect(scifi.locator('.psr-pub a')).toHaveAttribute('href', /\/publishers\/\d+$/);
    await expect(scifi.locator('.psr-n')).toContainText('55');
    await expect(scifi.locator('.psr-y')).toHaveText('1974–1996');
    for (const name of await page.locator('.psr-name a').allInnerTexts()) expect(name).toBe(name.trim());
    // no request for the current list's every edition
    expect(data.every((s: Record<string, unknown>) => !('editions_list' in s) && typeof s.editions === 'number')).toBe(true);
});

test('list filters and sorts live in the URL and survive reload', async ({ adminPage: page }) => {
    await open(page, 'List', '/pubseries');
    await expect(listRows(page).first()).toBeVisible({ timeout: 20000 });
    await page.getByRole('searchbox', { name: 'Kustantaja' }).fill('wsoy');
    await expect(page).toHaveURL(/kustantaja=wsoy/);
    for (const p of await page.locator('tbody .psr-pub').allInnerTexts()) expect(p.toLowerCase()).toContain('wsoy');
    await page.getByRole('searchbox', { name: 'Nimi' }).fill('sci');
    await expect(listRows(page).filter({ hasText: 'Sci-fi -sarja' })).toHaveCount(1);
    await page.reload();
    await expect(page.getByRole('searchbox', { name: 'Nimi' })).toHaveValue('sci', { timeout: 20000 });
    await page.getByRole('button', { name: 'Tyhjennä', exact: true }).click();
    await page.getByRole('button', { name: 'Kirjoja' }).click();
    await expect(page).toHaveURL(/jarjestys=kirjoja/);
    await expect.poll(async () => {
        const counts = (await page.locator('tbody .psr-n').allInnerTexts()).slice(0, 10).map(t => Number(t.replace(/\D/g, '')));
        return counts.length === 10 && counts.every((c, i) => i === 0 || counts[i - 1] >= c);
    }).toBe(true);
    await page.getByRole('button', { name: 'Vuodet' }).click();
    await expect(page.locator('th.psr-y')).toHaveAttribute('aria-sort', 'ascending');
});

test('Sci-fi -sarja: linked publisher, facts, genres and authors; the books oldest first in decades, as a list', async ({ adminPage: page }) => {
    const summary = page.waitForResponse(r => r.url().includes(`/api/pubseries/${SCIFI}/summary`)).then(r => r.json());
    await open(page, 'Page', `/pubseries/${SCIFI}`);
    const s = await summary;
    await expect(seriesPage(page).locator('h1')).toHaveText('Sci-fi -sarja', { timeout: 20000 });
    await expect(page.locator('.psr-kind')).toHaveText('Kustantajan sarja');
    await expect(page.locator('.psr-facts').first()).toHaveText(`WSOY. ${s.editions} kirjaa ${s.first_year}–${s.last_year}, numeroimaton sarja.`);
    await expect(page.locator('.psr-facts').first().getByRole('link', { name: 'WSOY' })).toHaveAttribute('href', `/publishers/${s.publisher.id}`);
    await expect(page.getByRole('navigation', { name: 'Murupolku' }).getByRole('link', { name: 'WSOY' })).toBeVisible();
    await expect(page.locator('.psr-gbar').first()).toContainText(s.genres[0].name);
    await expect(page.locator('.psr-authors li').first()).toContainText(String(s.authors[0].editions));
    await expect(page.getByRole('button', { name: 'Lista' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#psr-books')).toContainText('ilmestymisjärjestyksessä');
    await expect(page.locator('.er-year').first()).toContainText('1970-luku');
    await expect(books(page)).toHaveCount(s.editions);
    const years = await books(page).locator('.er-y').allInnerTexts();
    const nums = years.map(y => Number(y.replace(/\D/g, '')));
    expect(nums).toEqual([...nums].sort((a, b) => a - b));
    // the series isn't repeated on every row of its own page
    await expect(books(page).locator('.er-ser')).toHaveCount(0);
});

test('a numbered series runs in number order with the number in front of each book', async ({ adminPage: page }) => {
    await open(page, 'Page', `/pubseries/${KARISTO}`);
    await expect(page.locator('.psr-facts').first()).toContainText('numeroitu sarja', { timeout: 20000 });
    await expect(page.locator('#psr-books')).toContainText('sarjan numerojärjestyksessä');
    await expect(page.locator('.er-year')).toHaveCount(0);
    const nums = (await page.locator('.er-num').allInnerTexts()).map(t => Number(t.replace(/\D/g, '')));
    expect(nums.length).toBeGreaterThan(10);
    expect(nums).toEqual([...nums].sort((a, b) => a - b));
});

test('order, Kannet and rows are in the URL; covers have title, author and year', async ({ adminPage: page }) => {
    await open(page, 'Page', `/pubseries/${SCIFI}`);
    await expect(books(page).first()).toBeVisible({ timeout: 20000 });
    await page.getByLabel('Järjestys').selectOption({ label: 'Kirjoittaja' });
    await expect(page).toHaveURL(/jarjestys=kirjoittaja/);
    await expect(page.locator('.er-year')).toHaveCount(0);
    await page.getByRole('button', { name: 'Kannet' }).click();
    await expect(page).toHaveURL(/kannet=1/);
    const tile = page.locator('.er-covers li').first();
    await expect(tile.locator('.er-ct')).not.toBeEmpty();
    await expect(tile.locator('.er-ca').first()).not.toBeEmpty();
    await page.reload();
    await expect(page.getByRole('button', { name: 'Kannet' })).toHaveAttribute('aria-pressed', 'true', { timeout: 20000 });
    await page.getByRole('button', { name: 'Lista' }).click();
    await page.getByLabel('Rivejä').selectOption('50');
    await expect(page).toHaveURL(/riveja=50/);
    await expect(books(page)).toHaveCount(50);
    await page.getByRole('button', { name: 'Seuraava ›' }).click();
    await expect(page).toHaveURL(/sivu=2/);
    await expect(books(page)).toHaveCount(5);
});

test('admin tools: the edit form opens with the series loaded; delete is off while the series has books', async ({ adminPage: page }) => {
    await open(page, 'Page', `/pubseries/${SCIFI}`);
    const dial = page.locator('.fixed-dial');
    await dial.locator('button.p-speeddial-button').click();
    // disabled: clicking it asks nothing (the backend refuses a series that has books)
    await dial.getByRole('menuitem', { name: 'Poista' }).dispatchEvent('click');
    await expect(page.getByRole('alertdialog', { name: 'Varmistus' })).toHaveCount(0);
    await expect(page.getByText('Haluatko varmasti poistaa sarjan?')).toHaveCount(0);
    await dial.locator('button.p-speeddial-button').click();
    await dial.getByRole('menuitem', { name: 'Muokkaa' }).click();
    await expect(page.getByRole('dialog', { name: 'Muokkaa kustantajan sarjaa' }).locator('input').first()).toHaveValue(/Sci-fi/, { timeout: 20000 });
});

test('an unknown series says so; on a phone both pages fit; no accessibility violations', async ({ adminPage: page }) => {
    await open(page, 'Page', `/pubseries/${SCIFI}`);
    await expect(books(page).first()).toBeVisible({ timeout: 20000 });
    const [site, own] = await page.evaluate(() => [
        getComputedStyle(document.body).backgroundColor,
        getComputedStyle(document.querySelector('[data-pubseries-page="uusi"]')!).backgroundColor,
    ]);
    expect(own).toBe(site);
    await page.waitForLoadState('networkidle');
    await expectAccessible(page, { include: '[data-pubseries-page="uusi"]' });
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await open(page, 'List', '/pubseries');
    await expect(page.getByLabel('Järjestys')).toBeVisible({ timeout: 20000 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.waitForLoadState('networkidle');
    await expectAccessible(page, { include: '[data-pubseries-list="uusi"]' });
    await page.goto('/pubseries/99999999');
    await expect(page.getByText('Kustantajan sarjaa ei löytynyt')).toBeVisible({ timeout: 20000 });
});

// Issue #99: as on the publisher page (#90), a genre in Genret filters the printings; only with two or more genres.
test('a genre in Genret filters the printings, one at a time; a second click or the chip clears it (#99)', async ({ adminPage: page }) => {
    await open(page, 'Page', `/pubseries/${SCIFI}`);
    const genres = seriesPage(page).getByRole('complementary', { name: 'Sarjan genret ja kirjoittajat' });
    const fantasy = genres.getByRole('button', { name: /^Fantasia/ });
    await expect(fantasy).toHaveAttribute('aria-pressed', 'false', { timeout: 20000 });
    const response = page.waitForResponse(r => r.url().includes(`/api/pubseries/${SCIFI}/editions`) && r.url().includes('genre=F'));
    await fantasy.click();
    const data: { total: number } = await (await response).json();
    await expect(page).toHaveURL(/genre=F(&|$)/);
    await expect(fantasy).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#psr-books')).toContainText(`${data.total} kirja`);
    await expect(page.locator('#psr-books')).toContainText('Fantasia');
    await expect(books(page)).toHaveCount(data.total);
    for (const g of await page.locator('.er-genres').allInnerTexts()) expect(g).toContain('Fantasia');
    await genres.getByRole('button', { name: /^Kokoelma/ }).click();
    await expect(page).toHaveURL(/genre=kok/);
    await expect(fantasy).toHaveAttribute('aria-pressed', 'false');
    await genres.getByRole('button', { name: /^Kokoelma/ }).click();
    await expect(page).not.toHaveURL(/genre=/);
    // a genre beyond the six shown stays visible while picked; the chip clears it
    await genres.getByRole('button', { name: /genreä kaikkiaan/ }).click();
    const last = genres.getByRole('button', { name: /^Vaihtoehtohistoria/ });
    await last.click();
    await genres.getByRole('button', { name: 'Näytä vähemmän' }).click();
    await expect(last).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'Poista genrerajaus' }).first().click();
    await expect(page).not.toHaveURL(/genre=/);
    await expect(genres.locator('[aria-pressed="true"]')).toHaveCount(0);
});
