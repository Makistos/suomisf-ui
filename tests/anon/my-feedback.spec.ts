import { test, expect } from '../fixtures/guard';

test('Omat viestit asks a visitor to sign in', async ({ page }) => {
    await page.goto('/omat-viestit');
    await expect(page.getByText('Kirjaudu sisään nähdäksesi omat viestisi.')).toBeVisible({ timeout: 20000 });
    await expect(page.getByRole('link', { name: 'Kirjaudu sisään' })).toBeVisible();
});
