import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';

// The new book series list and page (docs/ui-redesign/pages/bookseries.md, identity style) under trial. The books are the book
// index's rows (GET /api/bookindex?bookseries=…). Kiekkomaailma (Discworld) = 488; Soturikissat = 374 with ten subseries.
const DISCWORLD = 488;
const WARRIORS = 374;
const listPage = (page: Page) => page.locator('[data-bookseries-list="uusi"]');
const seriesPage = (page: Page) => page.locator('[data-bookseries-page="uusi"]');
const listRows = (page: Page) => page.locator('.bsr-table tbody tr');
const books = (page: Page) => page.locator('.bn-row');

async function open(page: Page, key: 'List' | 'Page', url: string) {
    await page.goto('/faq');
    await page.evaluate(k => localStorage.setItem(`suomisf.bookseries${k}Version`, 'uusi'), key);
    await page.goto(url);
}

test('the switch buttons and Shift+U swap the list and the series page, each on its own', async ({ adminPage: page }) => {
    await page.goto('/bookseries');
    const toggle = page.getByTestId('page-version');
    await expect(toggle).toHaveText('Uusi kirjasarjaluettelo', { timeout: 20000 });
    await toggle.click();
    await expect(listPage(page)).toBeVisible({ timeout: 20000 });
    await page.waitForLoadState('networkidle');
    await page.goto(`/bookseries/${DISCWORLD}`);
    await expect(page.locator('main.bookseries-page h1')).toBeVisible({ timeout: 20000 });
    await expect(toggle).toHaveText('Uusi kirjasarjan sivu');
    await page.keyboard.press('Shift+KeyU');
    await expect(seriesPage(page)).toBeVisible({ timeout: 20000 });
});

test('Discworld opens in reading order as a list; the header names the author, count, first Finnish year and publisher', async ({ adminPage: page }) => {
    const summary = page.waitForResponse(r => r.url().includes(`/api/bookseries/${DISCWORLD}/summary`)).then(r => r.json());
    await open(page, 'Page', `/bookseries/${DISCWORLD}`);
    const s = await summary;
    await expect(seriesPage(page).locator('h1')).toHaveText('Kiekkomaailma', { timeout: 20000 });
    await expect(page.locator('.bsr-orig')).toHaveText('Discworld');
    await expect(page.locator('.bsr-facts')).toContainText(`Terry Pratchett. ${s.works} kirjaa, suomeksi vuodesta ${s.first_fi_year}.`);
    await expect(page.getByRole('button', { name: 'Lista' })).toHaveAttribute('aria-pressed', 'true');
    await expect(books(page)).toHaveCount(34);
    await expect(books(page).first().locator('.bsr-num')).toHaveText('1');
    await expect(books(page).first()).toContainText('Magian väri');
    // one writer: named in the header, not on every row; the series isn't repeated on its own page
    await expect(books(page).first().locator('.bn-a')).toHaveCount(0);
    await expect(books(page).locator('.bn-ser')).toHaveCount(0);
});

test('books that came out in Finnish before earlier volumes say so: Mort and Noitasiskokset', async ({ adminPage: page }) => {
    await open(page, 'Page', `/bookseries/${DISCWORLD}`);
    await expect(books(page).filter({ hasText: 'Mort' }).first().locator('.bsr-early')).toHaveText('ennen aiempia osia', { timeout: 20000 });
    await expect(books(page).filter({ hasText: 'Noitasiskokset' }).locator('.bsr-early')).toHaveText('ennen aiempia osia');
    await expect(books(page).filter({ hasText: 'Magian väri' }).locator('.bsr-early')).toHaveCount(0);
});

test('Suomennosjärjestys puts Noitasiskokset (1993) first; the order and Kannet are in the URL', async ({ adminPage: page }) => {
    await open(page, 'Page', `/bookseries/${DISCWORLD}`);
    await expect(books(page).first()).toBeVisible({ timeout: 20000 });
    await page.getByLabel('Järjestys').selectOption({ label: 'Suomennosjärjestys' });
    await expect(page).toHaveURL(/jarjestys=suomennos/);
    await expect(books(page).first()).toContainText('Noitasiskokset');
    await expect(page.locator('.bsr-early')).toHaveCount(0);
    await page.getByRole('button', { name: 'Kannet' }).click();
    await expect(page).toHaveURL(/kannet=1/);
    const cover = page.locator('.bsr-covers li').first();
    await expect(cover.locator('.bsr-cover b')).toHaveText('6');
    await expect(cover.getByRole('link')).toHaveAttribute('href', /\/works\/\d+$/);
    await page.reload();
    await expect(page.getByRole('button', { name: 'Kannet' })).toHaveAttribute('aria-pressed', 'true', { timeout: 20000 });
    await page.getByLabel('Järjestys').selectOption({ label: 'Nimi' });
    await expect(page).toHaveURL(/jarjestys=nimi/);
});

