import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';

// The new short story index (docs/ui-redesign/pages/short-index.md, identity style, the book index's pattern) under trial, from
// GET /api/shortindex. Everyone else gets the current search (tests/anon|user/shortindex-version.spec.ts).
const newPage = (page: Page) => page.locator('[data-shortindex-page="uusi"]');
const rows = (page: Page) => page.locator('.sr-row');
const count = (page: Page) => page.locator('#bn-count');
const total = (page: Page) => count(page).locator('b').innerText().then(t => Number(t.replace(/\D/g, '')));

async function openNew(page: Page, query = '') {
    await page.goto('/faq');
    await page.evaluate(() => localStorage.setItem('suomisf.shortindexPageVersion', 'uusi'));
    await page.goto(`/shortstoryindex${query}`);
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
    await expect(count(page)).toContainText(/novelli/, { timeout: 20000 });
}

test('the list shows every story before any search, 50 a page by title', async ({ adminPage: page }) => {
    await openNew(page);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Novellit ja artikkelit');
    await expect(page).toHaveTitle('Novellit ja artikkelit');
    expect(new URL(page.url()).search).toBe('');
    expect(await total(page)).toBeGreaterThan(10000);
    await expect(rows(page)).toHaveCount(50);
    await expect(page.locator('.bn-head p')).toHaveText(/^Kaikki bibliografian [\d\s]+ novellia ja artikkelia\./);
    await expect(count(page).locator('b')).toHaveText(/^[\d\s]+ novellia ja artikkelia$/);
    await expect(rows(page).first().locator('a.sr-t')).toHaveAttribute('href', /\/shorts\/\d+$/);
});

test('a person search matches every role; the role narrows it to her own texts; the person is bold, others say why', async ({ adminPage: page }) => {
    await openNew(page);
    await page.getByLabel('Henkilö', { exact: true }).fill('Sinisalo');
    await page.getByLabel('Henkilö', { exact: true }).press('Enter');
    await expect(page).toHaveURL(/henkilo=Sinisalo/);
    await expect(count(page)).toContainText('henkilö "Sinisalo"');
    const any = await total(page);
    await expect(rows(page).locator('.sr-a b').first()).toContainText('Sinisalo');
    await expect(page.locator('.sr-row .bn-ed-l').first()).toContainText(/^Sinisalo: (suomentaja|esiintyy|muu rooli)$/);
    await page.getByRole('combobox', { name: 'Henkilön rooli' }).selectOption({ label: 'Kirjoittaja' });
    await expect(page).toHaveURL(/rooli=kirjoittaja/);
    await expect.poll(() => total(page)).toBeLessThan(any);
    await expect(page.locator('.sr-row .bn-ed-l')).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole('combobox', { name: 'Henkilön rooli' })).toHaveValue('kirjoittaja', { timeout: 20000 });
});

test('type chips, years, magazine and "Vain palkitut" filter at once and live in the URL', async ({ adminPage: page }) => {
    await openNew(page);
    const all = await total(page);
    await page.getByRole('group', { name: 'Tyyppi' }).getByRole('button', { name: 'Runo' }).click();
    await expect(page).toHaveURL(/tyyppi=runo/);
    await expect.poll(() => total(page)).toBeLessThan(all);
    for (const t of await page.locator('.sr-right > span:not(.sr-gdot)').allInnerTexts()) expect(t).toBe('Runo');
    // one type: the count names it, and the summary doesn't repeat it; several: texts
    await expect(count(page)).toHaveText(/^[\d\s]+ runoa$/);
    await page.getByRole('group', { name: 'Tyyppi' }).getByRole('button', { name: 'Raapale' }).click();
    await expect(count(page)).toHaveText(/^[\d\s]+ tekstiä runo, raapale$/);
    await page.getByRole('group', { name: 'Tyyppi' }).getByRole('button', { name: 'Raapale' }).click();
    await page.getByRole('group', { name: 'Tyyppi' }).getByRole('button', { name: 'Runo' }).click();
    await page.getByRole('combobox', { name: 'Lehti' }).selectOption({ label: 'Tähtivaeltaja' });
    await expect(page).toHaveURL(/lehti=47/);
    await page.getByLabel('Vuodet, vuodesta').fill('1990');
    await page.getByLabel('Vuodet, vuoteen').fill('1999');
    await page.getByRole('button', { name: 'Hae' }).click();
    await expect(page).toHaveURL(/vuodet=1990-1999/);
    await page.getByLabel('Vain palkitut').click();
    await expect(page).toHaveURL(/palkitut=1/);
    await expect(rows(page).first().locator('.sr-award')).toBeVisible();
    await page.getByRole('button', { name: 'Tyhjennä' }).first().click();
    await expect(page).toHaveURL(/\/shortstoryindex$/);
});

