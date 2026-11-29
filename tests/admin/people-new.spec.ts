import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';

// The new people list (docs/ui-redesign/pages/people-list.md, identity style) under trial, from GET /api/peopleindex.
// Everyone else gets the current list (tests/anon|user/people-version.spec.ts).
const newPage = (page: Page) => page.locator('[data-people-page="uusi"]');
const rows = (page: Page) => page.locator('.ppl-table tbody tr');
const count = (page: Page) => page.locator('#ppl-count');
const total = (page: Page) => count(page).locator('b').innerText().then(t => Number(t.replace(/\D/g, '')));

async function openNew(page: Page, query = '') {
    await page.goto('/faq');
    await page.evaluate(() => localStorage.setItem('suomisf.peoplePageVersion', 'uusi'));
    await page.goto(`/people${query}`);
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
    await expect(count(page)).toContainText(/henkilö/, { timeout: 20000 });
}

test('the switch button and Shift+U swap the people list, apart from the person page\'s choice', async ({ adminPage: page }) => {
    await page.goto('/people');
    const toggle = page.getByTestId('page-version');
    await expect(toggle).toHaveText('Uusi henkilöluettelo', { timeout: 20000 });
    await toggle.click();
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
    await page.waitForLoadState('networkidle');
    await page.goto('/people');
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
    await page.keyboard.press('Shift+KeyU');
    await expect(page.getByRole('heading', { name: /Henkilöluettelo/i })).toBeVisible({ timeout: 20000 });
});

test('everyone by name, 50 a page; life years together, flags, counts and roles; an admin sees the nameless record', async ({ adminPage: page }) => {
    const response = page.waitForResponse(r => r.url().includes('/api/peopleindex?') && r.url().includes('unnamed=1') && r.url().includes('sort=name'));
    await openNew(page);
    const data = await (await response).json();
    expect(new URL(page.url()).search).toBe('');
    await expect(page.locator('.ppl-head p')).toHaveText(`${data.total.toLocaleString('fi-FI').replace(/\s/g, ' ')} kirjailijaa, suomentajaa, toimittajaa, kansitaiteilijaa ja kuvittajaa.`);
    await expect(rows(page)).toHaveCount(50);
    expect(await total(page)).toBe(data.total);
    await expect(page.locator('.ppl-table th.ppl-n')).toHaveText(['Teoksia', 'Novelleja']);
    if (data.people.some((p: { name: string }) => !p.name?.trim())) await expect(page.locator('.ppl-nameless').first()).toContainText('nimetön henkilö (id');
    await page.goto('/people?haku=King%2C+Stephen');
    const king = rows(page).filter({ hasText: 'King, Stephen' });
    await expect(king.locator('.ppl-y')).toHaveText(/^1947–/, { timeout: 20000 });
    await expect(king.locator('.ppl-nat img.ppl-flag')).toBeVisible();
    await expect(king.locator('.ppl-roles')).toHaveText('Kirjoittaja');
    await expect(king.getByRole('link')).toHaveAttribute('href', /\/people\/\d+$/);
});

test('sorting by Teoksia shows the most prolific first; every header sorts both ways, in the URL', async ({ adminPage: page }) => {
    await openNew(page);
    await page.getByRole('button', { name: 'Teoksia' }).click();
    await expect(page).toHaveURL(/jarjestys=-teoksia/);
    await expect.poll(async () => {
        const counts = await rows(page).evaluateAll(trs => trs.map(tr => Number((tr.querySelector('.ppl-n')?.textContent ?? '').replace(/\D/g, ''))));
        return counts.length > 1 && counts.every((c, i) => i === 0 || counts[i - 1] >= c) && counts[0] > 50;
    }).toBe(true);
    for (const [name, url] of [['Elinvuodet', /jarjestys=syntynyt/], ['Kansallisuus', /jarjestys=kansallisuus/], ['Novelleja', /jarjestys=-novelleja/], ['Nimi', /jarjestys=nimi|\/people$/]] as const) {
        await page.getByRole('button', { name, exact: true }).click();
        await expect(page).toHaveURL(url);
    }
    await page.getByRole('button', { name: 'Nimi', exact: true }).click();
    await expect(page).toHaveURL(/jarjestys=-nimi/);
    await page.reload();
    await expect(page.locator('th.ppl-name')).toHaveAttribute('aria-sort', 'descending', { timeout: 20000 });
});

test('with Kääntäjät the table shows and sorts by Käännöksiä; the role chip is in the URL and survives reload and back', async ({ adminPage: page }) => {
    await openNew(page);
    const all = await total(page);
    await page.getByRole('group', { name: 'Rooli' }).getByRole('button', { name: 'Kääntäjät' }).click();
    await expect(page).toHaveURL(/rooli=kaantajat/);
    await expect(page.locator('.ppl-table th.ppl-n')).toHaveText(['Käännöksiä']);
    await expect.poll(() => total(page)).toBeLessThan(all);
    await page.getByRole('button', { name: 'Käännöksiä' }).click();
    await expect(page).toHaveURL(/jarjestys=-kaannoksia/);
    await expect(count(page)).toContainText('kääntäjät');
    for (const r of await page.locator('.ppl-roles').filter({ hasNotText: /^Roolit$/ }).allInnerTexts()) expect(r.toLowerCase()).toContain('kääntäjä');
    await page.reload();
    await expect(page.locator('.ppl-table th.ppl-n')).toHaveText(['Käännöksiä'], { timeout: 20000 });
    await page.getByRole('group', { name: 'Rooli' }).getByRole('button', { name: 'Kansitaiteilijat' }).click();
    await expect(page.locator('.ppl-table th.ppl-n')).toHaveText(['Kansia']);
    await page.goBack();
    await expect(page.locator('.ppl-table th.ppl-n')).toHaveText(['Käännöksiä'], { timeout: 20000 });
});

