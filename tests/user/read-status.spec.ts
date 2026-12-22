import { Route } from '@playwright/test';
import { test, expect } from '../fixtures/auth';

test('marking a work as read (liked) with a note shows both under the profile read tab', async ({ userPage }) => {
    // A different work than ownership.spec.ts/no-admin-ui.spec.ts use, so
    // concurrent runs across browser projects don't contend for the same page.
    await userPage.goto('/works/2');
    await expect(userPage.getByRole('progressbar')).not.toBeVisible({ timeout: 20000 });

    // in the page twice (wide aside, narrow column); one is shown
    const readControl = userPage.locator('.work-read-select:visible');
    await expect(readControl).toBeVisible();

    // Three icon-only options, named for screen readers; pick "liked".
    for (const name of ['En pitänyt', 'Ihan ok']) {
        await expect(readControl.getByRole('button', { name })).toBeVisible();
    }
    // clicking the chosen option again clears it: start unread, whatever an earlier run (another browser) left
    await userPage.waitForLoadState('networkidle');
    if (await readControl.locator('.p-highlight').count()) {
        await readControl.locator('.p-highlight').click();
        await expect(readControl.locator('.p-highlight')).toHaveCount(0);
    }
    await readControl.getByRole('button', { name: 'Pidin' }).click();
    await expect(readControl.locator('.p-highlight')).toBeVisible();

    // Choosing an opinion asks for a note, like an owned edition's condition.
    const note = `Luettu testissä ${Date.now()}`;
    const dialog = userPage.locator('.p-dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByLabel('Lisätietoja').fill(note);
    await dialog.getByRole('button', { name: 'Tallenna' }).click();
    await expect(dialog).not.toBeVisible();

    // The comment button shows the note and reopens the dialog to edit it.
    const noteButton = userPage.getByRole('button', { name: `Lisätietoja: ${note}` }).filter({ visible: true });
    await expect(noteButton).toBeVisible();
    await noteButton.click();
    await expect(dialog.getByLabel('Lisätietoja')).toHaveValue(note);
    await dialog.getByRole('button', { name: 'Tallenna' }).click();

    const userId = await userPage.evaluate(() => JSON.parse(localStorage.getItem('user') || '{}').id);
    await userPage.goto(`/users/${userId}`);
    await expect(userPage.getByRole('progressbar')).not.toBeVisible({ timeout: 20000 });
    await userPage.getByRole('tab', { name: /^Luetut/ }).click();
    await expect(userPage.getByText('Verenluovuttajan muistikirja')).toBeVisible({ timeout: 20000 });
    await expect(userPage.getByRole('cell', { name: note })).toBeVisible();
});

// Work 13: no other spec marks it.
test('a read mark that is not saved or removed says so; the note dialog keeps its text and saves both', async ({ userPage: page }) => {
    await page.goto('/works/13');
    const control = page.locator('.work-read-select:visible');
    await expect(control).toBeVisible({ timeout: 20000 });
    await page.waitForLoadState('networkidle');
    let broken = true;
    const fail = (route: Route) => (broken
        ? route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ msg: 'Tietokantavirhe.' }) }) : route.fallback());
    await page.route('**/api/works/read', fail);
    await page.route('**/api/works/13/read/*', fail);
    const failures = page.locator('.p-toast-message').filter({ hasText: 'Tallennus epäonnistui' });

    await control.getByRole('button', { name: 'En pitänyt' }).click();
    await expect(failures).toHaveCount(1);
    await expect(failures).toContainText('Tietokantavirhe.');
    await expect(control.locator('.p-highlight')).toHaveCount(0);

    // the note's save fails too: its text stays
    const dialog = page.locator('.p-dialog');
    await dialog.getByLabel('Lisätietoja').fill('Jäi kesken');
    await dialog.getByRole('button', { name: 'Tallenna' }).click();
    await expect(failures).toHaveCount(2);
    await expect(dialog.getByLabel('Lisätietoja')).toHaveValue('Jäi kesken');

    // saving again saves the chosen opinion with the note
    broken = false;
    const saved = page.waitForResponse(r => r.url().endsWith('/api/works/read') && r.status() === 200);
    await dialog.getByRole('button', { name: 'Tallenna' }).click();
    expect((await saved).request().postDataJSON()).toMatchObject({ work_id: 13, opinion: -1, description: 'Jäi kesken' });
    await expect(dialog).toHaveCount(0);
    await expect(control.getByRole('button', { name: 'En pitänyt' })).toHaveClass(/p-highlight/);

    // a mark that cannot be removed stays
    broken = true;
    await control.getByRole('button', { name: 'En pitänyt' }).click();
    await expect(failures).toHaveCount(3);
    await expect(control.locator('.p-highlight')).toHaveCount(1);
    broken = false;
    await control.getByRole('button', { name: 'En pitänyt' }).click();
    await expect(control.locator('.p-highlight')).toHaveCount(0);
});
