import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';
import { API, apiAs, freshIp, tinyPng } from '../feedback-helpers';

// The admin Palaute tool on the new admin page (docs/ui-redesign/pages/feedback.md 3).
const visitorSends = async (page: Page, text: string, extra: Record<string, unknown> = {}) => {
    const res = await page.request.post(`${API}feedback`, {
        data: { kind: 'data', text, website: '', ...extra }, headers: { 'X-Real-IP': freshIp() },
    });
    expect(res.status()).toBe(201);
    return (await res.json()) as { id: number; upload_token: string | null };
};
const openTool = async (page: Page, query = '') => {
    await page.goto('/faq');
    await page.evaluate(() => localStorage.setItem('suomisf.adminPageVersion', 'uusi'));
    await page.goto(`/admin?tyokalu=palaute${query}`);
    await expect(page.getByRole('region', { name: 'Palaute' })).toBeVisible({ timeout: 20000 });
};
const row = (page: Page, id: number) => page.locator(`[data-feedback="${id}"]`);
const view = (page: Page) => page.locator('.fba-view');
const stamp = () => `${Date.now()}-${Math.floor(Math.random() * 1000)}`;

test('the list filters in the URL; opening a message marks it read', async ({ adminPage: page }) => {
    const { id } = await visitorSends(page, `Lista-testi ${stamp()}: puuttuu painos.`);
    await openTool(page, '&tila=lukematta');
    await expect(row(page, id)).toContainText('Lukematta');
    await row(page, id).getByRole('button').click();
    await expect(page).toHaveURL(new RegExp(`viesti=${id}`));
    await expect(view(page).locator('.fba-status')).toHaveText('Luettu');
    await page.getByRole('button', { name: /^Valmis/ }).first().click();
    await expect(page).toHaveURL(/tila=valmis/);
    await page.getByRole('button', { name: 'Bugit' }).click();
    await expect(page).toHaveURL(/aihe=bugit/);
    await page.getByRole('button', { name: /^Kaikki \d/ }).click();
    await page.getByRole('button', { name: 'Kaikki aiheet' }).click();
    await expect(page).not.toHaveURL(/aihe=/);
});

test('a reply with a picture to a signed-in sender sets Vastattu and reaches the user', async ({ adminPage: page }) => {
    const sent = await apiAs(page, 'POST', 'feedback', { kind: 'bug', text: `Käyttäjän viesti ${stamp()}`, website: '' });
    const { id } = await sent.json();
    await openTool(page, `&tila=kaikki&viesti=${id}`);
    await expect(view(page)).toContainText('Test User');
    await view(page).getByLabel('Vastaa käyttäjälle').fill('Korjattu, kiitos ilmoituksesta.');
    await page.route(/\/api\/feedback\/\d+\/images$/, route => route.continue({ headers: { ...route.request().headers(), 'x-real-ip': freshIp() } }));
    await view(page).locator('input[type="file"]').setInputFiles([{ name: 'kuvakaappaus.png', mimeType: 'image/png', buffer: tinyPng() }]);
    await view(page).getByRole('button', { name: 'Lähetä vastaus' }).click();
    await expect(view(page).locator('.fba-status')).toHaveText('Vastattu');
    const mine = await (await apiAs(page, 'GET', `feedback/mine/${id}`)).json();
    const last = mine.entries[mine.entries.length - 1];
    expect(last.from_admin).toBe(true);
    expect(last.text).toBe('Korjattu, kiitos ilmoituksesta.');
    expect(last.images).toHaveLength(1);
});

test('a visitor: the email opens your own mail program, Merkitse vastatuksi; no email, no reply; Valmis and back', async ({ adminPage: page }) => {
    const withEmail = await visitorSends(page, `Vierailija sähköpostilla ${stamp()}`, { email: 'vieras@example.fi' });
    const without = await visitorSends(page, `Vierailija ilman osoitetta ${stamp()}`);
    await openTool(page, `&tila=kaikki&viesti=${withEmail.id}`);
    await expect(view(page).getByRole('link', { name: 'vieras@example.fi' })).toHaveAttribute('href', /^mailto:vieras%40example\.fi\?subject=/);
    await expect(view(page).getByLabel('Vastaa käyttäjälle')).toHaveCount(0);
    await view(page).getByRole('button', { name: 'Merkitse vastatuksi' }).click();
    await expect(view(page).locator('.fba-status')).toHaveText('Vastattu');
    await view(page).getByRole('button', { name: 'Valmis' }).click();
    await expect(view(page).locator('.fba-status')).toHaveText('Valmis');
    await view(page).getByRole('button', { name: 'Avaa uudelleen' }).click();
    await expect(view(page).locator('.fba-status')).toHaveText('Luettu');
    await page.goto(`/admin?tyokalu=palaute&tila=kaikki&viesti=${without.id}`);
    await expect(view(page)).toContainText('ei sähköpostia');
    await expect(view(page).getByRole('button', { name: 'Merkitse vastatuksi' })).toHaveCount(0);
});

