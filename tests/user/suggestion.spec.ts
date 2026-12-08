import { test, expect } from '../fixtures/auth';

// Kirjaehdotukset for a logged-in user (the new page; the old wizard is behind the admins' Shift+U).
test('a logged-in user gets ten suggestions and a genre narrows them, without errors', async ({ userPage }) => {
    const errors: string[] = [];
    userPage.on('pageerror', (e) => errors.push(e.message));

    await userPage.goto('/suggestions');
    const status = userPage.locator('.sg-bar p[role="status"]');
    await expect(status).toContainText('teosta sopii', { timeout: 20000 });
    await expect(userPage.locator('.sg-cards li')).toHaveCount(10);
    const before = await status.innerText();
    await userPage.getByRole('group', { name: 'Genre', exact: true }).getByRole('button', { name: 'Science Fiction', exact: true }).click();
    await expect(userPage).toHaveURL(/genre=5/);
    await expect(status).not.toHaveText(before, { timeout: 20000 });
    expect(errors).toEqual([]);
});
