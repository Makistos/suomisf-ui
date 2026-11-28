import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';

// The search results page in the identity style, under trial (docs/ui-redesign/pages/search.md).
const newPage = (page: Page) => page.locator('[data-search-page="uusi"]');

async function openNew(page: Page, query: string) {
    await page.goto('/faq');
    await page.evaluate(() => localStorage.setItem('suomisf.searchPageVersion', 'uusi'));
    await page.goto(`/search?${query}`);
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
}

test('the switch button and Shift+U swap the results page', async ({ adminPage: page }) => {
    await page.goto('/search?q=asimov&titles=1');
    const toggle = page.getByTestId('page-version');
    await expect(toggle).toHaveText('Uusi hakusivu', { timeout: 20000 });
    await toggle.click();
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
    await page.keyboard.press('Shift+KeyU');
    await expect(page.getByRole('heading', { name: 'Haku: asimov', level: 1 })).toBeVisible({ timeout: 20000 });
});

test('"asimov": the count, Parhaat osumat with the person, tabs with counts, five per group and "Näytä kaikki"', async ({ adminPage: page }) => {
    await openNew(page, 'q=asimov&titles=1');
    await expect(page.getByRole('status').filter({ hasText: 'tulosta' })).toHaveText('21 tulosta', { timeout: 20000 });
    const best = page.getByRole('region', { name: 'Parhaat osumat' }).getByRole('listitem');
    await expect(best).toHaveCount(4);
    await expect(best.filter({ hasText: 'Henkilöt' }).getByRole('link')).toHaveText('Asimov, Isaac');
    const tabs = page.getByRole('tablist', { name: 'Tulosryhmät' }).getByRole('tab');
    expect(await tabs.allInnerTexts()).toEqual(['Kaikki 21', 'Teokset 12', 'Novellit ja artikkelit 6', 'Henkilöt 2', 'Lehdet 1']);
    const works = page.getByRole('region', { name: /^Teokset/ });
    await expect(works.locator('.sx-row')).toHaveCount(5);
    // an anthology names its editors; the shared blurb is shown once
    await expect(works.locator('.sx-by').first()).toHaveText(/\(toim\.\)$/);
    const blurbs = await works.locator('.sx-desc').allInnerTexts();
    expect(new Set(blurbs).size).toBe(blurbs.length);
    await expect(works.locator('mark').first()).toHaveText(/asimov/i);
    await works.getByRole('button', { name: 'Näytä kaikki 12 (teokset)' }).click();
    await expect(page).toHaveURL(/tyyppi=teokset/);
    await expect(page.locator('#sx-panel .sx-row')).toHaveCount(12);
});

test('a type tab sorts by relevance, title or year; the tab and order survive reload and back', async ({ adminPage: page }) => {
    await openNew(page, 'q=aikakone&tyyppi=teokset');
    const years = async () => (await page.locator('#sx-panel .sx-facts').allInnerTexts()).map(t => Number(t.match(/\d{4}/)?.[0] ?? 99999));
    await expect(page.locator('#sx-panel .sx-row').first()).toBeVisible({ timeout: 20000 });
    await page.getByLabel('Järjestys').selectOption('vuosi');
    await expect(page).toHaveURL(/jarjestys=vuosi/);
    // the rows re-sort after the URL changes: retry until they have
    await expect.poll(async () => { const ys = await years(); return ys.length > 1 && ys.every((y, i) => i === 0 || ys[i - 1] <= y); }).toBe(true);
    await page.reload();
    await expect(page.getByLabel('Järjestys')).toHaveValue('vuosi', { timeout: 20000 });
    await page.getByRole('tab', { name: /^Henkilöt/ }).click();
    await expect(page).toHaveURL(/tyyppi=henkilot/);
    await page.goBack();
    await expect(page.getByRole('tab', { name: /^Teokset/ })).toHaveAttribute('aria-selected', 'true');
    await page.getByLabel('Järjestys').selectOption('nimi');
    await expect.poll(async () => {
        const titles = await page.locator('#sx-panel .sx-t').allInnerTexts();
        return titles.length > 1 && titles.every((t, i) => i === 0 || titles[i - 1].localeCompare(t, 'fi') <= 0);
    }).toBe(true);
});

test('the page search box, "Vain nimet" and the empty result with directions', async ({ adminPage: page }) => {
    await openNew(page, 'q=asimov&titles=1');
    const box = page.getByRole('search', { name: 'Hae tietokannasta' }).getByRole('searchbox', { name: 'Hakusana' });
    await box.fill('qwxzzy');
    await box.press('Enter');
    await expect(page).toHaveURL(/q=qwxzzy&titles=1$/);
    await expect(page.getByText('Ei tuloksia haulle ”qwxzzy”.')).toBeVisible({ timeout: 20000 });
    await expect(page.getByRole('link', { name: 'novellit' })).toHaveAttribute('href', '/shortstoryindex');
    await page.getByRole('button', { name: 'Hae myös kuvauksista ja muista teksteistä' }).click();
    await expect(page).toHaveURL(/q=qwxzzy$/);
    await expect(page.getByLabel('Vain nimet', { exact: true }).last()).not.toBeChecked();
    expect(await page.evaluate(() => localStorage.getItem('searchTitlesOnly'))).toBe('0');
});

test('on a phone the page fits; no accessibility violations', async ({ adminPage: page }) => {
    await openNew(page, 'q=aikakone');
    await expect(page.locator('.sx-row').first()).toBeVisible({ timeout: 20000 });
    await page.waitForLoadState('networkidle');
    await expectAccessible(page, { include: '[data-search-page="uusi"]' });
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});