test('Soturikissat shows ten subseries with their counts, oldest first, and a subseries links back to it', async ({ adminPage: page }) => {
    const summary = page.waitForResponse(r => r.url().includes(`/api/bookseries/${WARRIORS}/summary`)).then(r => r.json());
    await open(page, 'Page', `/bookseries/${WARRIORS}`);
    const s = await summary;
    const cards = page.locator('.bsr-subs li');
    await expect(cards).toHaveCount(10, { timeout: 20000 });
    const total = s.subseries.reduce((n: number, c: { works: number; sub_works: number }) => n + c.works + c.sub_works, 0);
    await expect(page.locator('#bsr-subs')).toContainText(`10 sarjaa, ${total} kirjaa`);
    await expect(page.locator('.bsr-facts')).toContainText(`${s.works} kirjaa ja ${s.sub_works} alasarjoissa`);
    await expect(cards.first().locator('small').last()).toContainText(`${s.subseries[0].works} kirjaa`);
    await cards.first().getByRole('link').click();
    await expect(page.locator('.bsr-facts').first()).toContainText('Osa sarjaa Soturikissat', { timeout: 20000 });
    await expect(page.getByRole('navigation', { name: 'Murupolku' }).getByRole('link', { name: 'Soturikissat' })).toHaveAttribute('href', `/bookseries/${WARRIORS}`);
});

test('the list loads without works: names, parents, authors, books and years; filters and sorts in the URL', async ({ adminPage: page }) => {
    const response = page.waitForResponse(r => new URL(r.url()).pathname.endsWith('/api/bookseriesindex'));
    await open(page, 'List', '/bookseries');
    const data = await (await response).json();
    await expect(listRows(page)).toHaveCount(data.length, { timeout: 20000 });
    const disc = listRows(page).filter({ has: page.getByRole('link', { name: 'Kiekkomaailma', exact: true }) });
    await expect(disc.locator('.bsr-onm')).toHaveText('Discworld');
    await expect(disc.locator('.bsr-au')).toHaveText('Terry Pratchett');
    await expect(disc.locator('.bsr-n')).toContainText('34');
    const sub = listRows(page).filter({ hasText: 'osa sarjaa Soturikissat' }).first();
    await expect(sub.locator('small a')).toHaveAttribute('href', `/bookseries/${WARRIORS}`);
    await page.getByRole('searchbox', { name: 'Nimi' }).fill('disc');
    await expect(listRows(page).filter({ hasText: 'Kiekkomaailma' })).toHaveCount(1);
    await page.getByRole('searchbox', { name: 'Nimi' }).fill('');
    await page.getByRole('searchbox', { name: 'Kirjoittaja' }).fill('hunter');
    await expect(page).toHaveURL(/tekija=hunter/);
    await page.getByLabel(/Vain pääsarjat/).click();
    await expect(page).toHaveURL(/paasarjat=1/);
    await expect(page.locator('tbody .bsr-name small')).toHaveCount(0);
    await page.reload();
    await expect(page.getByLabel(/Vain pääsarjat/)).toBeChecked({ timeout: 20000 });
    await page.getByRole('button', { name: 'Tyhjennä', exact: true }).click();
    await page.getByRole('button', { name: 'Kirjoja' }).click();
    await expect(page).toHaveURL(/jarjestys=kirjoja/);
    await expect.poll(async () => {
        const counts = (await page.locator('tbody .bsr-n').allInnerTexts()).slice(0, 10).map(t => Number(t.replace(/\D/g, '')));
        return counts.length === 10 && counts.every((c, i) => i === 0 || counts[i - 1] >= c);
    }).toBe(true);
});

