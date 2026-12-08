import { test, expect } from '../fixtures/guard';
import { Page } from '@playwright/test';
import { test as oldTest } from '../fixtures/old-pages';

// The suggestions' hit rows; the last row, "Näytä kaikki N tulosta", opens the results page.
const hitRows = (page: Page) => page.locator('.p-autocomplete-item').filter({ has: page.locator('.sbx-item') });

test('main search finds a work by title and opens it', async ({ page }) => {
    await page.goto('/');
    await page.getByPlaceholder('Etsi').fill('Vihreä matka');
    const items = hitRows(page);
    // "Vain nimet" is on by default: only the title matches.
    await expect(items).toHaveCount(1, { timeout: 20000 });
    await items.filter({ hasText: 'Vihreä matka' }).click();
    await expect(page).toHaveURL(/\/works\/10$/);
    await expect(page.getByRole('heading', { name: 'Vihreä matka' }).first()).toBeVisible({ timeout: 20000 });
});

test('turning off "Vain nimet" searches all text and is remembered', async ({ page }) => {
    await page.goto('/');
    const search = page.getByPlaceholder('Etsi');
    await search.fill('Vihreä matka');
    const items = hitRows(page);
    await expect(items).toHaveCount(1, { timeout: 20000 });

    // the menu's search (the new front page has its own, sharing the choice)
    await page.getByLabel('Päävalikko').getByText('Vain nimet').click();
    expect(await page.evaluate(() => localStorage.getItem('searchTitlesOnly'))).toBe('0');
    // The same query again, now matching descriptions and other text too.
    await search.fill('');
    await search.fill('Vihreä matka');
    await expect(async () => expect(await items.count()).toBeGreaterThan(1)).toPass({ timeout: 20000 });

    await page.reload();
    await expect(page.locator('#searchTitlesOnly')).not.toBeChecked();
});

test('main search finds a person and opens their page', async ({ page }) => {
    await page.goto('/');
    await page.getByPlaceholder('Etsi').fill('Sinisalo');
    // Her works also mention her, on their author line; pick the person.
    const person = page.locator('.p-autocomplete-item').filter({
        has: page.locator('.sbx-title', { hasText: /^Sinisalo, Johanna$/ }),
    });
    await expect(person).toBeVisible({ timeout: 20000 });
    await person.click();
    await expect(page).toHaveURL(/\/people\/368$/);
});

// the old page (admins' Shift+U)
oldTest('Enter opens a results page with every hit, grouped by type', async ({ page }) => {
    await page.goto('/');
    const search = page.getByPlaceholder('Etsi');
    // Enter right after typing, before the suggestions have even been fetched.
    await search.fill('maailma');
    await search.press('Enter');
    await expect(page).toHaveURL(/\/search\?q=maailma&titles=1$/);
    await expect(page.getByRole('heading', { name: 'Haku: maailma', level: 1 })).toBeVisible();

    // More than the menu's 50 suggestions, in groups with jump links.
    const works = page.getByRole('region', { name: /^Teokset/ });
    await expect(works.getByRole('listitem').first()).toBeVisible({ timeout: 20000 });
    const total = Number((await page.getByText(/^\d[\d\s ]* tulosta/).innerText()).replace(/\D/g, ''));
    expect(total).toBeGreaterThan(50);
    expect(await page.getByRole('listitem').count()).toBe(total);
    await expect(page.getByRole('navigation', { name: 'Tulosryhmät' }).getByRole('link', { name: /^Teokset \(\d+\)$/ })).toBeVisible();

    // The suggestions for the submitted term don't pop up over the page.
    await page.waitForTimeout(1500);
    await expect(page.locator('.p-autocomplete-panel')).toHaveCount(0);
    await expect(search).toHaveValue('');

    await works.getByRole('link').first().click();
    await expect(page).toHaveURL(/\/works\/\d+$/);
});

// the old page (admins' Shift+U)
oldTest('the results page toggles "Vain nimet"', async ({ page }) => {
    await page.goto('/search?q=Vihre%C3%A4%20matka&titles=1');
    const items = page.getByRole('listitem');
    await expect(items).toHaveCount(1, { timeout: 20000 });
    // The checkbox follows the URL, so it changes only after the navigation.
    const toggle = page.locator('#searchPageTitlesOnly');
    await toggle.click();
    await expect(toggle).not.toBeChecked();
    await expect(page).toHaveURL(/\/search\?q=Vihre/);
    await expect(page).not.toHaveURL(/titles=1/);
    await expect(async () => expect(await items.count()).toBeGreaterThan(1)).toPass({ timeout: 20000 });
});

test('Enter on a too short term or on a highlighted suggestion does not open the results page', async ({ page }) => {
    await page.goto('/');
    const search = page.getByPlaceholder('Etsi');
    await search.fill('ma');
    await search.press('Enter');
    await expect(page).not.toHaveURL(/\/search/);

    await search.fill('Vihreä matka');
    await expect(hitRows(page)).toHaveCount(1, { timeout: 20000 });
    await search.press('ArrowDown');
    await search.press('Enter');
    await expect(page).toHaveURL(/\/works\/10$/);
});

test('suggestions are grouped by type, three each, one line per hit with the match marked; a hit opens without a reload', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => { (window as unknown as { notReloaded: boolean }).notReloaded = true; });
    await page.getByPlaceholder('Etsi').fill('asimov');
    const groups = page.locator('.p-autocomplete-item-group:not(:empty)');
    await expect(groups.first()).toBeVisible({ timeout: 20000 });
    expect(await groups.allInnerTexts()).toEqual(['TEOKSET', 'NOVELLIT JA ARTIKKELIT', 'HENKILÖT', 'LEHDET']);
    await expect(hitRows(page)).toHaveCount(3 + 3 + 2 + 1);
    await expect(hitRows(page).first().locator('mark')).toHaveText(/asimov/i);
    // an anthology without an author names its editors, with the kind and year
    await expect(hitRows(page).first().locator('.sbx-by')).toHaveText(/\(toim\.\) · Kokoelma, \d{4}/);
    for (const row of await hitRows(page).all()) expect((await row.boundingBox())!.height).toBeLessThan(40);
    await hitRows(page).filter({ hasText: 'Asimov, Isaac' }).click();
    await expect(page).toHaveURL(/\/people\/\d+$/);
    expect(await page.evaluate(() => (window as unknown as { notReloaded?: boolean }).notReloaded)).toBe(true);
});

// the old page (admins' Shift+U)
oldTest('"Näytä kaikki N tulosta" opens the results page for the term', async ({ page }) => {
    await page.goto('/');
    await page.getByPlaceholder('Etsi').fill('asimov');
    const all = page.locator('.sbx-all');
    await expect(all).toHaveText(/Näytä kaikki 21 tulosta/, { timeout: 20000 });
    await all.click();
    await expect(page).toHaveURL(/\/search\?q=asimov&titles=1$/);
    await expect(page.getByRole('heading', { name: 'Haku: asimov', level: 1 })).toBeVisible();
});

test('on a phone the open suggestions fit the screen', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.getByPlaceholder('Etsi').fill('asimov');
    const panel = page.locator('.sbx-panel');
    await expect(panel.locator('.sbx-all')).toBeVisible({ timeout: 20000 });
    const box = (await panel.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(390);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});

