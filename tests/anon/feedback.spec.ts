import { test, expect } from '../fixtures/guard';
import { expectAccessible } from '../fixtures/axe';
import { openFeedback, ownAddress, tinyPng } from '../feedback-helpers';

// Palaute: a visitor sends a message to the admins (docs/ui-redesign/pages/feedback.md).
const WORK = 3984; // Pimeyden vasen käsi

test('on a work page the message is about that page; it is sent with the page', async ({ page }) => {
    await ownAddress(page);
    await page.goto(`/works/${WORK}`);
    await expect(page).toHaveTitle(/Pimeyden vasen käsi/, { timeout: 20000 });
    const dialog = await openFeedback(page);
    const about = dialog.getByRole('checkbox', { name: /Koskee tätä sivua/ });
    await expect(about).toBeChecked();
    await expect(dialog.getByText(/Pimeyden vasen käsi/)).toBeVisible();
    // page title only, no "(teos)" kind after it
    await expect(about).toHaveAccessibleName('Koskee tätä sivua: Pimeyden vasen käsi');
    // the data kind is preselected on a data page
    await expect(dialog.getByRole('button', { name: 'Virhe tai puute tiedoissa' })).toHaveAttribute('aria-pressed', 'true');
    await dialog.getByLabel('Viesti').fill('WSOY:n 1976 painoksen kansikuva on väärä.');
    await dialog.getByLabel('Sähköposti').fill('lukija@example.fi');
    const sent = page.waitForRequest(r => r.url().endsWith('/api/feedback') && r.method() === 'POST');
    await page.getByRole('button', { name: 'Lähetä' }).click();
    const body = (await sent).postDataJSON();
    expect(body).toMatchObject({ kind: 'data', page_kind: 'work', page_id: WORK, page_url: `/works/${WORK}`, website: '' });
    expect(body.page_title).toContain('Pimeyden vasen käsi');
    await expect(page.getByText('Kiitos! Viesti on lähetetty ylläpidolle.')).toBeVisible();
    await expect(dialog).toBeHidden();
});

test('off a data page there is no page box; unticking it sends no page', async ({ page }) => {
    await ownAddress(page);
    await page.goto('/bookindex');
    let dialog = await openFeedback(page);
    await expect(dialog.getByRole('checkbox', { name: /Koskee tätä sivua/ })).toHaveCount(0);
    await page.keyboard.press('Escape');
    await page.goto(`/works/${WORK}`);
    await expect(page).toHaveTitle(/Pimeyden vasen käsi/, { timeout: 20000 });
    dialog = await openFeedback(page);
    await dialog.getByRole('checkbox', { name: /Koskee tätä sivua/ }).click();
    await dialog.getByRole('button', { name: 'Muu palaute' }).click();
    await dialog.getByLabel('Viesti').fill('Hieno sivusto, kiitos kovasti!');
    const sent = page.waitForRequest(r => r.url().endsWith('/api/feedback') && r.method() === 'POST');
    await page.getByRole('button', { name: 'Lähetä' }).click();
    const body = (await sent).postDataJSON();
    expect(body.kind).toBe('other');
    expect(body.page_kind).toBeUndefined();
});

test('a picture goes with the message; a failed picture keeps the message sent and names the picture', async ({ page }) => {
    await ownAddress(page);
    await page.goto('/bookindex');
    const dialog = await openFeedback(page);
    await dialog.getByRole('button', { name: 'Bugi sivustossa' }).click();
    await dialog.getByLabel('Viesti').fill('Haku jumittaa puhelimella aina.');
    await dialog.locator('input[type="file"]').setInputFiles([
        { name: 'kuva1.png', mimeType: 'image/png', buffer: tinyPng() },
        { name: 'kuva2.png', mimeType: 'image/png', buffer: tinyPng() },
    ]);
    await expect(dialog.getByRole('img', { name: 'kuva1.png' })).toBeVisible();
    // every picture control: remove one
    await dialog.getByRole('button', { name: 'Poista kuva kuva2.png' }).click();
    await expect(dialog.getByRole('img', { name: 'kuva2.png' })).toHaveCount(0);
    await dialog.locator('input[type="file"]').setInputFiles([{ name: 'rikki.png', mimeType: 'image/png', buffer: tinyPng() }]);
    let uploads = 0;
    await page.route(/\/api\/feedback\/\d+\/images$/, async route => {
        uploads += 1;
        // uploads go one at a time, in order; a multipart body with a file can't be read here, so the second (rikki.png) fails by count
        if (uploads === 2) {
            await route.fulfill({ status: 500, contentType: 'application/json', body: '{"msg":"Kuvan tallennus epäonnistui."}' });
        } else {
            await route.continue({ headers: { ...route.request().headers(), 'x-real-ip': '198.18.255.1' } });
        }
    });
    await page.getByRole('button', { name: 'Lähetä' }).click();
    // the server's reason is named too
    await expect(page.getByText(/Viesti on lähetetty, mutta kuvaa rikki\.png ei saatu lähetettyä: Kuvan tallennus epäonnistui\./)).toBeVisible({ timeout: 10000 });
    await expect(dialog).toBeHidden();
    expect(uploads).toBe(2);
});

