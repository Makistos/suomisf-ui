import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';

// The work card: a hover popup next to a cover (docs/ui-redesign/pages/work-popup.md, issue #102).
const cardEl = (page: Page) => page.locator('.wc');
const covers = (page: Page) => page.locator('.sg-cards .sg-cover');
const titles = (page: Page) => page.locator('.sg-cards .sg-t');

async function openSuggestions(page: Page) {
    await page.goto('/faq');
    await page.evaluate(() => localStorage.setItem('suomisf.suggestionPageVersion', 'uusi'));
    await page.goto('/suggestions');
    await expect(page.locator('[data-suggestion-page="uusi"]')).toBeVisible({ timeout: 20000 });
    await expect(covers(page)).toHaveCount(10, { timeout: 20000 });
}
const workId = async (page: Page, i: number) => Number((await titles(page).nth(i).getAttribute('href'))!.split('/').pop());

test.describe('on Kirjaehdotukset', () => {
    test('hovering a cover opens the card with the work\'s facts; it stays on the card and closes after leaving', async ({ adminPage: page }) => {
        await openSuggestions(page);
        const id = await workId(page, 0);
        const reply = page.waitForResponse(r => new URL(r.url()).pathname === `/api/works/${id}`);
        await covers(page).first().hover();
        await expect(cardEl(page)).toBeVisible({ timeout: 2000 });
        const work = await (await reply).json();
        await expect(cardEl(page).locator('.wc-t')).toHaveText(work.title);
        await expect(cardEl(page).locator('a.wc-open')).toHaveAttribute('href', `/works/${id}`);
        if (work.orig_title && work.orig_title !== work.title) await expect(cardEl(page).locator('.wc-orig')).toContainText(work.orig_title);
        // onto the card: still open, its links work
        await cardEl(page).hover();
        await page.waitForTimeout(400);
        await expect(cardEl(page)).toBeVisible();
        const author = cardEl(page).locator('.wc-by a').first();
        if (await author.count()) await expect(author).toHaveAttribute('href', /^\/people\/\d+$/);
        // away from both: closes
        await page.locator('.sg-bar h2').hover();
        await expect(cardEl(page)).toHaveCount(0);
    });

    test('Esc closes the card; passing quickly over covers opens nothing', async ({ adminPage: page }) => {
        await openSuggestions(page);
        await covers(page).nth(1).hover();
        await expect(cardEl(page)).toBeVisible({ timeout: 2000 });
        await page.keyboard.press('Escape');
        await expect(cardEl(page)).toHaveCount(0);
        for (let i = 2; i < 5; i++) await covers(page).nth(i).hover();
        await page.locator('.sg-bar h2').hover();
        await page.waitForTimeout(500);
        await expect(cardEl(page)).toHaveCount(0);
    });

    test('keyboard focus on a title opens its card; clicking the title opens the work page', async ({ adminPage: page }) => {
        await openSuggestions(page);
        const id = await workId(page, 0);
        await titles(page).first().focus();
        await expect(cardEl(page)).toBeVisible({ timeout: 2000 });
        await titles(page).first().click();
        await expect(page).toHaveURL(new RegExp(`/works/${id}$`));
    });

    test('near the right edge the card opens to the left of the cover', async ({ adminPage: page }) => {
        await page.setViewportSize({ width: 1100, height: 900 });
        await openSuggestions(page);
        const boxes = await covers(page).evaluateAll(els => els.map(e => e.getBoundingClientRect()).map(r => ({ x: r.x, y: r.y })));
        const firstRow = boxes.filter(b => Math.abs(b.y - boxes[0].y) < 2);
        const last = boxes.indexOf(firstRow[firstRow.length - 1]);
        await covers(page).nth(last).hover();
        await expect(cardEl(page)).toBeVisible({ timeout: 2000 });
        const cardBox = (await cardEl(page).boundingBox())!;
        expect(cardBox.x + cardBox.width).toBeLessThan(firstRow[firstRow.length - 1].x);
        expect(cardBox.x).toBeGreaterThanOrEqual(0);
    });

    test('a failed request says so and keeps the link; a sparse work leaves rows out', async ({ adminPage: page }) => {
        await openSuggestions(page);
        await page.route('**/api/works/*', route => route.fulfill({ status: 500, contentType: 'application/json', body: '{"msg":"virhe"}' }));
        await covers(page).nth(2).hover();
        await expect(cardEl(page)).toContainText('Tietoja ei saatu haettua.', { timeout: 5000 });
        await expect(cardEl(page).locator('a.wc-open')).toBeVisible();
        await page.keyboard.press('Escape');
        await page.unroute('**/api/works/*');
        await page.route('**/api/works/*', async route => {
            const response = await route.fetch();
            const body = await response.json();
            await route.fulfill({ response, json: { ...body, description: null, awards: [], bookseries: null } });
        });
        await covers(page).nth(3).hover();
        await expect(cardEl(page).locator('.wc-foot')).toBeVisible({ timeout: 5000 });
        await expect(cardEl(page).locator('.wc-t')).toBeVisible();
        await expect(cardEl(page).locator('.wc-desc')).toHaveCount(0);
        await expect(cardEl(page)).not.toContainText('Palkittu');
        // a reply still in the route would otherwise fail after the test ends
        await page.unrouteAll({ behavior: 'ignoreErrors' });
    });

    test('a description of several paragraphs keeps them apart', async ({ adminPage: page }) => {
        await openSuggestions(page);
        await page.route('**/api/works/*', async route => {
            const response = await route.fetch();
            const body = await response.json();
            await route.fulfill({ response, json: { ...body, description: '<p>Ensimmäinen kappale loppuu.</p><p>Toinen alkaa.</p>' } });
        });
        await covers(page).first().hover();
        const desc = cardEl(page).locator('.wc-desc');
        await expect(desc).toBeVisible({ timeout: 5000 });
        // innerText reports a break between <p>s even when they render glued together; measure what the reader sees instead:
        // the second paragraph starts on a new line, or at least a space's width after the first one ends
        const gap = await desc.evaluate(el => {
            const [a, b] = [...el.querySelectorAll('p')].map(p => p.firstChild as Text);
            const r = document.createRange();
            r.setStart(a, a.length - 1); r.setEnd(a, a.length);
            const end = r.getBoundingClientRect();
            r.setStart(b, 0); r.setEnd(b, 1);
            const start = r.getBoundingClientRect();
            return start.top > end.top + 2 ? 99 : start.left - end.right;
        });
        expect(gap).toBeGreaterThanOrEqual(2);
        await page.unrouteAll({ behavior: 'ignoreErrors' });
    });

    test('the open card has no accessibility violations, light and dark', async ({ adminPage: page }) => {
        await openSuggestions(page);
        await covers(page).first().hover();
        await expect(cardEl(page).locator('.wc-foot')).toBeVisible({ timeout: 5000 });
        await expect(cardEl(page)).not.toContainText('Haetaan…');
        await expectAccessible(page, { include: '.wc' });
        await page.keyboard.press('Escape');
        await page.emulateMedia({ colorScheme: 'dark' });
        await covers(page).nth(1).hover();
        await expect(cardEl(page)).not.toContainText('Haetaan…', { timeout: 5000 });
        await expectAccessible(page, { include: '.wc' });
    });
});

