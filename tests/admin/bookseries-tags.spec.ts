import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';

// A book series' tags: the form's Asiasanat field (the work form's autocomplete), the series pages (old and new) and the tag pages'
// Kirjasarjat list (old and new). The series is created here and deleted at the end; the new tag stays in the disposable DB.
const dialAction = (page: Page, label: string) => page.locator(`a.p-speeddial-action[aria-label="${label}"]`);
const openDial = (page: Page, label: string) => page.locator('.fixed-dial .p-speeddial-button').click().then(() => dialAction(page, label).click());

async function setVersion(page: Page, key: string, value: 'uusi' | 'vanha') {
    await page.evaluate(([k, v]) => localStorage.setItem(`suomisf.${k}`, v), [key, value]);
}

test('a series gets tags in its form; the series and tag pages show them, old and new', async ({ adminPage: page }) => {
    test.setTimeout(120_000);
    const name = `E2E_TEST_bookseries_tags_${Date.now()}`;
    const newTag = `E2E_TEST_tag_${Date.now()}`;

    await page.goto('/bookseries/1');
    await expect(page.getByRole('progressbar')).not.toBeVisible({ timeout: 20000 });
    await openDial(page, 'Uusi kirjasarja');
    const create = page.getByRole('dialog').filter({ hasText: 'Uusi kirjasarja' });
    await create.locator('input[name="name"]').fill(name);
    await expect(create.getByRole('heading', { name: 'Asiasanat' })).toBeVisible();

    // every control of the field: the suggestions list with an existing tag, and "Lisää uusi" for a new one
    const field = create.getByRole('combobox', { name: 'Asiasanat' }).or(create.locator('input#tags'));
    await field.first().fill('dystopia');
    const existing = page.getByRole('option', { name: 'dystopia', exact: true });
    await expect(existing).toBeVisible({ timeout: 20000 });
    await existing.click();
    await field.first().fill(newTag);
    await page.getByRole('option', { name: new RegExp(`Lisää uusi: "${newTag}"`) }).click();
    await expect(create.locator('.p-autocomplete-token-label', { hasText: newTag })).toBeVisible();
    await create.getByRole('button', { name: 'Lisää kirjasarja' }).click();

    // old series page
    await expect(page.getByRole('heading', { name })).toBeVisible({ timeout: 20000 });
    const tagLink = page.getByRole('link', { name: newTag });
    await expect(tagLink).toBeVisible();
    await expect(page.getByRole('link', { name: 'dystopia' }).first()).toBeVisible();
    const seriesUrl = page.url();
    const seriesId = seriesUrl.split('/').pop();

    // new series page
    await setVersion(page, 'bookseriesPageVersion', 'uusi');
    await page.goto(seriesUrl);
    await expect(page.locator('[data-bookseries-page="uusi"] h1')).toHaveText(name, { timeout: 20000 });
    await expect(page.locator('[data-bookseries-page="uusi"]').getByRole('link', { name: newTag })).toBeVisible();
    // grouped by tag type with labels, as on the new work page
    await expect(page.locator('dl[aria-label="Asiasanat"] dt').first()).toBeVisible();

    // new tag page
    await page.locator('[data-bookseries-page="uusi"]').getByRole('link', { name: newTag }).click();
    await setVersion(page, 'tagPageVersion', 'uusi');
    await page.reload();
    const tagUrl = page.url();
    const newTagPage = page.locator('[data-tag-page="uusi"]');
    await expect(newTagPage.getByRole('heading', { name: 'Kirjasarjat' })).toBeVisible({ timeout: 20000 });
    await expect(newTagPage.getByRole('link', { name })).toHaveAttribute('href', `/bookseries/${seriesId}`);
    await expect(newTagPage.locator('.tg-facts')).toContainText('1 kirjasarja');

    // old tag page
    await setVersion(page, 'tagPageVersion', 'vanha');
    await page.goto(tagUrl);
    const oldTagPage = page.locator('main.sftag-page');
    await expect(oldTagPage.getByRole('heading', { name: 'Kirjasarjat' })).toBeVisible({ timeout: 20000 });
    await expect(oldTagPage.getByRole('link', { name })).toHaveAttribute('href', `/bookseries/${seriesId}`);

    // a tag with no series shows no Kirjasarjat list
    await page.goto('/tags/303');
    await expect(page.locator('main.sftag-page h1')).toBeVisible({ timeout: 20000 });
    await expect(page.getByRole('heading', { name: 'Kirjasarjat' })).toHaveCount(0);

    // remove both tags in the form: the series shows none, the tag page no list
    await setVersion(page, 'bookseriesPageVersion', 'vanha');
    await page.goto(seriesUrl);
    await expect(page.getByRole('heading', { name })).toBeVisible({ timeout: 20000 });
    await openDial(page, 'Muokkaa');
    const edit = page.getByRole('dialog').filter({ hasText: 'Muokkaa kirjasarjaa' });
    await expect(edit.locator('.p-autocomplete-token-label', { hasText: newTag })).toBeVisible();
    for (let i = 0; i < 2; i++) await edit.locator('.p-autocomplete-token-icon').first().click();
    await edit.getByRole('button', { name: 'Tallenna' }).click();
    await expect(page.getByRole('link', { name: newTag })).toHaveCount(0, { timeout: 20000 });
    await page.goto(tagUrl);
    await expect(page.locator('main.sftag-page h1')).toHaveText(newTag, { timeout: 20000 });
    await expect(page.getByRole('heading', { name: 'Kirjasarjat' })).toHaveCount(0);

    // clean up the series
    await page.goto(seriesUrl);
    await expect(page.getByRole('heading', { name })).toBeVisible({ timeout: 20000 });
    await openDial(page, 'Poista');
    await page.getByRole('button', { name: 'Kyllä' }).click();
    await expect(page).not.toHaveURL(seriesUrl, { timeout: 20000 });
});
