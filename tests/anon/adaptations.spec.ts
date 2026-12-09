import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';
import { test as oldTest } from '../fixtures/old-pages';

// Sovitukset (docs/ui-redesign/pages/sovitukset.md). Data: the E2E seed in the backend's tests/scripts/setup_e2e_db.py:
// Dyyni (works 2949, 2950, 5332 of series 620) share the 1984 film and 5332 has the 2000 series; Hohto has the 1980 film
// and an IMDb-only link; Linnunradan käsikirja liftareille a 1981 series and a 2005 film; Teemestarin kirja an unread link;
// the book series Spiderwickin kronikat (375) holds the 2008 film itself (its block: tests/admin/adaptation-series.spec.ts).
// In order, in one worker: the last test changes a work's links, which would show up in the other tests' lists if they
// ran beside it (the suite is fullyParallel).
test.describe.configure({ mode: 'serial' });

const page_ = (page: Page) => page.locator('.sv');
const lines = (page: Page) => page_(page).locator('.sv-line');

async function open(page: Page, query = '') {
    await page.goto(`/sovitukset${query}`);
    await expect(page_(page).locator('.sv-count')).toBeVisible({ timeout: 20000 });
}

// Visitors' menu calls Muut "Hakemistot"; the entry is in both menus.
test('the Hakemistot menu opens Sovitukset', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('menuitem', { name: 'Hakemistot' }).click();
    await page.getByRole('menuitem', { name: 'Sovitukset' }).click();
    await expect(page).toHaveURL(/\/sovitukset$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Sovitukset' })).toBeVisible({ timeout: 20000 });
    await expect(page_(page).locator('.sv-lede')).toHaveText('Elokuvat, tv-sarjat ja kuunnelmat, jotka liittyvät bibliografian kirjoihin.');
    await expect(page).toHaveTitle(/Sovitukset/);
});

