import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';

// The new issue page (docs/ui-redesign/pages/magazines.md, identity style) under trial. Tähtivaeltaja 2 / 2000 = 767.
const ISSUE = 767;
const newPage = (page: Page) => page.locator('[data-issue-page="uusi"]');

async function openNew(page: Page, id = ISSUE) {
    const response = page.waitForResponse(r => new URL(r.url()).pathname.endsWith(`/api/issues/${id}`)).then(r => r.json());
    await page.goto('/faq');
    await page.evaluate(() => localStorage.setItem('suomisf.issuePageVersion', 'uusi'));
    await page.goto(`/issues/${id}`);
    await expect(newPage(page).locator('h1')).toBeVisible({ timeout: 20000 });
    return response;
}

test('the switch button and Shift+U swap the issue page', async ({ adminPage: page }) => {
    await page.goto(`/issues/${ISSUE}`);
    const toggle = page.getByTestId('page-version');
    await expect(toggle).toHaveText('Uusi numerosivu', { timeout: 20000 });
    await toggle.click();
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
    await page.keyboard.press('Shift+KeyU');
    await expect(page.locator('main.issue-page h1')).toBeVisible({ timeout: 20000 });
});

test('header: linked magazine above the number, labelled editor and cover artist, pages and size, crumbs', async ({ adminPage: page }) => {
    const data = await openNew(page);
    await expect(newPage(page).locator('h1')).toHaveText('2 / 2000');
    await expect(page.locator('.mg-mag')).toHaveAttribute('href', `/magazines/${data.magazine.id}`);
    const crumbs = page.getByRole('navigation', { name: 'Murupolku' });
    await expect(crumbs.getByRole('link', { name: 'Tähtivaeltaja' })).toHaveAttribute('href', `/magazines/${data.magazine.id}`);
    const editor = data.contributors.find((c: { role: { id: number } }) => c.role.id === 7);
    const cover = data.contributors.find((c: { role: { id: number } }) => c.role.id === 4);
    const dl = page.locator('.mg-dl');
    await expect(dl.locator('dt', { hasText: 'Päätoimittaja' }).locator('+ dd').getByRole('link')).toHaveAttribute('href', `/people/${editor.person.id}`);
    await expect(dl.locator('dt', { hasText: 'Kansikuva' }).locator('+ dd')).toHaveText(cover.person.alt_name);
    await expect(dl.locator('dt', { hasText: 'Sivuja' }).locator('+ dd')).toHaveText(`${data.pages}, ${data.size.name}`);
    await expect(page.getByRole('img', { name: /Tähtivaeltaja 2 \/ 2000, kansikuva/ }).first()).toBeVisible();
});

test('named previous and next, and all issues', async ({ adminPage: page }) => {
    const data = await openNew(page);
    const nav = page.getByRole('navigation', { name: 'Numerot' });
    await expect(nav.locator('a[rel="prev"]')).toContainText('1 / 2000');
    await expect(nav.locator('a[rel="prev"]')).toHaveAttribute('href', `/issues/${data.prev}`);
    await expect(nav.locator('a[rel="next"]')).toContainText('3 / 2000');
    await expect(nav.getByRole('link', { name: 'Kaikki numerot' })).toHaveAttribute('href', `/magazines/${data.magazine.id}`);
    await nav.locator('a[rel="next"]').click();
    await expect(newPage(page).locator('h1')).toHaveText('3 / 2000', { timeout: 20000 });
});

test('contents grouped by type in tables with the same columns; every title, writer and translator a link', async ({ adminPage: page }) => {
    const data = await openNew(page);
    await expect(page.locator('#mg-contents-h small')).toHaveText(String(data.stories.length));
    const groups = page.locator('.mg-group');
    await expect(groups).toHaveText(['Novellit2', 'Artikkelit3']);
    const tables = page.locator('.mg-ctable');
    await expect(tables).toHaveCount(2);
    const widths = await tables.evaluateAll(ts => ts.map(t => [...t.querySelectorAll('th')].map(th => Math.round(th.getBoundingClientRect().width))));
    expect(widths[0]).toEqual(widths[1]);
    const first = tables.first().locator('tbody tr').first();
    await expect(first.locator('a.mg-st')).toHaveAttribute('href', /\/shorts\/\d+$/);
    await expect(first.locator('.mg-c2 a')).toHaveAttribute('href', /\/people\/\d+$/);
    await expect(first.locator('.mg-c3 a')).toHaveAttribute('href', /\/people\/\d+$/);
    await expect(first.locator('small i')).toContainText('The Saddle Point Sequence');
});

test('contents in the magazine order: one table in the saved order with each type, kept in the URL', async ({ adminPage: page }) => {
    const data = await openNew(page);
    const view = page.getByRole('group', { name: 'Sisällön järjestys' });
    await expect(view.getByRole('button', { name: 'Tyypeittäin' })).toHaveAttribute('aria-pressed', 'true');
    await view.getByRole('button', { name: 'Lehden järjestys' }).click();
    await expect(page).toHaveURL(/[?&]jarjestys=lehti/);
    await expect(page.locator('.mg-group')).toHaveCount(0);
    await expect(page.locator('.mg-ctable')).toHaveCount(1);
    const rows = page.locator('.mg-ctable tbody tr');
    const ids = await rows.locator('a.mg-st').evaluateAll(as => as.map(a => Number(a.getAttribute('href')!.split('/').pop())));
    expect(ids).toEqual(data.stories.map((s: { id: number }) => s.id));
    await expect(rows.locator('.mg-type')).toHaveText(data.stories.map((s: { type: { name: string } }) => s.type.name));
    await page.reload();
    await expect(page.locator('.mg-ctable')).toHaveCount(1, { timeout: 20000 });
    await expect(view.getByRole('button', { name: 'Lehden järjestys' })).toHaveAttribute('aria-pressed', 'true');
    await view.getByRole('button', { name: 'Tyypeittäin' }).click();
    await expect(page).not.toHaveURL(/jarjestys/);
    await expect(page.locator('.mg-group')).toHaveText(['Novellit2', 'Artikkelit3']);
});

test('admin tools open the issue form and the contents editor', async ({ adminPage: page }) => {
    await openNew(page);
    const dial = page.locator('.fixed-dial');
    await dial.locator('button.p-speeddial-button').click();
    await dial.getByRole('menuitem', { name: 'Muokkaa' }).click();
    await expect(page.getByRole('dialog', { name: 'Muokkaa numeroa' })).toBeVisible();
    await page.keyboard.press('Escape');
    await dial.locator('button.p-speeddial-button').click();
    await dial.getByRole('menuitem', { name: 'Artikkelit ja novellit' }).click();
    await expect(page.getByRole('dialog', { name: /^Artikkelit ja novellit/ })).toBeVisible();
});

test('an unknown issue says so; on a phone it fits; no accessibility violations', async ({ adminPage: page }) => {
    await openNew(page);
    const [site, own] = await page.evaluate(() => [
        getComputedStyle(document.body).backgroundColor,
        getComputedStyle(document.querySelector('[data-issue-page="uusi"]')!).backgroundColor,
    ]);
    expect(own).toBe(site);
    await page.waitForLoadState('networkidle');
    await expectAccessible(page, { include: '[data-issue-page="uusi"]' });
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await page.goto('/issues/99999999');
    await expect(page.getByText('Numeroa ei löytynyt')).toBeVisible({ timeout: 20000 });
});
