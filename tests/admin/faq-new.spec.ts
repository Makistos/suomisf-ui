import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';

// Tietoja sivustosta in the identity style, under trial (docs/ui-redesign/pages/misc.md 5–6).
const newPage = (page: Page) => page.locator('[data-faq-page="uusi"]');

async function openNew(page: Page, url = '/faq') {
    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('suomisf.faqPageVersion', 'uusi'));
    await page.goto(url);
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
}

test('the switch button and Shift+U swap the FAQ page', async ({ adminPage: page }) => {
    await page.goto('/faq');
    const toggle = page.getByTestId('page-version');
    await expect(toggle).toHaveText('Uusi tietosivu', { timeout: 20000 });
    await toggle.click();
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
    await expect(page.getByRole('heading', { name: 'Tietoja sivustosta', level: 1 })).toBeVisible();
    await page.keyboard.press('Shift+KeyU');
    await expect(page.getByRole('heading', { name: 'UKK' })).toBeVisible({ timeout: 20000 });
});

test('every question in the list links to its answer, and every answer has text', async ({ adminPage: page }) => {
    await openNew(page);
    const links = page.getByRole('navigation', { name: 'Kysymykset' }).getByRole('link');
    await expect(links).toHaveCount(7);
    for (const link of await links.all()) {
        const id = (await link.getAttribute('href'))!.slice(1);
        const answer = page.locator(`section#${id}`);
        await expect(answer.getByRole('heading', { level: 2 })).toContainText(await link.innerText());
        expect((await answer.innerText()).length).toBeGreaterThan((await link.innerText()).length + 30);
    }
    await expect(page.locator('section#sivusto')).toContainText('Suomenkielisen spekulatiivisen fiktion bibliografia');
    // the term pairs are definitions
    await expect(page.locator('section#laitos dt')).toHaveText(['Painos', 'Laitos']);
});

test('/faq#laitos opens at that answer and the list marks it; a question in the list jumps to its answer', async ({ adminPage: page }) => {
    await openNew(page, '/faq#laitos');
    await expect(page.locator('#laitos-q')).toBeInViewport({ timeout: 20000 });
    const toc = page.getByRole('navigation', { name: 'Kysymykset' });
    await expect(toc.locator('[aria-current="location"]')).toHaveText('Mitä eroa on laitoksella ja painoksella?');
    await toc.getByRole('link', { name: 'Mistä sivuston tiedot tulevat?' }).click();
    await expect(page).toHaveURL(/#lahteet$/);
    await expect(page.locator('#lahteet-q')).toBeInViewport();
    await expect(toc.locator('[aria-current="location"]')).toHaveText('Mistä sivuston tiedot tulevat?');
});

test('on a phone the page fits; no accessibility violations', async ({ adminPage: page }) => {
    await openNew(page);
    await expectAccessible(page, { include: '[data-faq-page="uusi"]' });
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});
