import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';
import { selectOption } from '../fixtures/dropdown';

const dialAction = (page: Page, label: string) =>
    page.locator(`a.p-speeddial-action[aria-label="${label}"]`);

const API = 'http://localhost:5001/api/';
// The printing saved with this marker in Muuta (misc); the printings table doesn't show misc, so its row is found by id.
const editionWith = async (page: Page, marker: string): Promise<{ id: number } | undefined> =>
    (await (await page.request.get(`${API}works/2`)).json()).editions.find((e: { misc?: string }) => e.misc === marker);
// One row per printing ("Kaikki"), so the new printing has a row of its own: tr#painos-<id>.
const rowMenu = async (page: Page, id: number, label: string) => {
    await page.locator(`#painos-${id} .wn-kebab`).click();
    await page.locator(`.p-menu li[role="menuitem"][aria-label="${label}"]`).click();
};

test('admin can create, edit and delete an edition, and the owners panel appears once someone else owns it', async ({ adminPage }) => {
    const marker = `E2E_TEST_edition_${Date.now()}`;

    await adminPage.goto('/works/2?ryhmittely=kaikki');

    // Create a new edition of this work
    await adminPage.locator('.fixed-dial .p-speeddial-button').click({ timeout: 20000 });
    await dialAction(adminPage, 'Uusi painos').click();
    const createDialog = adminPage.getByRole('dialog').filter({ hasText: 'Uusi painos' });
    await createDialog.locator('input[name="misc"]').fill(marker);
    const personInput = createDialog.locator('input[placeholder="Henkilö"]').first();
    await personInput.click();
    await personInput.type('Verne', { delay: 100 });
    await expect(adminPage.locator('.p-autocomplete-item').first()).toBeVisible({ timeout: 10000 });
    await adminPage.locator('.p-autocomplete-item').first().click();
    // Edition-level contributor roles differ from work-level ones (no
    // "Kirjoittaja"/author here - that belongs to the work, not the print run).
    await selectOption(adminPage, createDialog.locator('.p-dropdown', { hasText: 'Rooli' }), 'Kääntäjä');
    await createDialog.getByRole('button', { name: 'Lisää painos' }).click();
    await expect(adminPage.getByText('Tallentaminen onnistui')).toBeVisible({ timeout: 20000 });

    const newEdition = await editionWith(adminPage, marker);
    expect(newEdition).toBeTruthy();
    const editionId = newEdition!.id;
    await expect(adminPage.locator(`#painos-${editionId}`)).toBeVisible({ timeout: 20000 });

    // Have Test User mark this edition owned via the API, then reload as admin: the row's "Muut omistajat" button
    // only shows once someone other than the viewer owns the printing.

    const userLogin = await (await adminPage.request.post('http://localhost:5001/api/login', {
        data: { username: 'Test User', password: 'testpassword123' },
    })).json();
    await adminPage.request.put('http://localhost:5001/api/editions/owner', {
        headers: { Authorization: `Bearer ${userLogin.access_token}` },
        data: {
            edition_id: Number(editionId),
            user_id: userLogin.id,
            condition: { value: 3, id: 1, name: '' },
            description: '',
        },
    });

    await adminPage.reload();
    const row = adminPage.locator(`#painos-${editionId}`);
    await expect(row.getByRole('button', { name: 'Muut omistajat (1)' })).toBeVisible({ timeout: 20000 });

    // Edit from the row's admin menu.
    await rowMenu(adminPage, editionId, 'Muokkaa');
    const editDialog = adminPage.getByRole('dialog').filter({ hasText: 'Muokkaa painosta' });
    const editedMarker = `${marker}_edited`;
    await editDialog.locator('input[name="misc"]').fill(editedMarker);
    await editDialog.getByRole('button', { name: 'Tallenna' }).click();
    await expect(adminPage.getByText('Tallentaminen onnistui').last()).toBeVisible({ timeout: 20000 });
    await expect.poll(async () => (await editionWith(adminPage, editedMarker))?.id, { timeout: 20000 }).toBe(editionId);

    // Delete from the same menu; a ConfirmPopup asks first.
    await rowMenu(adminPage, editionId, 'Poista');
    await adminPage.locator('.p-confirm-popup').getByRole('button', { name: 'Kyllä' }).click();
    await expect(row).toHaveCount(0, { timeout: 20000 });
    expect(await editionWith(adminPage, editedMarker)).toBeUndefined();
});
