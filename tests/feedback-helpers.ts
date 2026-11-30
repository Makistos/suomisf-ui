import { Page } from '@playwright/test';

// Palaute E2E helpers. The send limit (5 an hour per X-Real-IP) would stop a test run whose requests all come from 127.0.0.1:
// each test gets its own documentation address (198.18.0.0/15 is reserved for benchmarking), as nginx would set it.
let next = Math.floor(Math.random() * 60000);
export const freshIp = () => {
    next = (next + 1) % 65536;
    return `198.18.${next >> 8}.${next & 255}`;
};

/** Every request to /api/feedback from this page carries its own X-Real-IP. */
export const ownAddress = async (page: Page) => {
    const ip = freshIp();
    await page.route(/\/api\/feedback(\/|$|\?)/, route => route.continue({ headers: { ...route.request().headers(), 'x-real-ip': ip } }));
    return ip;
};

/** A 1x1 PNG, enough to be a picture. */
export const tinyPng = () => Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==', 'base64');

export const openFeedback = async (page: Page) => {
    await page.locator('nav[aria-label="Päävalikko"] .p-menubar').waitFor({ timeout: 20000 });
    // under 960 px PrimeReact's menu bar is behind its toggle
    if ((page.viewportSize()?.width ?? 1280) < 960) await page.locator('.p-menubar-button').click();
    await page.getByRole('menuitem', { name: 'Palaute' }).click();
    const dialog = page.getByRole('dialog', { name: /Palaute ylläpidolle/ });
    await dialog.waitFor({ timeout: 20000 });
    return dialog;
};

export const API = 'http://localhost:5001/api/';

// Tokens last a minute: every call logs in afresh rather than borrowing the page's token.
const tokenFor = async (username: string, password: string) => {
    const res = await fetch(`${API}login`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }),
    });
    return (await res.json()).access_token as string;
};
export const adminToken = () => tokenFor('Test Admin', 'testadminpass123');

/** An API call as the E2E Test User (the userPage fixture's user), from its own address. */
export const apiAs = async (page: Page, method: string, path: string, data?: unknown, ip = freshIp()) =>
    page.request.fetch(API + path, {
        method, data, headers: { Authorization: `Bearer ${await tokenFor('Test User', 'testpassword123')}`, 'X-Real-IP': ip },
    });

export const asAdmin = async (page: Page, method: string, path: string, data?: unknown) =>
    page.request.fetch(API + path, { method, data, headers: { Authorization: `Bearer ${await adminToken()}` } });