test.describe('on a touch screen', () => {
    test.use({ hasTouch: true, viewport: { width: 400, height: 800 } });

    test('the first tap on a cover opens the card instead of the page; a tap outside closes it', async ({ adminPage: page }) => {
        await openSuggestions(page);
        const url = page.url();
        await covers(page).first().tap();
        await expect(cardEl(page)).toBeVisible({ timeout: 2000 });
        expect(page.url()).toBe(url);
        await expect(cardEl(page).getByRole('button', { name: 'Sulje' })).toBeVisible();
        await page.locator('.sg-bar h2').tap();
        await expect(cardEl(page)).toHaveCount(0);
    });
});

test.describe('in the front page\'s latest additions', () => {
    const shelfCovers = (page: Page) => page.locator('.fn-shelf .fn-cz');
    async function openFront(page: Page) {
        await page.goto('/faq');
        await page.evaluate(() => localStorage.setItem('suomisf.frontPageVersion', 'uusi'));
        const latest = page.waitForResponse(r => new URL(r.url()).pathname === '/api/frontpage/latest');
        await page.goto('/');
        await expect(page.locator('[data-front-page="uusi"]')).toBeVisible({ timeout: 20000 });
        const editions: { id: number; pubyear: number; publisher?: { name: string } | null }[] = await (await latest).json();
        await expect(shelfCovers(page)).toHaveCount(editions.length, { timeout: 20000 });
        // the parts above the shelf finish loading first, or the cover can move from under the pointer before the card opens
        await page.waitForLoadState('networkidle');
        return editions;
    }

    test('a cover opens the card naming the added printing; the title opens the printing on the work page', async ({ adminPage: page }) => {
        const editions = await openFront(page);
        // the latest list has no publisher; the card names it from the work's own reply ("Julkaistu: 2007" read as the date added)
        const reply = page.waitForResponse(r => /^\/api\/works\/\d+$/.test(new URL(r.url()).pathname));
        await shelfCovers(page).first().hover();
        const work: { editions: { id: number; pubyear: number; publisher: { name: string } | null }[] } = await (await reply).json();
        const printing = work.editions.find(e => e.id === editions[0].id)!;
        // other specs may add the newest printing without a publisher: the card then names only the year
        const where = [printing.publisher?.name, printing.pubyear].filter(Boolean).join(' ');
        await expect(cardEl(page).locator('.wc-foot')).toContainText(`Julkaistu: ${where}`, { timeout: 5000 });
        await page.keyboard.press('Escape');
        await page.locator('.fn-shelf .fn-t').first().click();
        await expect(page).toHaveURL(new RegExp(`/editions/${editions[0].id}$`));
    });

    test('a printing the signed-in user owns shows Omistat', async ({ adminPage: page }) => {
        await openFront(page);
        const me = await page.evaluate(() => JSON.parse(localStorage.getItem('user')!).id);
        await page.route('**/api/works/*', async route => {
            const response = await route.fetch();
            const body = await response.json();
            body.editions = body.editions.map((e: object, i: number) => (i === 0 ? { ...e, owners: [{ id: me, name: 'Test Admin' }] } : e));
            await route.fulfill({ response, json: body });
        });
        await shelfCovers(page).nth(1).hover();
        await expect(cardEl(page).locator('.wc-foot')).toContainText('Omistat', { timeout: 5000 });
        await page.unrouteAll({ behavior: 'ignoreErrors' });
    });
});
