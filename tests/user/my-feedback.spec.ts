import { test, expect } from '../fixtures/auth';
import { apiAs, asAdmin, tinyPng } from '../feedback-helpers';

// Omat viestit: a signed-in user's messages and the admins' replies, in the site (feedback.md 2).
test('a reply shows as a count in the user menu, opening it clears the count, and the user answers with a picture', async ({ userPage: page }) => {
    await page.goto('/faq');
    const text = `Omat viestit -testi ${Date.now()}: kansi on väärä.`;
    const sent = await apiAs(page, 'POST', 'feedback', { kind: 'data', text, website: '' });
    expect(sent.status()).toBe(201);
    const { id } = await sent.json();

    await page.goto('/omat-viestit');
    const row = page.locator(`[data-feedback="${id}"]`);
    await expect(row.getByRole('link')).toHaveText(text, { timeout: 20000 });
    await expect(row).toContainText('Odottaa');

    expect((await asAdmin(page, 'POST', `feedback/${id}/entries`, { text: 'Kiitos, korjasimme kannen.' })).status()).toBe(201);
    expect((await asAdmin(page, 'PUT', `feedback/${id}`, { admin_notes: '<p>SISÄINEN-HUOMIO</p>' })).status()).toBe(200);
    // other specs may leave replies for the same Test User: compare the count before and after opening, not an exact number
    const countIn = async () => {
        await page.getByRole('menuitem', { name: /Test User/ }).click();
        const label = (await page.getByRole('menuitem', { name: /^Omat viestit/ }).innerText()).trim();
        await page.keyboard.press('Escape');
        return Number(label.match(/\((\d+)\)/)?.[1] ?? 0);
    };
    await page.reload();
    await expect.poll(countIn, { timeout: 20000 }).toBeGreaterThanOrEqual(1);
    const before = await countIn();
    await expect(page.locator(`[data-feedback="${id}"]`)).toContainText('uusi vastaus');

    const opened = page.waitForResponse(r => r.url().endsWith(`/api/feedback/mine/${id}`));
    await page.locator(`[data-feedback="${id}"]`).getByRole('link').click();
    const body = await (await opened).json();
    expect(JSON.stringify(body)).not.toContain('SISÄINEN-HUOMIO');
    await expect(page).toHaveURL(new RegExp(`viesti=${id}`));
    await expect(page.getByText('Ylläpito (Test Admin)')).toBeVisible();
    await expect(page.getByText('Kiitos, korjasimme kannen.')).toBeVisible();
    await expect(page.getByText('SISÄINEN-HUOMIO')).toHaveCount(0);
    await expect(page.locator(`[data-feedback="${id}"]`)).toContainText('Vastattu');
    await expect(page.locator(`[data-feedback="${id}"]`)).not.toContainText('uusi vastaus');
    await expect.poll(countIn).toBe(before - 1);

    await page.route(/\/api\/feedback(\/|$)/, route => route.continue({ headers: { ...route.request().headers(), 'x-real-ip': '198.18.254.9' } }));
    await page.getByLabel('Vastaa').fill('Hienoa, kiitos paljon!');
    await page.locator('.fbm-reply input[type="file"]').setInputFiles([{ name: 'oma.png', mimeType: 'image/png', buffer: tinyPng() }]);
    await page.getByRole('button', { name: 'Lähetä vastaus' }).click();
    await expect(page.getByText('Hienoa, kiitos paljon!')).toBeVisible();
    await expect(page.locator('.fbm-entry').last().locator('img')).toHaveCount(1);
    // the picture really loads from the image server (I-6)
    await expect.poll(() => page.locator('.fbm-entry').last().locator('img').evaluate(i => (i as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await expect(page.locator(`[data-feedback="${id}"]`)).toContainText('Odottaa');
});
