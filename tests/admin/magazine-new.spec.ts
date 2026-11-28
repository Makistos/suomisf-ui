import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';

// The new magazine page (docs/ui-redesign/pages/magazines.md, identity style) under trial. Tähtivaeltaja = 47.
const newPage = (page: Page) => page.locator('[data-magazine-page="uusi"]');
const years = (page: Page) => page.locator('.mg-year');

async function openNew(page: Page, id = 47, query = '') {
    const response = page.waitForResponse(r => new URL(r.url()).pathname.endsWith(`/api/magazines/${id}`)).then(r => r.json());
    await page.goto('/faq');
    await page.evaluate(() => localStorage.setItem('suomisf.magazinePageVersion', 'uusi'));
    await page.goto(`/magazines/${id}${query}`);
    await expect(newPage(page).locator('h1')).toBeVisible({ timeout: 20000 });
    return response;
}

test('the switch button and Shift+U swap the magazine page', async ({ adminPage: page }) => {
    await page.goto('/magazines/47');
    const toggle = page.getByTestId('page-version');
    await expect(toggle).toHaveText('Uusi lehden sivu', { timeout: 20000 });
    await toggle.click();
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
    await page.keyboard.press('Shift+KeyU');
    await expect(page.locator('main.magazine-page h1')).toBeVisible({ timeout: 20000 });
});

test('Tähtivaeltaja: type, linked publisher, issues and years, its current editor, the homepage with its address', async ({ adminPage: page }) => {
    const data = await openNew(page);
    await expect(newPage(page).locator('h1')).toHaveText('Tähtivaeltaja');
    await expect(page.locator('.mg-kind')).toHaveText(data.type.name);
    await expect(page.getByRole('link', { name: data.publisher.name })).toHaveAttribute('href', `/publishers/${data.publisher.id}`);
    const ys = data.issues.map((i: { year: number }) => i.year);
    await expect(page.locator('.mg-facts').first()).toContainText(`${data.issues.length} numeroa ${Math.min(...ys)}–${Math.max(...ys)}.`);
    const editor = page.locator('.mg-facts', { hasText: 'Päätoimittaja' });
    await expect(editor).toContainText(`numero ${data.current_issue.cover_number}`);
    await expect(editor.getByRole('link', { name: data.current_editors[0].alt_name })).toHaveAttribute('href', `/people/${data.current_editors[0].id}`);
    await expect(editor.getByRole('link', { name: /^numero / })).toHaveAttribute('href', `/issues/${data.current_issue.id}`);
    const home = page.getByRole('complementary').getByRole('link', { name: 'Kotisivu' });
    await expect(home).toHaveAttribute('href', data.link);
    await expect(page.getByRole('complementary')).toContainText(new URL(data.link).host.replace(/^www\./, ''));
    // the stories and articles of the magazine in the new short story index
    await expect(page.getByRole('complementary').getByRole('link', { name: 'Kaikki lehden novellit ja artikkelit' })).toHaveAttribute('href', '/shortstoryindex?lehti=47');
});

test('opens in Lista: a row a year, oldest first, issue numbers without the year, each a link with its full name', async ({ adminPage: page }) => {
    const data = await openNew(page);
    await expect(page.getByRole('button', { name: 'Lista' })).toHaveAttribute('aria-pressed', 'true');
    const first = years(page).first();
    await expect(first.locator('b')).toHaveText('1984');
    const issues1984 = data.issues.filter((i: { year: number }) => i.year === 1984);
    await expect(first.locator('.mg-nums a')).toHaveCount(issues1984.length);
    await expect(first.locator('.mg-nums a').first()).toHaveText('2');
    await expect(first.locator('.mg-nums a').first()).toHaveAttribute('title', /^Tähtivaeltaja 2 \/ 1984/);
    await expect(years(page).filter({ hasText: '1985' }).locator('.mg-nums a', { hasText: /^3B$/ })).toBeVisible();
    const total = await page.locator('.mg-nums a').count();
    expect(total).toBe(data.issues.length);
});

test('Kannet shows the covers by year with the number under each, in the URL', async ({ adminPage: page }) => {
    await openNew(page);
    await page.getByRole('button', { name: 'Kannet' }).click();
    await expect(page).toHaveURL(/nakyma=kannet/);
    await expect(page.locator('.mg-covers h3').first()).toHaveText('1984');
    const cover = page.locator('.mg-covers a').first();
    await expect(cover).toHaveAttribute('href', /\/issues\/\d+$/);
    await expect(cover.locator('span')).toHaveText('2');
    await page.reload();
    await expect(page.getByRole('button', { name: 'Kannet' })).toHaveAttribute('aria-pressed', 'true', { timeout: 20000 });
    await page.getByRole('button', { name: 'Lista' }).click();
    await expect(page).not.toHaveURL(/nakyma/);
});

test('a magazine without issues says so; admin tools open the forms', async ({ adminPage: page }) => {
    const data = await openNew(page, 12);
    expect(data.issues).toHaveLength(0);
    await expect(page.locator('.mg-facts').first()).toContainText('Numeroita ei ole vielä luetteloitu.');
    await expect(page.locator('.mg-year')).toHaveCount(0);
    const dial = page.locator('.fixed-dial');
    await dial.locator('button.p-speeddial-button').click();
    await dial.getByRole('menuitem', { name: 'Muokkaa' }).click();
    await expect(page.getByRole('dialog', { name: 'Muokkaa' })).toBeVisible();
    await page.keyboard.press('Escape');
    await dial.locator('button.p-speeddial-button').click();
    await dial.getByRole('menuitem', { name: 'Uusi numero' }).click();
    await expect(page.getByRole('dialog', { name: 'Uusi numero' })).toBeVisible();
});

test('an unknown magazine says so; on a phone it fits; no accessibility violations', async ({ adminPage: page }) => {
    await openNew(page);
    await expect(years(page).first()).toBeVisible();
    const [site, own] = await page.evaluate(() => [
        getComputedStyle(document.body).backgroundColor,
        getComputedStyle(document.querySelector('[data-magazine-page="uusi"]')!).backgroundColor,
    ]);
    expect(own).toBe(site);
    await page.waitForLoadState('networkidle');
    await expectAccessible(page, { include: '[data-magazine-page="uusi"]' });
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await page.goto('/magazines/99999999');
    await expect(page.getByText('Lehteä ei löytynyt')).toBeVisible({ timeout: 20000 });
});