test('"Kansallisuus" keeps the stories whose writer is from that country, and lives in the URL', async ({ adminPage: page }) => {
    await openNew(page);
    const all = await total(page);
    await page.getByRole('combobox', { name: 'Kansallisuus' }).selectOption({ label: 'Suomi' });
    await expect(page).toHaveURL(/kansallisuus=\d+/);
    await expect.poll(() => total(page)).toBeLessThan(all);
    await expect(count(page)).toContainText('Suomi');
    const finnish = await total(page);
    expect(finnish).toBeGreaterThan(0);
    // a Finnish writer's stories stay; a foreign one's own go (Finnish articles about him would stay)
    await page.getByRole('combobox', { name: 'Henkilön rooli' }).selectOption({ label: 'Kirjoittaja' });
    await page.getByLabel('Henkilö', { exact: true }).fill('Sinisalo');
    await page.getByRole('button', { name: 'Hae' }).click();
    await expect.poll(() => total(page)).toBeGreaterThan(0);
    await page.getByLabel('Henkilö', { exact: true }).fill('Asimov');
    await page.getByRole('button', { name: 'Hae' }).click();
    await expect(page.locator('.sr-row')).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole('combobox', { name: 'Kansallisuus' })).toHaveValue(/\d+/);
});

test('sorting, grouping by writer, paging and rows', async ({ adminPage: page }) => {
    await openNew(page, '?henkilo=Sinisalo&rooli=kirjoittaja');
    await page.getByLabel('Järjestys').selectOption({ label: 'Uusimmat ensin' });
    await expect(page).toHaveURL(/jarjestys=uusin/);
    await page.getByLabel('Ryhmittele kirjoittajittain').click();
    await expect(page).toHaveURL(/ryhmittely=1/);
    await expect(page).toHaveURL(/jarjestys=kirjoittaja/);
    await expect(page.locator('.bn-group').first()).toBeVisible();
    await page.goto('/shortstoryindex?lehti=47');
    await expect(rows(page)).toHaveCount(50, { timeout: 20000 });
    await page.getByRole('button', { name: 'Seuraava ›' }).click();
    await expect(page).toHaveURL(/sivu=2/);
    await page.getByLabel('Rivejä').selectOption('25');
    await expect(page).toHaveURL(/riveja=25/);
    await expect(rows(page)).toHaveCount(25);
    // places of publication stop after three
    const many = page.locator('.sr-p', { hasText: /ja \d+ muuta\./ });
    if (await many.count()) await expect(many.first().locator('a[href^="/works/"], a[href^="/issues/"]')).toHaveCount(3);
});

test('a failed request shows an error with retry; a search with no results offers to clear', async ({ adminPage: page }) => {
    await openNew(page, '?nimi=zzqqxx');
    await expect(page.locator('.bn-empty')).toContainText('Haulla ei löytynyt novelleja.');
    let fail = true;
    await page.route('**/api/shortindex?*', route => (fail && route.request().url().includes('person=') ? route.fulfill({ status: 500, body: '{}' }) : route.fallback()));
    await page.goto('/shortstoryindex?henkilo=asimov');
    await expect(page.getByRole('alert')).toContainText('Novelleja ei saatu haettua.', { timeout: 20000 });
    fail = false;
    await page.getByRole('button', { name: 'Yritä uudelleen' }).click();
    await expect(rows(page).first()).toBeVisible({ timeout: 20000 });
});

test('on a phone the first two fields show and "Lisää rajauksia" opens the rest; no accessibility violations', async ({ adminPage: page }) => {
    await openNew(page, '?henkilo=Sinisalo');
    const [site, own] = await page.evaluate(() => [
        getComputedStyle(document.body).backgroundColor,
        getComputedStyle(document.querySelector('[data-shortindex-page="uusi"]')!).backgroundColor,
    ]);
    expect(own).toBe(site);
    await page.waitForLoadState('networkidle');
    await expectAccessible(page, { include: '[data-shortindex-page="uusi"]' });
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.getByLabel('Henkilö', { exact: true })).toBeVisible();
    await expect(page.getByRole('group', { name: 'Tyyppi' })).toBeHidden();
    await page.getByRole('button', { name: 'Lisää rajauksia' }).click();
    await expect(page.getByRole('group', { name: 'Tyyppi' })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});