test('authors, a series block for a shared adaptation, work rows and their lines', async ({ page }) => {
    await open(page);
    // Spiderwick's block counts its eight books; Rita Hayworth (935) is the seed's story row
    await expect(page_(page).locator('.sv-count')).toHaveText('14 teosta, 1 novelli, 9 sovitusta');
    await expect(page_(page).locator('h2.sv-author')).toHaveText(
        ['Douglas Adams', 'Holly Black & Tony DiTerlizzi', 'Frank Herbert', 'Emmi Itäranta', 'Stephen King']);
    const series = page_(page).locator('.sv-series').filter({ has: page.locator('a[href="/bookseries/620"]') });
    await expect(series).toHaveCount(1);
    await expect(series.getByRole('link', { name: 'Dyyni', exact: true }).first()).toHaveAttribute('href', '/bookseries/620');
    await expect(series.locator('.sv-line')).toHaveText(/Dyyni \(Dune\)\s*·\s*David Lynch\s*·\s*1984/);
    // the links of every book: 2949 has the IMDb link too
    await expect(series.locator('.sv-line').getByRole('link')).toHaveText(['TMDb', 'IMDb']);
    // a shared-works block (no series item) lists its books and counts none in its heading (followup-1 item 2)
    await expect(series.locator('.sv-meta')).not.toContainText('teos');
    const based = series.locator('.sv-based');
    await expect(based).toContainText('Perustuu teoksiin:');
    expect(await based.getByRole('link').evaluateAll(as => as.map(a => a.getAttribute('href')))).toEqual(['/works/5332', '/works/2949', '/works/2950']);
    // 5332 keeps its own series line in a work row
    const dyyni = page_(page).locator('.sv-work').filter({ has: page.getByRole('link', { name: 'Dyyni', exact: true }) });
    await expect(dyyni.locator('.sv-line')).toHaveText([/Frank Herbertin Dyyni \(Frank Herbert's Dune\)\s*·\s*Syfy\s*·\s*2000/]);
    await expect(dyyni.getByRole('link', { name: 'Dyyni', exact: true })).toHaveAttribute('href', '/works/5332');
    // Liftari: series then film, Finnish title with the original
    const liftari = page_(page).locator('.sv-work').filter({ hasText: 'Linnunradan käsikirja liftareille 1979' });
    await expect(liftari.locator('.sv-line')).toHaveText([
        /Linnunradan käsikirja liftareille \(The Hitchhiker's Guide to the Galaxy\)\s*·\s*BBC Two\s*·\s*1981/,
        /Linnunradan käsikirja liftareille \(The Hitchhiker's Guide to the Galaxy\)\s*·\s*Garth Jennings\s*·\s*2005/,
    ]);
    // icons: TV for series, film camera for films
    await expect(liftari.locator('.sv-line').first().getByRole('img', { name: 'Tv-sarja' })).toBeVisible();
    await expect(liftari.locator('.sv-line').nth(1).getByRole('img', { name: 'Elokuva' })).toBeVisible();
});

test('an IMDb-only link and an unread link; outside links open in a new tab', async ({ page }) => {
    await open(page);
    const hohto = page_(page).locator('.sv-work').filter({ hasText: 'Hohto 1977' });
    await expect(hohto.locator('.sv-line')).toHaveText([/Hohto \(The Shining\)\s*·\s*Stanley Kubrick\s*·\s*1980/, /IMDb-linkki, ei tietoja/]);
    const imdbOnly = hohto.locator('.sv-line').nth(1).getByRole('link', { name: 'IMDb' });
    await expect(imdbOnly).toHaveAttribute('href', 'https://www.imdb.com/title/tt0118460/');
    await expect(imdbOnly).toHaveAttribute('target', '_blank');
    await expect(hohto.locator('.sv-line').first().getByRole('link')).toHaveText(['TMDb', 'IMDb']);
    const tee = page_(page).locator('.sv-work').filter({ hasText: 'Teemestarin kirja' });
    await expect(tee.locator('.sv-line')).toHaveText(/Tietoja ei ole vielä haettu/);
    await expect(page_(page).locator('.sv-credit img')).toHaveAttribute('alt', 'TMDb');
    await expect(page_(page).locator('.sv-credit')).toContainText('Tämä palvelu käyttää TMDb:n rajapintaa, mutta TMDb ei ole hyväksynyt tai sertifioinut sitä.');
});

test('every control filters, is in the URL and survives a reload', async ({ page }) => {
    await open(page);
    const chips = page_(page).getByRole('group', { name: 'Tyyppi' });
    await expect(chips.getByRole('button')).toHaveText([/Kaikki\s*9/, /Elokuvat\s*6/, /Tv-sarjat\s*2/, /Kuunnelmat\s*0/]);
    await chips.getByRole('button', { name: /Tv-sarjat/ }).click();
    await expect(page).toHaveURL(/tyyppi=tv/);
    await expect(lines(page)).toHaveCount(2);
    await page.reload();
    await expect(lines(page)).toHaveCount(2);
    await page_(page).getByRole('group', { name: 'Tyyppi' }).getByRole('button', { name: /Kaikki/ }).click();
    await expect(page).not.toHaveURL(/tyyppi=/);

    await page_(page).getByRole('textbox', { name: 'Kirjailija' }).fill('king');
    await expect(page_(page).locator('h2.sv-author')).toHaveText(['Stephen King']);
    await expect(page).toHaveURL(/kirjailija=king/);
    await page_(page).getByRole('textbox', { name: 'Kirjailija' }).fill('');

    await page_(page).getByRole('textbox', { name: 'Ohjaaja' }).fill('jennings');
    await expect(lines(page)).toHaveText([/Garth Jennings/]);
    await expect(page).toHaveURL(/ohjaaja=jennings/);
    await page_(page).getByRole('textbox', { name: 'Ohjaaja' }).fill('');

    await page_(page).locator('.sv-genre').click();
    await page.getByRole('option', { name: 'Kauhu' }).click();
    await expect(page_(page).locator('h2.sv-author')).toHaveText(['Stephen King']);
    await expect(page).toHaveURL(/genre=K/);
    await page.goto('/sovitukset');

    await page_(page).getByRole('spinbutton', { name: 'Teoksen vuosi alkaen' }).fill('1970');
    await page_(page).getByRole('spinbutton', { name: 'Teoksen vuosi asti' }).fill('1980');
    await page_(page).getByRole('spinbutton', { name: 'Teoksen vuosi asti' }).press('Tab');
    await expect(page).toHaveURL(/teosvuosi=1970-1980/);
    await expect(page_(page).locator('h2.sv-author')).toHaveText(['Douglas Adams', 'Stephen King']);
    await page.goto('/sovitukset?sovitusvuosi=1999-2001');
    await expect(lines(page)).toHaveText([/Frank Herbertin Dyyni/]);
    await expect(page_(page).getByRole('spinbutton', { name: 'Sovituksen vuosi alkaen' })).toHaveValue('1999');
    await expect(page_(page).locator('.sv-count')).toHaveText('1 teos, 1 sovitus');
});

test('a cover opens the gallery', async ({ page }) => {
    await open(page);
    await page_(page).getByRole('button', { name: 'Suurenna kansikuva: Hohto' }).click();
    await expect(page.locator('.p-galleria-mask .p-galleria')).toBeVisible();
});

test('phone: no sideways scroll, filters in a sheet; axe light and dark', async ({ page }) => {
    await open(page);
    await expectAccessible(page, { include: '.sv' });
    await page.emulateMedia({ colorScheme: 'dark' });
    await expectAccessible(page, { include: '.sv' });
    await page.setViewportSize({ width: 390, height: 800 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await expect(page_(page).getByRole('textbox', { name: 'Kirjailija' })).toBeHidden();
    await page_(page).getByRole('button', { name: /Suodata/ }).click();
    const sheet = page.locator('.p-sidebar');
    await expect(sheet.getByRole('textbox', { name: 'Kirjailija' })).toBeVisible();
});

// The old (current) work page: a Sovitukset tab when the work has adaptation lines.
// the old page (admins' Shift+U)
oldTest('the old work page has a Sovitukset tab with the lines, only when there are any', async ({ page }) => {
    await page.goto('/works/2949');
    const tab = page.getByRole('tab', { name: 'Sovitukset' });
    await tab.click({ timeout: 20000 });
    const panel = page.locator('.sv-embed');
    await expect(panel.locator('.sv-line')).toHaveText([/Dyyni \(Dune\)\s*·\s*David Lynch\s*·\s*1984/]);
    await expect(panel.locator('.sv-credit')).toBeVisible();
    await expect(panel.getByRole('link', { name: 'Kaikki sovitukset →' })).toHaveAttribute('href', '/sovitukset');
    await page.goto('/works/3653');
    await page.getByRole('tab', { name: 'Sovitukset' }).click({ timeout: 20000 });
    await expect(page.locator('.sv-embed .sv-line')).toHaveText([/Hohto \(The Shining\)/, /IMDb-linkki, ei tietoja/]);
    // Ikuisuuden loppu: tagged elokuva, no links
    await page.goto('/works/4470');
    await expect(page.getByRole('tab', { name: 'Painokset' })).toBeVisible({ timeout: 20000 });
    await expect(page.getByRole('tab', { name: 'Sovitukset' })).toHaveCount(0);
});

test('the year fields follow Back and Forward', async ({ page }) => {
    await open(page);
    const from = page_(page).getByRole('spinbutton', { name: 'Teoksen vuosi alkaen' });
    const to = page_(page).getByRole('spinbutton', { name: 'Teoksen vuosi asti' });
    await from.fill('1970');
    await to.fill('1980');
    await to.press('Tab');
    await expect(page).toHaveURL(/teosvuosi=1970-1980/);
    // as a person would: Back once the filtered list is there
    await expect(page_(page).locator('h2.sv-author')).toHaveText(['Douglas Adams', 'Stephen King']);
    await page.goBack();
    await expect(page).not.toHaveURL(/teosvuosi=/);
    await expect(from).toHaveValue('');
    await expect(to).toHaveValue('');
    // leaving an empty field does not bring the old range back
    await from.focus();
    await from.press('Tab');
    await expect(page).not.toHaveURL(/teosvuosi=/);
    await page.goForward();
    await expect(from).toHaveValue('1970');
});

// TMDb and IMDb links outside the Sovitukset section (the work's own link list); Wikipedia and the like stay there.
const outsideSovitukset = (page: Page, host: string) => page.locator(`a[href*="${host}"]`)
    .evaluateAll(as => as.filter(a => !a.closest('.sv-embed')).length);

test("a work's link list leaves out the TMDb and IMDb links its Sovitukset shows; other links stay", async ({ page, adminPage }) => {
    // a visitor, Dyyni ensimmäinen osa: a TMDb and an IMDb link in the seed
    await page.goto('/works/2949');
    await expect(page.locator('section#sovitukset .sv-line').first()).toBeVisible({ timeout: 20000 });
    expect(await outsideSovitukset(page, 'themoviedb.org')).toBe(0);
    expect(await outsideSovitukset(page, 'imdb.com')).toBe(0);
    expect(await page.locator('a[href*="wikipedia.org"], a[href*="kansalliskirjasto"], a[href*="finna.fi"], a[href*="risingshadow"]').count()).toBeGreaterThan(0);
    // new page, Dyyni: the side's Linkit has no TMDb link
    await adminPage.goto('/');
    await adminPage.evaluate(() => localStorage.setItem('suomisf.workPageVersion', 'uusi'));
    await adminPage.goto('/works/5332');
    await expect(adminPage.locator('section#sovitukset')).toBeVisible({ timeout: 20000 });
    expect(await outsideSovitukset(adminPage, 'themoviedb.org')).toBe(0);
    await expect(adminPage.locator('.wn-links a').first()).toBeVisible();
});

// Last: it changes data. A save on the work page shows the new adaptation at once, and removing the link takes it away
// (the section's query is refreshed with the work's). Ruohometsän kansa (4281) is tagged elokuva with no adaptation
// links; the E2E backend has no TMDb token, so the line says the details are not read yet.
test('a TMDb link saved in the work form shows in the section at once, and goes with the link', async ({ adminPage: page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('suomisf.workPageVersion', 'uusi'));
    await page.goto('/works/4281');
    await expect(page.locator('.wn-facts dt', { hasText: 'Tyyppi' })).toBeVisible({ timeout: 20000 });
    await expect(page.locator('section#sovitukset')).toHaveCount(0);
    const form = async () => {
        await page.locator('.fixed-dial .p-speeddial-button').click({ timeout: 20000 });
        await page.locator('a.p-speeddial-action[aria-label="Muokkaa"]').click();
        const d = page.locator('.p-dialog').filter({ has: page.locator('.p-dialog-title', { hasText: 'Muokkaa teosta' }) });
        await expect(d.locator('.p-dialog-footer').getByRole('button', { name: 'Tallenna' })).toBeVisible({ timeout: 20000 });
        await page.waitForLoadState('networkidle');
        return d;
    };
    let d = await form();
    await d.getByRole('button', { name: 'Lisää linkki' }).click();
    await d.getByRole('textbox', { name: 'Osoite' }).last().fill('https://www.themoviedb.org/movie/9980001');
    await d.locator('.p-dialog-footer').getByRole('button', { name: 'Tallenna' }).click();
    await expect(d).toBeHidden({ timeout: 20000 });
    await expect(page.locator('section#sovitukset .sv-line')).toHaveText([/Tietoja ei ole vielä haettu/], { timeout: 10000 });
    d = await form();
    await d.locator('.form-rows-remove').last().click();
    await d.locator('.p-dialog-footer').getByRole('button', { name: 'Tallenna' }).click();
    await expect(d).toBeHidden({ timeout: 20000 });
    await expect(page.locator('section#sovitukset')).toHaveCount(0, { timeout: 10000 });
});
