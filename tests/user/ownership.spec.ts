import { Locator, Page } from '@playwright/test';
import { test, expect } from '../fixtures/auth';

test('marking an edition owned shows it under the profile owned tab', async ({ userPage }) => {
    await userPage.goto('/works/63');
    await expect(userPage.getByRole('progressbar')).not.toBeVisible({ timeout: 20000 });

    const rating = userPage.locator('.p-rating').first();
    await expect(rating).toBeVisible();

    // Click the 3rd star ("Hyvä" / good condition) - opens a dialog for details
    await rating.locator('.p-rating-item').nth(2).click();
    await userPage.getByRole('button', { name: 'Tallenna' }).click();
    await expect(userPage.locator('.p-dialog')).toHaveCount(0);

    // The rating should now show at least one star selected (marked owned)
    const activeCount = await rating.locator('.p-rating-item.p-rating-item-active').count();
    expect(activeCount).toBeGreaterThan(0);

    const userId = await userPage.evaluate(() => JSON.parse(localStorage.getItem('user') || '{}').id);
    await userPage.goto(`/users/${userId}`);
    await expect(userPage.getByRole('progressbar')).not.toBeVisible({ timeout: 20000 });
    // "Kokoelma" (owned) is the default tab, click it anyway to be explicit
    await userPage.getByRole('tab', { name: /^Kokoelma/ }).click();
    await expect(userPage.getByText('Etelän tähti')).toBeVisible({ timeout: 20000 });
});

const failure = (page: Page) => page.locator('.p-toast-message').filter({ hasText: 'Tallennus epäonnistui' });

/** Calls to the address fail with a server error until told otherwise. */
async function breakSaving(page: Page, method: string, address: string) {
    const state = { broken: true };
    await page.route(address, route => (state.broken && route.request().method() === method
        ? route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ msg: 'Tietokantavirhe.' }) }) : route.fallback()));
    return state;
}

const star = (stars: Locator, n: number) => stars.locator('.p-rating-item:not(.p-rating-cancel-item)').nth(n - 1);
const clear = (stars: Locator) => stars.locator('.p-rating-cancel-item');

// Works 9 and 10 have one edition each, and no other spec marks them.
test('a failed ownership save says so and keeps the dialog and its text; saving again works', async ({ userPage: page }) => {
    await page.goto('/works/9');
    const stars = page.locator('.p-rating').first();
    await expect(stars).toBeVisible({ timeout: 20000 });
    const save = await breakSaving(page, 'PUT', '**/api/editions/owner');
    await star(stars, 4).click();
    const dialog = page.locator('.p-dialog');
    await dialog.getByLabel('Lisätietoja').fill('Kirpputorilta');
    await dialog.getByRole('button', { name: 'Tallenna' }).click();
    await expect(failure(page)).toContainText('Tietokantavirhe.');
    await expect(dialog.getByLabel('Lisätietoja')).toHaveValue('Kirpputorilta');
    await expect(stars.locator('.p-rating-item-active')).toHaveCount(0);

    save.broken = false;
    const saved = page.waitForResponse(r => r.url().endsWith('/api/editions/owner') && r.status() === 200);
    await dialog.getByRole('button', { name: 'Tallenna' }).click();
    expect((await saved).request().postDataJSON()).toMatchObject({ condition: { value: 4 }, description: 'Kirpputorilta' });
    await expect(dialog).toHaveCount(0);
    await expect(stars.locator('.p-rating-item-active')).toHaveCount(4);

    // leave the edition unowned
    await clear(stars).click();
    await expect(stars.locator('.p-rating-item-active')).toHaveCount(0);
});

test('an edition whose ownership cannot be removed stays owned, with a message', async ({ userPage: page }) => {
    await page.goto('/works/10');
    const stars = page.locator('.p-rating').first();
    await expect(stars).toBeVisible({ timeout: 20000 });
    await star(stars, 2).click();
    await page.locator('.p-dialog').getByRole('button', { name: 'Tallenna' }).click();
    await expect(stars.locator('.p-rating-item-active')).toHaveCount(2);

    const remove = await breakSaving(page, 'DELETE', '**/api/editions/*/owner/*');
    await clear(stars).click();
    await expect(failure(page)).toBeVisible();
    await expect(stars.locator('.p-rating-item-active')).toHaveCount(2);

    remove.broken = false;
    await clear(stars).click();
    await expect(stars.locator('.p-rating-item-active')).toHaveCount(0);
});

// Works 14 and 16: no other spec marks them.
test('a wishlist mark that is not saved or removed says so', async ({ userPage: page }) => {
    await page.goto('/works/14');
    const add = page.getByTitle('Lisää muistilistalle');
    const remove = page.getByTitle('Poista muistilistalta');
    await expect(add).toBeVisible({ timeout: 20000 });
    const save = await breakSaving(page, 'PUT', '**/api/editions/*/wishlist/*');
    await add.click();
    await expect(failure(page)).toHaveCount(1);
    await expect(failure(page)).toContainText('Tietokantavirhe.');
    await expect(add).toBeVisible();

    save.broken = false;
    await add.click();
    await expect(remove).toBeVisible();

    const removal = await breakSaving(page, 'DELETE', '**/api/editions/*/wishlist/*');
    await remove.click();
    await expect(failure(page)).toHaveCount(2);
    await expect(remove).toBeVisible();

    removal.broken = false;
    await remove.click();
    await expect(add).toBeVisible();
});

test('an owned edition cannot be wishlisted, and the page says why', async ({ userPage: page }) => {
    await page.goto('/works/16');
    const stars = page.locator('.p-rating').first();
    await expect(stars).toBeVisible({ timeout: 20000 });
    await star(stars, 3).click();
    await page.locator('.p-dialog').getByRole('button', { name: 'Tallenna' }).click();
    await expect(stars.locator('.p-rating-item-active')).toHaveCount(3);
    await expect(page.locator('.p-dialog')).toHaveCount(0);

    await page.getByTitle('Lisää muistilistalle').click();
    await expect(failure(page)).toContainText('Painos on jo kokoelmassa.');
    await expect(stars.locator('.p-rating-item-active')).toHaveCount(3);

    // leave the edition unowned
    await clear(stars).click();
    await expect(stars.locator('.p-rating-item-active')).toHaveCount(0);
});
