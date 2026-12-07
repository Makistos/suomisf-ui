import { test, expect } from '../fixtures/auth';
import type { Page } from '@playwright/test';

// Similar works (admins): a dialog on the current work page, a row of covers on the new one. Work 3984 has similar works
// in the test data. Every cover links to its work like the title next to it, out of the tab order (the same link twice).
const WORK = 3984;

async function open(page: Page, version: 'vanha' | 'uusi') {
    await page.goto('/faq');
    await page.evaluate(v => localStorage.setItem('suomisf.workPageVersion', v), version);
    await page.goto(`/works/${WORK}`);
}

async function coversLinkLikeTitles(page: Page, rows: string, title: string, cover: string) {
    await expect(page.locator(rows).first()).toBeVisible({ timeout: 20000 });
    let covers = 0;
    for (const row of await page.locator(rows).all()) {
        const href = await row.locator(title).getAttribute('href');
        expect(href).toMatch(/^\/works\/\d+$/);
        const link = row.locator(cover);
        if (await link.count()) {
            covers++;
            await expect(link).toHaveAttribute('href', href!);
            await expect(link).toHaveAttribute('tabindex', '-1');
        }
    }
    expect(covers).toBeGreaterThan(0);
}

test('current work page: the similar works dialog\'s covers link to their works and close the dialog', async ({ adminPage: page }) => {
    await open(page, 'vanha');
    await page.getByRole('button', { name: 'Samankaltaisia teoksia' }).click({ timeout: 20000 });
    await coversLinkLikeTitles(page, 'ul.similar-works > li', 'a.font-bold', 'a:has(> img.similar-works-cover)');
    const cover = page.locator('a:has(> img.similar-works-cover)').first();
    const href = await cover.getAttribute('href');
    await cover.click();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
    await expect(page.locator('.p-dialog')).toHaveCount(0);
});

test('new work page: the similar works row\'s covers link to their works', async ({ adminPage: page }) => {
    await open(page, 'uusi');
    await coversLinkLikeTitles(page, '.wn-sim', 'a.wn-sim-t', 'a.wn-sim-c');
    const cover = page.locator('a.wn-sim-c').first();
    const href = await cover.getAttribute('href');
    await cover.click();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
});
