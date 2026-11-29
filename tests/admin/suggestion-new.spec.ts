import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';

// Kirjaehdotukset in the identity style, under trial (docs/ui-redesign/pages/suggestions.md).
const newPage = (page: Page) => page.locator('[data-suggestion-page="uusi"]');
const status = (page: Page) => page.locator('.sg-bar p[role="status"]');
const total = async (page: Page) => Number((await status(page).innerText()).replace(/\s| /g, '').match(/^(\d+)teosta/)?.[1] ?? NaN);

async function openNew(page: Page, query = '', expectWorks = true) {
    await page.goto('/faq');
    await page.evaluate(() => localStorage.setItem('suomisf.suggestionPageVersion', 'uusi'));
    await page.goto(`/suggestions${query}`);
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
    if (expectWorks) await expect(status(page)).toContainText('teosta sopii', { timeout: 20000 });
}

test('the switch button and Shift+U swap the suggestions page', async ({ adminPage: page }) => {
    await page.goto('/suggestions');
    const toggle = page.getByTestId('page-version');
    await expect(toggle).toHaveText('Uusi ehdotussivu', { timeout: 20000 });
    await toggle.click();
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
    await page.keyboard.press('Shift+KeyU');
    await expect(page.getByRole('button', { name: 'Aloita alusta' })).toBeVisible({ timeout: 20000 });
});

test('ten suggestions at once; choices narrow the count and the options, in the URL; removing a chip undoes it', async ({ adminPage: page }) => {
    await openNew(page);
    await expect(page.locator('.sg-cards li')).toHaveCount(10);
    const all = await total(page);
    // Aloita alusta is always there, usable once something is chosen (#101)
    const restart = page.getByRole('button', { name: 'Aloita alusta' });
    await expect(restart).toBeDisabled();
    const genre = page.getByRole('group', { name: 'Genre', exact: true });
    await genre.getByRole('button', { name: 'Science Fiction', exact: true }).click();
    await expect(page).toHaveURL(/genre=5/);
    await expect.poll(() => total(page)).toBeLessThan(all);
    const sf = await total(page);
    await page.getByRole('group', { name: 'Alkuperäinen julkaisuaika' }).getByRole('button', { name: '1980-luku' }).click();
    await expect(page).toHaveURL(/vuosikymmen=1980/);
    await expect.poll(() => total(page)).toBeLessThan(sf);
    // every suggestion fits: an SF work from the 1980s
    await expect.poll(async () => (await page.locator('.sg-meta').allInnerTexts()).every(t => /^198\d · .*\bSF\b/.test(t))).toBe(true);
    // a subgenre chip shows how many of the remaining works it has
    const sub = page.getByRole('group', { name: 'Alagenre' }).locator('.sg-chip').first();
    const count = Number((await sub.locator('span').innerText()).replace(/\D/g, ''));
    await sub.click();
    await expect.poll(() => total(page)).toBe(count);
    await page.reload();
    await expect(status(page)).toContainText(`${count} teosta`, { timeout: 20000 });
    await page.getByRole('group', { name: 'Valinnat' }).getByRole('button', { name: 'Poista valinta 1980-luku' }).click();
    await expect(page).not.toHaveURL(/vuosikymmen/);
    await restart.click();
    await expect(page).toHaveURL(/\/suggestions$/);
    await expect.poll(() => total(page)).toBe(all);
    await expect(restart).toBeDisabled();
});

test('Sekoita draws ten others; a card opens the work inside the app', async ({ adminPage: page }) => {
    await openNew(page, '?genre=5');
    const titles = () => page.locator('.sg-cards .sg-t').allInnerTexts();
    await expect(page.locator('.sg-cards li')).toHaveCount(10);
    const first = await titles();
    await page.getByRole('button', { name: 'Sekoita' }).click();
    await expect.poll(async () => (await titles()).some(t => first.includes(t))).toBe(false);
    await page.evaluate(() => { (window as unknown as { kept: boolean }).kept = true; });
    await page.locator('.sg-cards .sg-t').first().click();
    await expect(page).toHaveURL(/\/works\/\d+$/);
    expect(await page.evaluate(() => (window as unknown as { kept?: boolean }).kept)).toBe(true);
});

test('a name search finds a country; choices that leave nothing say so', async ({ adminPage: page }) => {
    await openNew(page);
    const country = page.getByRole('group', { name: 'Kirjailijan kotimaa' });
    await country.getByRole('searchbox', { name: 'Hae: Kirjailijan kotimaa' }).fill('japan');
    await expect(country.locator('.sg-chip')).toHaveText(['Japani']);
    await country.getByRole('button', { name: 'Japani' }).click();
    await expect(page).toHaveURL(/maa=\d+/);
    await openNew(page, '?genre=5&pituus=lyhyt&palkitut=1&vuosikymmen=1900', false);
    await expect(status(page)).toHaveText('Yksikään teos ei sovi valintoihin.', { timeout: 20000 });
    await expect(page.getByText('Poista jokin valinta yltä')).toBeVisible();
});

test('on a phone the choices fold above the suggestions and the page fits; no accessibility violations', async ({ adminPage: page }) => {
    await openNew(page, '?genre=5');
    await page.waitForLoadState('networkidle');
    await expectAccessible(page, { include: '[data-suggestion-page="uusi"]' });
    await page.setViewportSize({ width: 390, height: 844 });
    const fold = page.getByRole('button', { name: 'Rajaukset (1)' });
    await expect(fold).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByRole('group', { name: 'Genre', exact: true })).toBeHidden();
    await expect(page.locator('.sg-cards li').first()).toBeInViewport();
    await fold.click();
    await expect(page.getByRole('group', { name: 'Genre', exact: true })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});
