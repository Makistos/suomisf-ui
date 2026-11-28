import { test, expect } from '../fixtures/guard';
import { Page } from '@playwright/test';

// The menu opens the register page (misc.md, decided: pages, not dialogs).
async function openRegister(page: Page) {
    await page.goto('/');
    await page.getByRole('menuitem', { name: 'Käyttäjätili' }).click();
    await page.getByRole('menuitem', { name: 'Rekisteröidy' }).click();
    await expect(page).toHaveURL(/\/register$/);
    const form = page.locator('[data-account-page="register"]');
    await expect(form.getByRole('heading', { name: 'Luo tunnus', level: 1 })).toBeVisible({ timeout: 20000 });
    return form;
}

test('registering a new account logs it in', async ({ page }) => {
    const username = `E2E_TEST_user_${Date.now()}`;
    const password = `e2e-pass-${Date.now()}`;
    const logged: string[] = [];
    page.on('console', (msg) => logged.push(msg.text()));

    const dialog = await openRegister(page);
    await dialog.locator('#username').fill(username);
    await dialog.locator('#email').fill(`${username.toLowerCase()}@example.invalid`);
    await dialog.locator('#password').fill(password);
    await dialog.locator('#password2').fill(password);
    await dialog.getByRole('button', { name: 'Luo tunnus' }).click();

    // Registration reloads the page with the new user signed in.
    await expect(page.getByText(username)).toBeVisible({ timeout: 20000 });
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('user') ?? '{}').name)).toBe(username);
    expect(logged.filter((text) => text.includes(password) || text.includes('access_token'))).toEqual([]);
});

test('registration needs the password twice, the same', async ({ page }) => {
    let registerCalls = 0;
    page.on('request', (request) => { if (request.url().endsWith('/api/register')) registerCalls++; });

    const dialog = await openRegister(page);
    await dialog.locator('#username').fill(`E2E_TEST_mismatch_${Date.now()}`);
    await dialog.locator('#password').fill('e2e-first');
    await dialog.locator('#password2').fill('e2e-second');
    await dialog.getByRole('button', { name: 'Luo tunnus' }).click();

    await expect(dialog.locator('#password2')).toHaveAttribute('aria-invalid', 'true');
    await expect(dialog.getByText('Salasanat eivät täsmää')).toBeVisible();
    expect(registerCalls).toBe(0);
});

test('the account menu shows its item labels to visitors', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('menuitem', { name: 'Käyttäjätili' }).click();
    // The labels must be visible text, not only accessible names: the
    // top-level item's screen-reader-only label once hid them too.
    for (const label of ['Kirjaudu', 'Rekisteröidy']) {
        const item = page.getByRole('menuitem', { name: label });
        await expect(item.getByText(label, { exact: true })).toBeVisible();
        expect((await item.getByText(label, { exact: true }).boundingBox())!.width).toBeGreaterThan(20);
    }
});