test('name search from the start of a word, letters, nationality and birth years; paging and rows', async ({ adminPage: page }) => {
    await openNew(page);
    await page.getByRole('searchbox', { name: 'Nimi' }).fill('king');
    await page.getByRole('searchbox', { name: 'Nimi' }).press('Enter');
    await expect(page).toHaveURL(/haku=king/);
    await expect(rows(page).filter({ hasText: 'King, Stephen' })).toHaveCount(1);
    await expect(rows(page).filter({ hasText: /Buckingham|Hawking/ })).toHaveCount(0);
    await page.getByRole('button', { name: 'Tyhjennä rajaukset' }).first().click();
    await page.getByRole('group', { name: 'Nimen alkukirjain' }).getByRole('button', { name: 'Ä', exact: true }).click();
    await expect(page).toHaveURL(/kirjain=%C3%84|kirjain=Ä/);
    await expect.poll(async () => (await page.locator('.ppl-name a').allInnerTexts()).every(n => n[0].toUpperCase() === 'Ä')).toBe(true);
    await page.getByRole('group', { name: 'Nimen alkukirjain' }).getByRole('button', { name: 'Kaikki' }).click();
    await page.getByRole('combobox', { name: /^Kansallisuus/ }).selectOption({ label: 'Yhdysvallat' });
    await expect(page).toHaveURL(/kansallisuus=\d+/);
    await page.getByLabel('Syntynyt, vuodesta').fill('1940');
    await page.getByLabel('Syntynyt, vuoteen').fill('1949');
    await page.getByRole('button', { name: 'Hae' }).click();
    await expect(page).toHaveURL(/syntynyt=1940-1949/);
    await expect.poll(async () => (await page.locator('tbody .ppl-y').allInnerTexts()).every(y => Number(y.slice(0, 4)) >= 1940 && Number(y.slice(0, 4)) <= 1949)).toBe(true);
    await page.getByRole('button', { name: 'Tyhjennä rajaukset' }).first().click();
    await expect(page).toHaveURL(/\/people$/);
    await page.getByRole('button', { name: 'Seuraava ›' }).click();
    await expect(page).toHaveURL(/sivu=2/);
    await expect(page.locator('.ppl-paging')).toContainText('Näytetään 51–100');
    await page.getByLabel('Rivejä').selectOption('100');
    await expect(page).toHaveURL(/riveja=100/);
    await expect(page).not.toHaveURL(/sivu=/);
    await expect(rows(page)).toHaveCount(100);
});

test('a failed request says so, with retry and a way back to name order', async ({ adminPage: page }) => {
    let fail = true;
    await page.route('**/api/peopleindex?*', route => (fail && route.request().url().includes('sort=covers')
        ? route.fulfill({ status: 500, body: '{}' }) : route.fallback()));
    await page.goto('/faq');
    await page.evaluate(() => localStorage.setItem('suomisf.peoplePageVersion', 'uusi'));
    await page.goto('/people?jarjestys=-kansia');
    await expect(page.getByRole('alert')).toContainText('Henkilöitä ei saatu haettua.', { timeout: 20000 });
    fail = false;
    await page.getByRole('button', { name: 'Yritä uudelleen' }).click();
    await expect(rows(page).first()).toBeVisible({ timeout: 20000 });
    fail = true;
    await page.goto('/people?jarjestys=-kansia&sivu=2');
    await expect(page.getByRole('alert')).toBeVisible({ timeout: 20000 });
    await page.getByRole('button', { name: 'palaa nimijärjestykseen' }).click();
    await expect(page).toHaveURL(/\/people$/);
    await expect(rows(page).first()).toBeVisible({ timeout: 20000 });
});

test('on a phone each person is a card with the counts that aren\'t zero; no sideways scroll; no accessibility violations', async ({ adminPage: page }) => {
    await openNew(page, '?haku=King%2C+Stephen');
    const [site, own] = await page.evaluate(() => [
        getComputedStyle(document.body).backgroundColor,
        getComputedStyle(document.querySelector('[data-people-page="uusi"]')!).backgroundColor,
    ]);
    expect(own).toBe(site);
    await page.waitForLoadState('networkidle');
    await expectAccessible(page, { include: '[data-people-page="uusi"]' });
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.getByLabel('Järjestys')).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    const king = rows(page).filter({ hasText: 'King, Stephen' });
    await expect(king.locator('.ppl-cardcounts')).toHaveText(/^\d+ teosta, \d+ novellia$/);
    await page.getByLabel('Järjestys').selectOption({ label: 'Eniten: teoksia' });
    await expect(page).toHaveURL(/jarjestys=-teoksia/);
});
