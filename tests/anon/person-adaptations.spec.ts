import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';

// Sovitukset on the person page (issue #112, docs/ui-redesign/implementation/2026-12-21-person-adaptations.md). Data: the
// E2E seed (backend tests/scripts/setup_e2e_db.py): Frank Herbert's Dyyni books 2949, 2950 and 5332 share the 1984 film,
// and 5332 has the 2000 series; Barry Unsworth has books but no adaptations.
const HERBERT = 1960;
const UNSWORTH = 1;

const fact = (page: Page, label: string) => page.locator('.pn-facts dt', { hasText: label }).locator('xpath=following-sibling::dd[1]');
const tab = (page: Page) => page.getByRole('tab', { name: /^Sovitukset/ });
const panel = (page: Page) => page.locator('#pn-panel');

async function open(page: Page, id: number, query = '') {
    await page.goto(`/people/${id}${query}`);
    await expect(page.locator('[data-person-page="uusi"]')).toBeVisible({ timeout: 20000 });
}

test("a writer's adaptations: a Sovitukset tab with the count; a shared film is one series block", async ({ page }) => {
    await open(page, HERBERT);
    await expect(tab(page)).toHaveText('Sovitukset2', { timeout: 20000 });
    // after Sarjat, before the tabs that follow it
    const labels = await page.getByRole('tab').allInnerTexts();
    expect(labels.indexOf(labels.find(l => l.startsWith('Sovitukset'))!)).toBe(labels.findIndex(l => l.startsWith('Sarjat')) + 1);
    await tab(page).click();
    await expect(page).toHaveURL(/[?&]osio=sovitukset/);
    await expect(tab(page)).toHaveAttribute('aria-selected', 'true');

    const series = panel(page).locator('.sv-series');
    await expect(series).toHaveCount(1);
    await expect(series.locator('.sv-wt a')).toHaveText('Dyyni');
    await expect(series.locator('.sv-wt a')).toHaveAttribute('href', '/bookseries/620');
    await expect(series.locator('.sv-line')).toHaveText([/Dyyni \(Dune\)\s*·\s*David Lynch\s*·\s*1984/]);
    await expect(series.locator('.sv-based')).toContainText('Perustuu teoksiin:');
    await expect(series.locator('.sv-based a')).toHaveCount(3);
    const work = panel(page).locator('.sv-work');
    await expect(work).toHaveCount(1);
    await expect(work.locator('.sv-wt a')).toHaveAttribute('href', '/works/5332');
    await expect(work.locator('.sv-line')).toHaveText([/Frank Herbertin Dyyni \(Frank Herbert's Dune\)/]);
    // no author headings: every row is this person's
    await expect(panel(page).locator('.sv-author')).toHaveCount(0);
    await expect(panel(page).locator('.sv-credit')).toBeVisible();
    await expect(panel(page).getByRole('link', { name: 'Kaikki sovitukset →' })).toHaveAttribute('href', '/sovitukset');
    // the section under Tuotanto is gone
    await expect(page.locator('section#sovitukset')).toHaveCount(0);
});

test('the facts line opens the tab', async ({ page }) => {
    await open(page, HERBERT);
    const jump = fact(page, 'Sovitukset').getByRole('link');
    await expect(jump).toHaveText('2 sovitusta ↓', { timeout: 20000 });
    await jump.click();
    await expect(page).toHaveURL(/[?&]osio=sovitukset/);
    await expect(tab(page)).toHaveAttribute('aria-selected', 'true');
    await expect(panel(page).locator('.sv-series')).toBeInViewport();
});

// A tab and a facts line appearing after the page would push the filters down under a click (person-new.spec's
// Kokoelmat click on King's page missed so): the page is drawn once, with them.
test('the page is drawn with its Sovitukset tab and fact, not before them; a link to the tab opens it', async ({ page }) => {
    await page.route(`**/api/people/${HERBERT}/adaptations`, async route => {
        await new Promise(r => setTimeout(r, 1500));
        await route.continue();
    });
    for (const query of ['', '?osio=sovitukset']) {
        await open(page, HERBERT, query);
        expect(await tab(page).count()).toBe(1);
        expect(await page.locator('.pn-facts dt', { hasText: 'Sovitukset' }).count()).toBe(1);
    }
    await expect(tab(page)).toHaveAttribute('aria-selected', 'true');
    await expect(panel(page).locator('.sv-series')).toHaveCount(1);
});

test('a cover in the tab opens the gallery', async ({ page }) => {
    await open(page, HERBERT, '?osio=sovitukset');
    const cover = panel(page).locator('.sv-cover-btn').first();
    await expect(cover).toBeVisible({ timeout: 20000 });
    await cover.click();
    await expect(page.locator('.p-galleria-mask .p-galleria')).toBeVisible();
});

test('a person without adaptations has no Sovitukset tab and no Sovitukset fact', async ({ page }) => {
    const answered = page.waitForResponse(r => r.url().endsWith(`/api/people/${UNSWORTH}/adaptations`));
    await open(page, UNSWORTH);
    expect((await answered).status()).toBe(200);
    await expect(page.locator('.pn-facts dt', { hasText: 'Tuotanto' })).toBeVisible();
    await expect(tab(page)).toHaveCount(0);
    await expect(page.locator('.pn-facts dt', { hasText: 'Sovitukset' })).toHaveCount(0);
});

test('phone: the tab fits; axe light and dark', async ({ page }) => {
    await open(page, HERBERT, '?osio=sovitukset');
    await expect(panel(page).locator('.sv-line').first()).toBeVisible({ timeout: 20000 });
    await expectAccessible(page, { include: '#pn-panel' });
    await page.emulateMedia({ colorScheme: 'dark' });
    await expectAccessible(page, { include: '#pn-panel' });
    await page.setViewportSize({ width: 390, height: 800 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});