test('admin tools: new and edit forms open; delete asks nothing while the series has books', async ({ adminPage: page }) => {
    await open(page, 'Page', `/bookseries/${DISCWORLD}`);
    const dial = page.locator('.fixed-dial');
    await dial.locator('button.p-speeddial-button').click({ timeout: 20000 });
    await dial.getByRole('menuitem', { name: 'Poista' }).dispatchEvent('click');
    await expect(page.getByText('Haluatko varmasti poistaa kirjasarjan?')).toHaveCount(0);
    // a fresh page for the next check: the dial may be mid-animation after the dispatched click
    await page.reload();
    await dial.locator('button.p-speeddial-button').click({ timeout: 20000 });
    await dial.getByRole('menuitem', { name: 'Muokkaa' }).click();
    await expect(page.getByRole('dialog', { name: 'Muokkaa kirjasarjaa' }).locator('input').first()).toHaveValue(/Kiekkomaailma/, { timeout: 20000 });
    await page.keyboard.press('Escape');
    await dial.locator('button.p-speeddial-button').click();
    await dial.getByRole('menuitem', { name: 'Uusi kirjasarja' }).click();
    await expect(page.getByRole('dialog', { name: 'Uusi kirjasarja' })).toBeVisible();
});

test('an unknown series says so; on a phone both pages fit; no accessibility violations', async ({ adminPage: page }) => {
    await open(page, 'Page', `/bookseries/${WARRIORS}`);
    await expect(books(page).first()).toBeVisible({ timeout: 20000 });
    const [site, own] = await page.evaluate(() => [
        getComputedStyle(document.body).backgroundColor,
        getComputedStyle(document.querySelector('[data-bookseries-page="uusi"]')!).backgroundColor,
    ]);
    expect(own).toBe(site);
    await page.waitForLoadState('networkidle');
    await expectAccessible(page, { include: '[data-bookseries-page="uusi"]' });
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await open(page, 'List', '/bookseries');
    await expect(page.getByLabel('Järjestys')).toBeVisible({ timeout: 20000 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.waitForLoadState('networkidle');
    await expectAccessible(page, { include: '[data-bookseries-list="uusi"]' });
    await page.goto('/bookseries/99999999');
    await expect(page.getByText('Kirjasarjaa ei löytynyt')).toBeVisible({ timeout: 20000 });
});

// Issue #99: as on the publisher page (#90), a genre in Genret filters the books; only with two or more genres.
const TARZAN = 410;
test('a genre in Genret filters the books, one at a time; a second click or the chip clears it (#99)', async ({ adminPage: page }) => {
    await open(page, 'Page', `/bookseries/${TARZAN}`);
    const genres = seriesPage(page).getByRole('complementary', { name: 'Sarjan genret ja linkit' });
    const sf = genres.getByRole('button', { name: /^Science Fiction/ });
    await expect(sf).toHaveAttribute('aria-pressed', 'false', { timeout: 20000 });
    const response = page.waitForResponse(r => r.url().includes('/api/bookindex') && r.url().includes('genre=SF'));
    await sf.click();
    const data: { total: number } = await (await response).json();
    await expect(page).toHaveURL(/genre=SF/);
    await expect(sf).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#bsr-count')).toContainText(`${data.total} kirja`);
    await expect(page.locator('#bsr-count')).toContainText('Science Fiction');
    await expect(books(page)).toHaveCount(data.total);
    for (const g of await page.locator('.bn-genres').allInnerTexts()) expect(g).toContain('Science Fiction');
    // another genre replaces it; a second click clears it
    await genres.getByRole('button', { name: /^Fantasia/ }).click();
    await expect(page).toHaveURL(/genre=F(&|$)/);
    await expect(sf).toHaveAttribute('aria-pressed', 'false');
    await genres.getByRole('button', { name: /^Fantasia/ }).click();
    await expect(page).not.toHaveURL(/genre=/);
    // the chip in the count line clears it too
    await sf.click();
    await page.getByRole('button', { name: 'Poista genrerajaus' }).first().click();
    await expect(page).not.toHaveURL(/genre=/);
    await expect(genres.locator('[aria-pressed="true"]')).toHaveCount(0);
});

test('a series with one genre shows it as a plain bar, not a filter (#99)', async ({ adminPage: page }) => {
    await open(page, 'Page', `/bookseries/${DISCWORLD}`);
    const genres = seriesPage(page).getByRole('complementary', { name: 'Sarjan genret ja linkit' });
    await expect(genres.locator('.bsr-gbar')).toHaveCount(1, { timeout: 20000 });
    await expect(genres.getByRole('button', { name: /^Fantasia/ })).toHaveCount(0);
});
