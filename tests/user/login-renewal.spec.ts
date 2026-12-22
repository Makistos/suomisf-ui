import { Page } from '@playwright/test';
import { test, expect } from '../fixtures/auth';

// A login's access token lives 15 minutes; the interceptor in src/services/auth-service.ts renews it with the refresh
// token and repeats the call. The backend's answer to an expired token, as it is sent.
const EXPIRED = { status: 401, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' },
    body: JSON.stringify({ msg: 'Token has expired' }) };
const API = 'http://localhost:5001/api/';
// a work for each test, which no other spec marks: tests run at the same time as the same user
const RENEWED = 11;
const REFUSED = 12;

const stored = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('user') ?? '{}'));
const readMark = (page: Page) => page.locator('.work-read-select:visible');

/** From now on a save with the stored access token is refused as expired. Reads go through: the backend answers the
 * ones used here without a login, so an expired token does not matter to them. */
async function expireLogin(page: Page) {
    const { access_token } = await stored(page);
    const refused: string[] = [];
    await page.route('**/api/**', async route => {
        const request = route.request();
        if (request.method() === 'GET' || request.headers().authorization !== `Bearer ${access_token}`) return route.fallback();
        refused.push(`${request.method()} ${new URL(request.url()).pathname}`);
        await route.fulfill(EXPIRED);
    });
    return { access_token, refused };
}

async function removeMark(page: Page, userId: number, work: number) {
    const { access_token } = await stored(page);
    await page.request.delete(`${API}works/${work}/read/${userId}`, { headers: { Authorization: `Bearer ${access_token}` } });
}

async function openUnread(page: Page, work: number) {
    const { id } = await stored(page);
    await removeMark(page, id, work); // left by an earlier run that stopped halfway
    await page.goto(`/works/${work}`);
    await expect(readMark(page)).toBeVisible({ timeout: 20000 });
    await page.waitForLoadState('networkidle');
    await expect(readMark(page).locator('.p-highlight')).toHaveCount(0);
    return id as number;
}

const savedMark = async (page: Page, userId: number, work: number) => {
    const marks: { work_id: number }[] = await (await page.request.get(`${API}works/read/${userId}`)).json();
    return marks.find(mark => mark.work_id === work);
};

test('a save with an expired login renews the login and goes through', async ({ userPage: page }) => {
    const userId = await openUnread(page, RENEWED);
    const { access_token, refused } = await expireLogin(page);
    const renewed = page.waitForResponse('**/api/refresh');
    try {
        await readMark(page).getByRole('button', { name: 'Pidin' }).click();
        expect((await renewed).status()).toBe(200);

        // the note is a second save: it uses the new login at once
        const note = `Kirjautuminen uusittu ${Date.now()}`;
        const dialog = page.locator('.p-dialog');
        await dialog.getByLabel('Lisätietoja').fill(note);
        await dialog.getByRole('button', { name: 'Tallenna' }).click();
        await expect(dialog).toHaveCount(0);
        await expect(page.getByRole('button', { name: `Lisätietoja: ${note}` }).filter({ visible: true })).toBeVisible();

        expect(refused).toEqual(['POST /api/works/read']);
        expect((await stored(page)).access_token).not.toBe(access_token);
        await expect.poll(() => savedMark(page, userId, RENEWED)).toMatchObject({ opinion: 1, description: note });

        // still logged in, and the mark is there
        await page.reload();
        await expect(page.getByText('Test User')).toBeVisible();
        await expect(readMark(page).locator('.p-highlight')).toBeVisible({ timeout: 20000 });
    } finally {
        await removeMark(page, userId, RENEWED);
    }
});

test('a save whose login cannot be renewed says so, saves nothing and tries the renewal once', async ({ userPage: page }) => {
    const userId = await openUnread(page, REFUSED);
    const { access_token } = await expireLogin(page);
    let renewals = 0;
    await page.route('**/api/refresh', async route => {
        renewals += 1;
        await route.fulfill(EXPIRED);
    });
    const logged: string[] = [];
    page.on('console', message => logged.push(message.text()));
    const refreshed = page.waitForResponse(`**/api/works/read/${userId}`);
    await readMark(page).getByRole('button', { name: 'Pidin' }).click();
    const message = page.locator('.p-toast-message').filter({ hasText: 'Tallennus epäonnistui' });
    await expect(message).toContainText('Kirjautuminen on vanhentunut. Kirjaudu uudelleen.');
    await expect(message.getByRole('link', { name: 'Kirjaudu uudelleen' })).toHaveAttribute('href', `/login?paluu=${encodeURIComponent(`/works/${REFUSED}`)}`);
    // the marks are read again after the failed save, and the page goes back to what is saved
    await refreshed;
    await expect(readMark(page).locator('.p-highlight')).toHaveCount(0);
    expect(renewals).toBe(1);
    expect((await stored(page)).access_token).toBe(access_token);
    expect(await savedMark(page, userId, REFUSED)).toBeUndefined();
    expect(logged.filter(text => text.includes(access_token))).toEqual([]);
});
