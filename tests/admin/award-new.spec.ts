import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';

// The new award page (docs/ui-redesign/pages/awards.md, identity style) under trial. Hugo = 2, Grand Master = 1, Tähtivaeltaja = 8.
const newPage = (page: Page) => page.locator('[data-award-page="uusi"]');

async function openNew(page: Page, id = 2, query = '') {
    const response = page.waitForResponse(r => new URL(r.url()).pathname.endsWith(`/api/awards/${id}`)).then(r => r.json());
    await page.goto('/faq');
    await page.evaluate(() => localStorage.setItem('suomisf.awardPageVersion', 'uusi'));
    await page.goto(`/awards/${id}${query}`);
    await expect(newPage(page).locator('h1')).toBeVisible({ timeout: 20000 });
    return response;
}

test('the switch button and Shift+U swap the award page', async ({ adminPage: page }) => {
    await page.goto('/awards/2');
    const toggle = page.getByTestId('page-version');
    await expect(toggle).toHaveText('Uusi palkintosivu', { timeout: 20000 });
    await toggle.click();
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
    await page.keyboard.press('Shift+KeyU');
    await expect(page.locator('main.award-page h1')).toBeVisible({ timeout: 20000 });
});

test('Hugo: type, facts from its winners, clamped description, the caveat, links and the import source', async ({ adminPage: page }) => {
    const data = await openNew(page);
    const years = data.winners.map((w: { year: number }) => w.year);
    const cats = new Set(data.winners.map((w: { category: { id: number } | null }) => w.category?.id ?? 0)).size;
    await expect(page.locator('.aw-kind')).toHaveText('Ulkomainen palkinto');
    await expect(page.locator('.aw-facts')).toHaveText(`${data.winners.length} voittajaa tietokannassa vuosilta ${Math.min(...years)}–${Math.max(...years)}, ${cats} luokkaa.`);
    await expect(page.locator('.aw-note')).toContainText('luetellaan vain teokset ja henkilöt');
    const more = page.getByRole('button', { name: 'Näytä koko kuvaus' });
    await expect(more).toHaveAttribute('aria-expanded', 'false');
    await more.click();
    await expect(page.getByRole('button', { name: 'Näytä vähemmän' })).toBeVisible();
    const side = page.getByRole('complementary');
    for (const l of data.links) await expect(side.getByRole('link', { name: l.description || l.link })).toHaveAttribute('href', l.link);
    if (data.import_source) await expect(side.getByRole('link', { name: data.import_source.label })).toHaveAttribute('href', data.import_source.url);
});

test('category bar with counts; one category at a time in the URL; winners oldest first, newest first on request', async ({ adminPage: page }) => {
    const data = await openNew(page);
    const bar = page.getByRole('group', { name: 'Luokka' });
    await expect(bar.getByRole('button', { name: /^Kaikki/ })).toHaveAttribute('aria-pressed', 'true');
    const novels = data.winners.filter((w: { category: { name: string } }) => w.category?.name === 'Paras romaani');
    await bar.getByRole('button', { name: /^Paras romaani/ }).click();
    await expect(page).toHaveURL(/luokka=paras-romaani/);
    await expect(page.locator('.aw-group')).toHaveCount(1);
    const tbody = page.locator('.aw-wtable tbody tr');
    await expect(tbody).toHaveCount(novels.length);
    const first = Math.min(...novels.map((w: { year: number }) => w.year));
    await expect(tbody.first().locator('.aw-wy')).toHaveText(String(first));
    await page.getByRole('button', { name: 'Vuosi' }).click();
    await expect(page).toHaveURL(/jarjestys=uusin/);
    await expect(tbody.first().locator('.aw-wy')).toHaveText(String(Math.max(...novels.map((w: { year: number }) => w.year))));
    await page.reload();
    await expect(page.locator('.aw-group')).toHaveCount(1, { timeout: 20000 });
    await bar.getByRole('button', { name: /^Kaikki/ }).click();
    await expect(page).not.toHaveURL(/luokka=/);
    await expect.poll(() => page.locator('.aw-group').count()).toBeGreaterThan(1);
});

test('winners in natural name order, suffix kept; titles and writers linked; original titles', async ({ adminPage: page }) => {
    await openNew(page, 2, '?luokka=paras-romaani');
    const miller = page.locator('.aw-wtable tbody tr', { hasText: 'Miller' });
    await expect(miller.locator('small')).toHaveText('Walter M. Miller, Jr.');
    const bester = page.locator('.aw-wtable tbody tr').first();
    await expect(bester.locator('a.aw-wt')).toHaveAttribute('href', /\/works\/\d+$/);
    await expect(bester.locator('small')).toHaveText('Alfred Bester');
    await expect(bester.locator('td.aw-wo')).toHaveText('The Demolished Man');
    await page.goto('/awards/2?luokka=paras-novelli');
    const story = page.locator('.aw-wtable tbody tr').first();
    await expect(story.locator('a.aw-wt')).toHaveAttribute('href', /\/shorts\/\d+$/, { timeout: 20000 });
    await expect(story.locator('small a').first()).toHaveAttribute('href', /\/people\/\d+$/);
});

test('a personal award lists people, without an empty original-title column', async ({ adminPage: page }) => {
    await openNew(page, 1);
    await expect(page.locator('.aw-wtable tbody tr').first().locator('a.aw-wt')).toHaveAttribute('href', /\/people\/\d+$/);
    await expect(page.locator('th.aw-wo')).toHaveCount(0);
    // a description that fits is not clamped
    await expect(page.locator('#aw-desc')).not.toHaveClass(/aw-clamped/);
    await expect(page.getByRole('button', { name: 'Näytä koko kuvaus' })).toHaveCount(0);
});

test('a domestic award has no caveat; admin tools open the edit form and the import', async ({ adminPage: page }) => {
    const data = await openNew(page, 8);
    await expect(page.locator('.aw-kind')).toHaveText('Kotimainen palkinto');
    await expect(page.locator('.aw-note')).toHaveCount(0);
    const dial = page.locator('.fixed-dial');
    await dial.locator('button.p-speeddial-button').click();
    await dial.getByRole('menuitem', { name: 'Muokkaa' }).click();
    await expect(page.getByRole('dialog', { name: 'Muokkaa palkintoa' })).toBeVisible();
    await page.keyboard.press('Escape');
    if (data.has_import_source) {
        await dial.locator('button.p-speeddial-button').click();
        await expect(dial.getByRole('menuitem', { name: 'Tuo voittajat' })).toBeVisible();
    }
});

test('an unknown award says so; on a phone it fits; no accessibility violations', async ({ adminPage: page }) => {
    await openNew(page);
    const [site, own] = await page.evaluate(() => [
        getComputedStyle(document.body).backgroundColor,
        getComputedStyle(document.querySelector('[data-award-page="uusi"]')!).backgroundColor,
    ]);
    expect(own).toBe(site);
    await page.waitForLoadState('networkidle');
    await expectAccessible(page, { include: '[data-award-page="uusi"]' });
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await page.goto('/awards/99999999');
    await expect(page.getByText('Palkintoa ei löytynyt')).toBeVisible({ timeout: 20000 });
});
