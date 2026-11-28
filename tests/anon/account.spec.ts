import { test, expect } from '../fixtures/guard';
import { Page } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';

// The account pages (docs/ui-redesign/pages/misc.md), live for everyone: one card per task, a real /register, return after login.

async function logIn(page: Page) {
    await page.locator('#username').fill('Test User');
    await page.locator('#password').fill('testpassword123');
    await page.getByRole('button', { name: 'Kirjaudu', exact: true }).click();
}

test('"Luo tunnus" on the login page opens the register page; it links back', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('link', { name: 'Luo tunnus' }).click();
    await expect(page).toHaveURL(/\/register$/);
    await expect(page.getByRole('heading', { name: 'Luo tunnus', level: 1 })).toBeVisible();
    await expect(page.getByText('Sivua ei löydy')).toHaveCount(0);
    await page.getByRole('link', { name: 'Kirjaudu' }).click();
    await expect(page).toHaveURL(/\/login$/);
});

test('logging in from a work page returns to it, and the page names where', async ({ page }) => {
    await page.goto('/works/10');
    await expect(page.getByRole('heading', { name: 'Vihreä matka' }).first()).toBeVisible({ timeout: 20000 });
    await page.getByRole('menuitem', { name: 'Käyttäjätili' }).click();
    await page.getByRole('menuitem', { name: 'Kirjaudu' }).click();
    await expect(page).toHaveURL(/\/login\?paluu=%2Fworks%2F10$/);
    await expect(page.getByText(/niin palaat sivulle/)).toContainText('Vihreä matka');
    await logIn(page);
    await expect(page).toHaveURL(/\/works\/10$/, { timeout: 20000 });
    await expect(page.getByText('Test User')).toBeVisible({ timeout: 20000 });
});

test('the return path never leads off the site', async ({ page }) => {
    await page.goto('/login?paluu=%2F%2Fexample.invalid%2Fx');
    await expect(page.getByText(/niin palaat/)).toHaveCount(0);
    await logIn(page);
    await expect(page).toHaveURL(/^http:\/\/localhost:\d+\/$/, { timeout: 20000 });
});

test('the password can be shown and hidden; empty fields say what is missing without a request', async ({ page }) => {
    let calls = 0;
    page.on('request', r => { if (r.url().endsWith('/api/login')) calls++; });
    await page.goto('/login');
    await page.getByRole('button', { name: 'Kirjaudu', exact: true }).click();
    await expect(page.getByText('Anna käyttäjätunnus')).toBeVisible();
    await expect(page.getByText('Anna salasana')).toBeVisible();
    expect(calls).toBe(0);
    const password = page.locator('#password');
    await password.fill('salainen');
    await page.getByRole('button', { name: 'Näytä salasana' }).click();
    await expect(password).toHaveAttribute('type', 'text');
    await page.getByRole('button', { name: 'Piilota salasana' }).click();
    await expect(password).toHaveAttribute('type', 'password');
});

test('register shows the hints and the password rule before submitting; forgot says how long the link lasts', async ({ page }) => {
    await page.goto('/register');
    await expect(page.locator('#username-hint')).toHaveText('Näkyy muille käyttäjille.');
    await expect(page.locator('#email-hint')).toHaveText('Vain salasanan palauttamiseen; ei näy muille.');
    await expect(page.locator('#password-hint')).toHaveText('8–128 merkkiä.');
    await page.locator('#password').fill('lyhyt');
    await page.getByRole('button', { name: 'Luo tunnus' }).click();
    await expect(page.locator('#password-error')).toHaveText('Vähintään 8 merkkiä');
    await page.goto('/forgot-password');
    await page.locator('#email').fill('nobody-e2e@example.invalid');
    await page.getByRole('button', { name: 'Lähetä palautuslinkki' }).click();
    await expect(page.getByRole('status')).toContainText('Linkki on voimassa tunnin.');
});

test('the reset page without a token offers a new link', async ({ page }) => {
    await page.goto('/reset-password');
    await expect(page.getByRole('alert')).toContainText('Palautuslinkki puuttuu tai on virheellinen.');
    await expect(page.getByRole('link', { name: 'Pyydä uusi linkki' })).toHaveAttribute('href', '/forgot-password');
});

for (const url of ['/login', '/register', '/forgot-password', '/reset-password']) {
    test(`${url} fits a phone and has no accessibility violations`, async ({ page }) => {
        await page.goto(url);
        await expect(page.locator('.acc-card')).toBeVisible({ timeout: 20000 });
        await expectAccessible(page, { include: '.acc' });
        await page.setViewportSize({ width: 390, height: 844 });
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    });
}
