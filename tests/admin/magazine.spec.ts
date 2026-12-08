import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';
import { oldPages } from '../fixtures/new-ui-pages';

const dialAction = (page: Page, label: string) =>
    page.locator(`a.p-speeddial-action[aria-label="${label}"]`);

async function createMagazine(adminPage: Page, name: string) {
    await adminPage.goto('/magazines/6');
    await expect(adminPage.getByRole('progressbar')).not.toBeVisible({ timeout: 20000 });
    await adminPage.locator('.fixed-dial .p-speeddial-button').click();
    await dialAction(adminPage, 'Uusi lehti').click();
    const createDialog = adminPage.getByRole('dialog').filter({ hasText: 'Uusi lehti' });
    await createDialog.locator('input[name="name"]').fill(name);
    // the type is a choice in view (forms.md step 4)
    await createDialog.getByRole('group', { name: 'Tyyppi', exact: true }).getByRole('button', { name: 'Fanzine' }).click();
    await createDialog.getByRole('button', { name: 'Lisää lehti' }).click();
    // A successful create navigates to /magazines/<new id>
    await expect(adminPage.getByText(name, { exact: true })).toBeVisible({ timeout: 20000 });
}

// tests of the old pages (admins can still switch to them with Shift+U)
test.beforeEach(async ({ adminPage }) => { await oldPages(adminPage, 'magazines', 'magazine', 'issue'); });

test('admin can create a magazine and add an issue to it', async ({ adminPage }) => {
    const name = `E2E_TEST_magazine_${Date.now()}`;
    await createMagazine(adminPage, name);

    await adminPage.locator('.fixed-dial .p-speeddial-button').click();
    await dialAction(adminPage, 'Uusi numero').click();
    const issueDialog = adminPage.getByRole('dialog').filter({ hasText: 'Uusi numero' });
    await issueDialog.locator('input#number').fill('1');
    await issueDialog.locator('input[name="cover_number"]').fill('1/2026');
    await issueDialog.locator('input#count').fill('1');
    await issueDialog.locator('input#year').fill('2026');
    await issueDialog.getByRole('button', { name: 'Lisää numero' }).click();
    await expect(issueDialog).not.toBeVisible({ timeout: 20000 });
    await expect(adminPage.getByText('1 numeroa')).toBeVisible({ timeout: 20000 });

    // Not deleted afterward: a magazine with an issue genuinely can't be
    // deleted (Issue.magazine_id FK, no cascade) - the backend correctly
    // rejects it (500 "Tietokantavirhe"), it's just that the SpeedDial's
    // "Poista" has no disabled-when-has-issues check the way work-page.tsx's
    // equivalent does, so a real admin could hit this same confusing error.
});

test('admin can delete a magazine that has no issues', async ({ adminPage }) => {
    const name = `E2E_TEST_magazine_${Date.now()}`;
    await createMagazine(adminPage, name);

    const urlBeforeDelete = adminPage.url();
    await adminPage.locator('.fixed-dial .p-speeddial-button').click();
    await dialAction(adminPage, 'Poista').click();
    await adminPage.getByRole('button', { name: 'Kyllä' }).click();
    await expect(adminPage).not.toHaveURL(urlBeforeDelete, { timeout: 20000 });
    // Shown through the app-level toast, so it survives navigate(-1)
    await expect(adminPage.getByText('Lehti poistettu')).toBeVisible({ timeout: 20000 });
});

// Editing used to fail: the form sends publisher: null for a magazine
// without a publisher, which crashed PUT /api/magazines (fixed in the
// backend's update_magazine).
test('admin can edit a magazine without a publisher', async ({ adminPage }) => {
    const name = `E2E_TEST_magazine_edit_${Date.now()}`;
    const editedName = `${name}_edited`;

    await adminPage.goto('/magazines/6');
    await expect(adminPage.getByRole('progressbar')).not.toBeVisible({ timeout: 20000 });
    await adminPage.locator('.fixed-dial .p-speeddial-button').click();
    await dialAction(adminPage, 'Uusi lehti').click();
    const createDialog = adminPage.getByRole('dialog').filter({ hasText: 'Uusi lehti' });
    await createDialog.locator('input[name="name"]').fill(name);
    // the type is a choice in view (forms.md step 4)
    await createDialog.getByRole('group', { name: 'Tyyppi', exact: true }).getByRole('button', { name: 'Fanzine' }).click();
    await createDialog.getByRole('button', { name: 'Lisää lehti' }).click();
    await expect(adminPage.getByText(name, { exact: true })).toBeVisible({ timeout: 20000 });

    await adminPage.locator('.fixed-dial .p-speeddial-button').click();
    await dialAction(adminPage, 'Muokkaa').click();
    const editDialog = adminPage.getByRole('dialog').filter({ hasText: 'Muokkaa' });
    await editDialog.locator('input[name="name"]').fill(editedName);
    await editDialog.getByRole('button', { name: 'Tallenna' }).click();
    // the page heading: the closing dialog's title names the magazine too
    await expect(adminPage.getByRole('heading', { name: editedName, exact: true })).toBeVisible({ timeout: 20000 });
});
