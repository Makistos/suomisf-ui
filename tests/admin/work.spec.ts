import { test, expect } from '../fixtures/auth';
import { Page, Locator } from '@playwright/test';
import { selectOption } from '../fixtures/dropdown';

const dialAction = (page: Page, label: string) =>
    page.locator(`a.p-speeddial-action[aria-label="${label}"]`);

// Fills the first contributor row (person + role) - the backend rejects a
// work with no contributors.
async function fillFirstContributor(page: Page, dialog: Locator, personQuery: string, roleName: string) {
    await dialog.locator('input[placeholder="Henkilö"]').first().fill(personQuery);
    await expect(page.locator('.p-autocomplete-item').first()).toBeVisible({ timeout: 10000 });
    await page.locator('.p-autocomplete-item').first().click();
    await selectOption(page, dialog.locator('.p-dropdown', { hasText: 'Rooli' }), roleName);
}

test('admin can create, edit and delete a work', async ({ adminPage }) => {
    const title = `E2E_TEST_work_${Date.now()}`;
    const editedTitle = `${title}_edited`;

    // Any existing work page has the admin SpeedDial with "Uusi teos"
    await adminPage.goto('/works/1');
    await expect(adminPage.getByRole('progressbar')).not.toBeVisible({ timeout: 20000 });

    await adminPage.locator('.fixed-dial .p-speeddial-button').click();
    await dialAction(adminPage, 'Uusi teos').click();

    const createDialog = adminPage.getByRole('dialog').filter({ hasText: 'Uusi teos' });
    await createDialog.locator('input[name="title"]').fill(title);
    // FormInputNumber puts the id on the wrapping span, not the actual input.
    await createDialog.locator('input#pubyear').fill('2024');
    // the work type is a choice in view (forms.md step 3)
    await createDialog.getByRole('group', { name: 'Tyyppi', exact: true }).getByRole('button', { name: 'Romaani' }).click();
    await fillFirstContributor(adminPage, createDialog, 'Verne', 'Kirjoittaja');
    await createDialog.getByRole('button', { name: 'Lisää teos' }).click();
    await expect(adminPage.locator('.p-toast-message', { hasText: 'Teos lisätty' })).toBeVisible({ timeout: 20000 });

    // A successful create navigates to /works/<new id>
    await expect(adminPage.getByRole('heading', { name: title })).toBeVisible({ timeout: 20000 });

    // Edit
    await adminPage.locator('.fixed-dial .p-speeddial-button').click();
    await dialAction(adminPage, 'Muokkaa').click();
    const editDialog = adminPage.getByRole('dialog').filter({ hasText: 'Muokkaa teosta' });
    await editDialog.locator('input[name="title"]').fill(editedTitle);
    await editDialog.getByRole('button', { name: 'Tallenna' }).click();
    await expect(adminPage.getByRole('heading', { name: editedTitle })).toBeVisible({ timeout: 20000 });

    // Delete
    await adminPage.locator('.fixed-dial .p-speeddial-button').click();
    await dialAction(adminPage, 'Poista').click();
    await adminPage.getByRole('button', { name: 'Kyllä' }).click();
    await expect(adminPage.getByText('Teos poistettu')).toBeVisible({ timeout: 20000 });
    await expect(adminPage.getByRole('heading', { name: editedTitle })).not.toBeVisible();
});