test('over the send limit the reason shows and the text stays', async ({ page }) => {
    await page.route(/\/api\/feedback$/, route => route.request().method() === 'POST'
        ? route.fulfill({ status: 429, contentType: 'application/json',
            body: JSON.stringify({ msg: 'Olet lähettänyt monta viestiä lyhyessä ajassa. Yritä myöhemmin uudelleen.' }) })
        : route.continue());
    await page.goto('/bookindex');
    const dialog = await openFeedback(page);
    await dialog.getByRole('button', { name: 'Muu palaute' }).click();
    await dialog.getByLabel('Viesti').fill('Tämä viesti jää talteen.');
    await page.getByRole('button', { name: 'Lähetä' }).click();
    await expect(dialog.getByRole('alert')).toContainText('Olet lähettänyt monta viestiä lyhyessä ajassa.');
    await expect(dialog.getByLabel('Viesti')).toHaveValue('Tämä viesti jää talteen.');
});

test('a too short message and no kind are caught before sending', async ({ page }) => {
    await page.goto('/bookindex');
    const dialog = await openFeedback(page);
    let posted = false;
    await page.route(/\/api\/feedback$/, route => { posted = true; return route.continue(); });
    await dialog.getByLabel('Viesti').fill('Lyhyt');
    await page.getByRole('button', { name: 'Lähetä' }).click();
    await expect(dialog.getByText('Valitse aihe.')).toBeVisible();
    await expect(dialog.getByText('Kirjoita vähintään 10 merkkiä.')).toBeVisible();
    expect(posted).toBe(false);
    // the bot trap is not reachable, and nothing names it like a field autofill fills (Chrome filled one named "website")
    const trap = dialog.locator('.fb-trap input');
    await expect(trap).toHaveAttribute('tabindex', '-1');
    for (const attr of ['name', 'id', 'autocomplete']) {
        expect(await trap.getAttribute(attr) ?? '').not.toMatch(/web|url|site|home|sivu|mail|name|tel/i);
    }
    await expect(trap).toHaveAttribute('data-bwignore', 'true');
    await expect(trap).toHaveAttribute('data-lpignore', 'true');
    await expect(trap).toHaveAttribute('data-1p-ignore', 'true');
    expect(await dialog.locator('.fb-trap label').innerText()).not.toMatch(/web|url|site|home|sivu/i);
});

test('a message the server didn\'t save gets no picture uploads', async ({ page }) => {
    await page.route(/\/api\/feedback$/, route => route.request().method() === 'POST'
        ? route.fulfill({ status: 201, contentType: 'application/json', body: '{"id": 0, "upload_token": null}' })
        : route.continue());
    let uploads = 0;
    await page.route(/\/api\/feedback\/\d+\/images$/, route => { uploads += 1; return route.continue(); });
    await page.goto('/bookindex');
    const dialog = await openFeedback(page);
    await dialog.getByRole('button', { name: 'Muu palaute' }).click();
    await dialog.getByLabel('Viesti').fill('Viesti, jota ei tallennettu.');
    await dialog.locator('input[type="file"]').setInputFiles([{ name: 'k.png', mimeType: 'image/png', buffer: tinyPng() }]);
    await page.getByRole('button', { name: 'Lähetä' }).click();
    await expect(dialog).toBeHidden();
    expect(uploads).toBe(0);
});

test('the dialog has no accessibility violations, light and dark, and fits a phone', async ({ page }) => {
    await page.goto(`/works/${WORK}`);
    await expect(page).toHaveTitle(/Pimeyden vasen käsi/, { timeout: 20000 });
    await openFeedback(page);
    await expectAccessible(page, { include: '.p-dialog' });
    await page.keyboard.press('Escape');
    await page.emulateMedia({ colorScheme: 'dark' });
    await openFeedback(page);
    await expectAccessible(page, { include: '.p-dialog' });
    await page.keyboard.press('Escape');
    await page.setViewportSize({ width: 390, height: 800 });
    const dialog = await openFeedback(page);
    // full screen once the opening animation (a scale) has ended
    await expect.poll(async () => (await dialog.boundingBox())!.width).toBeGreaterThanOrEqual(380);
});
