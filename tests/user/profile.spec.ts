import { readFileSync } from 'node:fs';

import { test, expect } from '../fixtures/auth';

test('profile stats and collection value load without error once a book is owned', async ({ userPage }) => {
    const errors: string[] = [];
    userPage.on('pageerror', (e) => errors.push(e.message));

    // Mark an edition owned first (a different work than ownership.spec.ts
    // uses, to avoid a parallel-run race on the same edition row)
    await userPage.goto('/works/1');
    await expect(userPage.getByRole('progressbar')).not.toBeVisible({ timeout: 20000 });
    const rating = userPage.locator('.p-rating').first();
    await rating.locator('.p-rating-item').nth(2).click();
    await userPage.getByRole('button', { name: 'Tallenna' }).click();
    await expect(userPage.locator('.p-dialog')).toHaveCount(0);

    const userId = await userPage.evaluate(() => JSON.parse(localStorage.getItem('user') || '{}').id);
    await userPage.goto(`/users/${userId}`);
    await expect(userPage.getByRole('progressbar')).not.toBeVisible({ timeout: 20000 });

    await userPage.getByRole('tab', { name: 'Tilastot' }).click();
    await expect(userPage.getByRole('heading', { name: 'Genret', exact: true })).toBeVisible({ timeout: 20000 });

    await userPage.getByRole('button', { name: 'Kokoelman arvon erittely' }).click();
    await expect(userPage.getByRole('dialog').getByText('Kokoelman arvo')).toBeVisible({ timeout: 20000 });

    expect(errors).toEqual([]);
});

test('the owner downloads each list as a PDF', async ({ userPage }) => {
    await userPage.goto('/');
    const userId = await userPage.evaluate(() => JSON.parse(localStorage.getItem('user') || '{}').id);
    for (const [tab, file] of [['kokoelma', 'owned.pdf'], ['muistilista', 'wishlist.pdf'], ['luetut', 'read.pdf']]) {
        await userPage.goto(`/users/${userId}?nakyma=${tab}`);
        const [download] = await Promise.all([
            userPage.waitForEvent('download'),
            userPage.getByRole('button', { name: 'Lataa PDF' }).click(),
        ]);
        expect(download.suggestedFilename()).toBe(file);
        expect(readFileSync(await download.path()).subarray(0, 5).toString()).toBe('%PDF-');
    }
});
