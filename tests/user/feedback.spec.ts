import { test, expect } from '../fixtures/auth';
import { openFeedback, ownAddress } from '../feedback-helpers';

// Palaute for a signed-in user: the account's email is filled in; replies come to Omat viestit.
test('a signed-in user gets their email filled in and the Omat viestit hint', async ({ userPage: page }) => {
    await ownAddress(page);
    await page.goto('/bookindex');
    const dialog = await openFeedback(page);
    await expect(dialog.getByLabel('Sähköposti')).toHaveValue('test-user-e2e@example.invalid', { timeout: 10000 });
    await expect(dialog.getByText(/Omiin viesteihin/)).toBeVisible();
    await dialog.getByRole('button', { name: 'Muu palaute' }).click();
    await dialog.getByLabel('Viesti').fill('Kirjautuneen käyttäjän viesti.');
    await page.getByRole('button', { name: 'Lähetä' }).click();
    await expect(page.getByText('Kiitos! Viesti on lähetetty ylläpidolle. Vastaus tulee Omiin viesteihin.')).toBeVisible();
});