test('a reply whose picture fails is still shown as sent, and the picture is named', async ({ adminPage: page }) => {
    const sent = await apiAs(page, 'POST', 'feedback', { kind: 'bug', text: `Kuvavirhe-testi ${stamp()}`, website: '' });
    const { id } = await sent.json();
    await openTool(page, `&tila=kaikki&viesti=${id}`);
    await page.route(/\/api\/feedback\/\d+\/images$/, route => route.fulfill({ status: 413, contentType: 'application/json', body: '{"msg":"Kuva on liian suuri."}' }));
    await view(page).getByLabel('Vastaa käyttäjälle').fill('Vastaus, jonka kuva ei mene.');
    await view(page).locator('input[type="file"]').setInputFiles([{ name: 'iso.png', mimeType: 'image/png', buffer: tinyPng() }]);
    await view(page).getByRole('button', { name: 'Lähetä vastaus' }).click();
    await expect(view(page).getByRole('alert')).toContainText('Vastaus lähetettiin, mutta kuvaa iso.png ei saatu lähetettyä.');
    await expect(view(page).locator('.fba-text').last()).toHaveText('Vastaus, jonka kuva ei mene.');
    await expect(view(page).getByLabel('Vastaa käyttäjälle')).toHaveValue('');
    await expect(view(page).locator('.fba-status')).toHaveText('Vastattu');
});

test("a message's HTML shows as text", async ({ adminPage: page }) => {
    const text = `<img src=x onerror="window.__pwned=1"> kuvateksti ${stamp()}`;
    const { id } = await visitorSends(page, text);
    await openTool(page, `&tila=kaikki&viesti=${id}`);
    await expect(view(page).locator('.fba-text').first()).toHaveText(text);
    await expect(row(page, id)).toContainText('<img src=x');
    await expect(view(page).locator('.fba-text img')).toHaveCount(0);
    expect(await page.evaluate(() => (window as unknown as { __pwned?: number }).__pwned)).toBeUndefined();
});

test("the admins' discussion is saved as rich text and sanitised", async ({ adminPage: page }) => {
    const { id } = await visitorSends(page, `Keskustelu-testi ${stamp()}`);
    await openTool(page, `&tila=kaikki&viesti=${id}`);
    const editor = view(page).locator('.ql-editor');
    await editor.click();
    await editor.fill('Tarkistetaan huomenna.');
    await view(page).getByRole('button', { name: 'Tallenna keskustelu' }).click();
    await expect(view(page).locator('.fba-notes-by')).toContainText('Test Admin');
    const token = await page.evaluate(() => JSON.parse(localStorage.getItem('user') ?? '{}').access_token);
    await page.request.put(`${API}feedback/${id}`, {
        data: { admin_notes: '<p><b>tärkeä</b><script>window.__pwned=2</script></p>' }, headers: { Authorization: `Bearer ${token}` },
    });
    await page.reload();
    await expect(view(page).locator('.ql-editor b, .ql-editor strong').first()).toHaveText('tärkeä', { timeout: 20000 });
    expect(await page.evaluate(() => (window as unknown as { __pwned?: number }).__pwned)).toBeUndefined();
});

test('Poista henkilötiedot removes the email and pictures; Poista viesti removes the message', async ({ adminPage: page }) => {
    const sent = await visitorSends(page, `Poisto-testi ${stamp()}`, { email: 'poista@example.fi' });
    const up = await page.request.post(`${API}feedback/${sent.id}/images`, {
        multipart: { file: { name: 'k.png', mimeType: 'image/png', buffer: tinyPng() } },
        headers: { 'X-Upload-Token': sent.upload_token!, 'X-Real-IP': freshIp() },
    });
    expect(up.status()).toBe(201);
    await openTool(page, `&tila=kaikki&viesti=${sent.id}`);
    await expect(view(page).locator('.fba-pics img')).toHaveCount(1);
    // the picture really loads from the image server (I-6), not just an <img> element
    await expect.poll(() => view(page).locator('.fba-pics img').evaluate(i => (i as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await view(page).getByRole('button', { name: 'Poista henkilötiedot' }).click();
    await page.getByRole('dialog', { name: 'Varmistus' }).getByRole('button', { name: 'Poista' }).click();
    await expect(view(page)).toContainText('ei sähköpostia');
    await expect(view(page).locator('.fba-pics img')).toHaveCount(0);
    await expect(view(page)).toContainText('Henkilötiedot poistettu');
    await view(page).getByRole('button', { name: 'Poista viesti' }).click();
    await page.getByRole('dialog', { name: 'Varmistus' }).getByRole('button', { name: 'Poista' }).click();
    await expect(row(page, sent.id)).toHaveCount(0);
    await expect(page).not.toHaveURL(/viesti=/);
});

test('the tool and the menu show the unread count; the tool has no accessibility violations, light and dark', async ({ adminPage: page }) => {
    await visitorSends(page, `Laskuri-testi ${stamp()}`);
    await openTool(page);
    await expect(page.getByRole('navigation', { name: 'Työkalut' }).getByRole('button').first()).toContainText(/Palaute\s*\d+/);
    await expect(page.getByRole('menuitem', { name: /^Ylläpito \(\d+\)/ })).toBeVisible();
    await page.locator('[data-feedback] button').first().click();
    await expect(view(page)).toBeVisible();
    await expectAccessible(page, { include: '.usr-tool' });
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.reload();
    await expect(view(page)).toBeVisible({ timeout: 20000 });
    await expectAccessible(page, { include: '.usr-tool' });
});

test('a non-admin gets no Palaute tool', async ({ userPage: page }) => {
    await page.goto('/faq');
    await page.evaluate(() => localStorage.setItem('suomisf.adminPageVersion', 'uusi'));
    await page.goto('/admin?tyokalu=palaute');
    await expect(page.getByText('Sivu on vain ylläpitäjille.')).toBeVisible({ timeout: 20000 });
    await expect(page.locator('.fba-view')).toHaveCount(0);
});
