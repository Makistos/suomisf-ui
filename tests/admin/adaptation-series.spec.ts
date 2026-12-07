import { test, expect } from '../fixtures/auth';
import { Page, Route } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';

// Book series adaptations (docs/ui-redesign/pages/sovitukset.md, "Short stories and book series", Part 2) on the backend's E2E
// seed (tests/scripts/setup_e2e_db.py): Spiderwickin kronikat (375) is tagged elokuva and links the 2008 film (TMDb + IMDb);
// its book Haltijakirja (5250) also links the film's TMDb page itself; Lammenneidon laulu (5252) is in the sub-series
// Spiderwickin kronikat II (590) and has no link or tag of its own. Writes are answered by stand-ins (page.route); the backend's
// own tests cover saving. The series' own Wikipedia article is an ordinary link and stays in its link list.
const SERIES = 375;
const OWN_AND_SERIES = 5250;
const SUB_SERIES_WORK = 5252;
const FILM_TEXT = /Spiderwickin kronikat \(The Spiderwick Chronicles\)\s*·\s*Mark Waters\s*·\s*2008/;
const TMDB = 'https://www.themoviedb.org/movie/8204';
const IMDB = 'https://www.imdb.com/title/tt0416236/';

async function version(page: Page, key: 'suomisf.workPageVersion' | 'suomisf.bookseriesPageVersion', value: 'uusi' | 'nykyinen') {
    await page.goto('/faq');
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, value]);
}

const editDialog = (page: Page) => page.getByRole('dialog', { name: 'Muokkaa sovituksia' });
const filmCard = (page: Page) => editDialog(page).getByRole('region', { name: /^Spiderwickin kronikat/ });

test.describe('series page', () => {
    test('new page: the Sovitukset section with both admin buttons; adaptation links leave the link list', async ({ adminPage: page }) => {
        await version(page, 'suomisf.bookseriesPageVersion', 'uusi');
        await page.goto(`/bookseries/${SERIES}`);
        const section = page.locator('section#sovitukset');
        await expect(section.getByRole('heading', { name: 'Sovitukset' })).toBeVisible({ timeout: 20000 });
        await expect(section.locator('.sv-line')).toHaveText([FILM_TEXT]);
        await expect(section.locator('.sv-line').getByRole('link')).toHaveText(['TMDb', 'IMDb']);
        await expect(section.locator('.sv-via')).toHaveCount(0);
        await expect(section.getByRole('button', { name: 'Muokkaa sovituksia' })).toBeVisible();
        await expect(section.getByRole('button', { name: 'Lisää sovitus' })).toBeVisible();
        const links = page.locator('.bsr-side ul');
        await expect(links.getByRole('link')).toHaveText(['Wikipedia']);
        await expectAccessible(page);
    });

    test('old page: the Sovitukset tab, and the SpeedDial items', async ({ adminPage: page }) => {
        await version(page, 'suomisf.bookseriesPageVersion', 'nykyinen');
        await page.goto(`/bookseries/${SERIES}`);
        await expect(page.locator('main.bookseries-page h1')).toBeVisible({ timeout: 20000 });
        // the adaptation links are in the Sovitukset tab, not in the link list
        const card = page.locator('main.bookseries-page .p-card');
        await expect(card.getByRole('link', { name: 'Wikipedia' })).toBeVisible();
        await expect(card.locator(`a[href="${TMDB}"]`)).toHaveCount(0);
        await page.getByRole('tab', { name: 'Sovitukset' }).click();
        await expect(page.locator('.sv-embed .sv-line')).toHaveText([FILM_TEXT]);
        await page.locator('.fixed-dial .p-speeddial-button').click();
        await expect(page.locator('a.p-speeddial-action[aria-label="Lisää sovitus"]')).toBeVisible();
        await page.locator('a.p-speeddial-action[aria-label="Muokkaa sovituksia"]').click();
        await expect(filmCard(page)).toBeVisible();
    });

    test('Lisää sovitus on the series page previews, saves to the series and refreshes the section', async ({ adminPage: page }) => {
        const sent: { qid: string; save: boolean }[] = [];
        await page.route(`**/api/bookseries/${SERIES}/adaptations/wikidata`, async (route: Route) => {
            const data = route.request().postDataJSON();
            sent.push(data);
            await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
                qid: 'Q131758495', kind: 'tv', title_fi: 'Spiderwickin kronikat', orig_title: 'The Spiderwick Chronicles',
                year_start: 2024, year_end: 2024, running: false, directors: [], channels: ['The Roku Channel'], existing: false,
                links_to_add: [{ source: 'wikipedia', url: 'https://en.wikipedia.org/wiki/The_Spiderwick_Chronicles_(TV_series)' }],
                tag_to_add: 'tv-sarja', saved: !!data.save,
            }) });
        });
        await version(page, 'suomisf.bookseriesPageVersion', 'uusi');
        await page.goto(`/bookseries/${SERIES}`);
        await page.locator('section#sovitukset').getByRole('button', { name: 'Lisää sovitus' }).click({ timeout: 20000 });
        const dialog = page.getByRole('dialog', { name: 'Lisää sovitus' });
        await expect(dialog).toContainText('Kirjasarjalle lisätään suomenkielinen Wikipedia-sivu');
        await dialog.getByRole('textbox', { name: 'Wikidata-tunniste' }).fill('Q131758495');
        await dialog.getByRole('button', { name: 'Hae' }).click();
        const preview = dialog.locator('.sv-add-preview');
        await expect(preview).toContainText('tv-sarja');
        await expect(preview).toContainText('Lisätään linkit: Wikipedia');
        await expect(preview).toContainText('Kirjasarjalle lisätään asiasana tv-sarja.');
        await expectAccessible(page, { include: '.p-dialog' });
        const refetch = page.waitForRequest(r => r.url().endsWith(`/api/bookseries/${SERIES}/adaptations`) && r.method() === 'GET');
        await dialog.getByRole('button', { name: 'Tallenna' }).click();
        await expect(dialog).toBeHidden();
        expect(sent).toEqual([{ qid: 'Q131758495', save: false }, { qid: 'Q131758495', save: true }]);
        await refetch;
    });

    test('Muokkaa sovituksia on the series page: the series\' links editable, the works showing it counted', async ({ adminPage: page }) => {
        await version(page, 'suomisf.bookseriesPageVersion', 'uusi');
        await page.goto(`/bookseries/${SERIES}`);
        await page.locator('section#sovitukset').getByRole('button', { name: 'Muokkaa sovituksia' }).click({ timeout: 20000 });
        const card = filmCard(page);
        await card.getByRole('button', { name: 'Muokkaa' }).click();
        await expect(card.getByRole('textbox', { name: 'Linkki 1' })).toHaveValue(TMDB);
        await expect(card.getByRole('textbox', { name: 'Linkki 2' })).toHaveValue(IMDB);
        await expect(card.getByRole('textbox', { name: 'Suomeksi' })).toBeEnabled();
        await expect(card).toContainText(/Muutokset näkyvät kaikilla teoksilla, joilla on tämä sovitus \(\d+\)\./);
        await expectAccessible(page, { include: '.p-dialog' });
        await card.getByRole('button', { name: 'Poista sovitus' }).click();
        const confirm = page.getByRole('dialog', { name: 'Poista sovitus?' });
        await expect(confirm).toContainText('Sovituksen linkit poistetaan tältä kirjasarjalta');
        await expect(confirm.getByRole('checkbox', { name: 'Poista kirjasarjalta myös tagi elokuva / tv-sarja' })).toBeChecked();
        await confirm.getByRole('button', { name: 'Peruuta' }).click();
    });

    test('Lisää sovitus on the series page: a book item\'s film offered and previewed with a click', async ({ adminPage: page }) => {
        const sent: { qid: string; save: boolean }[] = [];
        await page.route(`**/api/bookseries/${SERIES}/adaptations/wikidata`, async (route: Route) => {
            const data = route.request().postDataJSON();
            sent.push(data);
            await route.fulfill(data.qid === 'Q1213431'
                ? { status: 400, contentType: 'application/json', body: JSON.stringify({
                    msg: 'Spiderwickin kronikat (Q1213431) ei ole elokuva eikä sarja. Siihen perustuvat:',
                    suggestions: [{ qid: 'Q1123465', label: 'Spiderwickin kronikat', year: 2008, kind: 'elokuva' }] }) }
                : { status: 200, contentType: 'application/json', body: JSON.stringify({
                    qid: 'Q1123465', kind: 'film', title_fi: 'Spiderwickin kronikat', orig_title: 'The Spiderwick Chronicles',
                    year_start: 2008, year_end: null, running: false, directors: ['Mark Waters'], channels: [], existing: true,
                    links_to_add: [], tag_to_add: null, saved: false }) });
        });
        await version(page, 'suomisf.bookseriesPageVersion', 'uusi');
        await page.goto(`/bookseries/${SERIES}`);
        await page.locator('section#sovitukset').getByRole('button', { name: 'Lisää sovitus' }).click({ timeout: 20000 });
        const dialog = page.getByRole('dialog', { name: 'Lisää sovitus' });
        await dialog.getByRole('textbox', { name: 'Wikidata-tunniste' }).fill('Q1213431');
        await dialog.getByRole('button', { name: 'Hae' }).click();
        await dialog.getByRole('group', { name: 'Siihen perustuvat' }).getByRole('button', { name: 'Spiderwickin kronikat (2008, elokuva)' }).click();
        await expect(dialog.getByRole('textbox', { name: 'Wikidata-tunniste' })).toHaveValue('Q1123465');
        await expect(dialog.locator('.sv-add-preview')).toContainText('Mark Waters');
        expect(sent).toEqual([{ qid: 'Q1213431', save: false }, { qid: 'Q1123465', save: false }]);
    });

    test('new page of a series without adaptations: no section, Lisää sovitus in the SpeedDial', async ({ adminPage: page }) => {
        await version(page, 'suomisf.bookseriesPageVersion', 'uusi');
        await page.goto('/bookseries/488');
        await expect(page.locator('[data-bookseries-page="uusi"] h1')).toBeVisible({ timeout: 20000 });
        await expect(page.locator('section#sovitukset')).toHaveCount(0);
        await page.locator('.fixed-dial .p-speeddial-button').click();
        await page.locator('a.p-speeddial-action[aria-label="Lisää sovitus"]').click();
        await expect(page.getByRole('dialog', { name: 'Lisää sovitus' })).toContainText('Kirjasarjalle lisätään');
    });

    test('phone: the section fits the screen', async ({ adminPage: page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await version(page, 'suomisf.bookseriesPageVersion', 'uusi');
        await page.goto(`/bookseries/${SERIES}`);
        const section = page.locator('section#sovitukset');
        await expect(section.locator('.sv-line')).toHaveText([FILM_TEXT], { timeout: 20000 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    });
});

test.describe('work pages', () => {
    for (const workId of [OWN_AND_SERIES, SUB_SERIES_WORK]) {
        test(`new work page ${workId}: the series' line once, "Kirjasarjan sovitus", counted in the facts`, async ({ adminPage: page }) => {
            await version(page, 'suomisf.workPageVersion', 'uusi');
            await page.goto(`/works/${workId}`);
            const section = page.locator('section#sovitukset');
            await expect(section.locator('.sv-line')).toHaveText([new RegExp(`${FILM_TEXT.source}[\\s\\S]*Kirjasarjan sovitus: Spiderwickin kronikat`)],
                { timeout: 20000 });
            await expect(section.locator('.sv-via').getByRole('link', { name: 'Spiderwickin kronikat' })).toHaveAttribute('href', `/bookseries/${SERIES}`);
            await expect(page.getByRole('link', { name: '1 sovitus ↓' })).toHaveAttribute('href', '#sovitukset');
            await expect(section.getByRole('button', { name: 'Muokkaa sovituksia' })).toBeVisible();
        });
    }

    test('old work page: the Sovitukset tab names the series', async ({ adminPage: page }) => {
        await version(page, 'suomisf.workPageVersion', 'nykyinen');
        await page.goto(`/works/${SUB_SERIES_WORK}`);
        await page.getByRole('tab', { name: 'Sovitukset' }).click({ timeout: 20000 });
        await expect(page.locator('.sv-embed .sv-line')).toHaveText([new RegExp(`${FILM_TEXT.source}[\\s\\S]*Kirjasarjan sovitus: Spiderwickin kronikat`)]);
    });

    test('a work\'s Muokkaa sovituksia: the series\' links greyed, the work\'s copy of one removable, details read-only', async ({ adminPage: page }) => {
        test.setTimeout(60_000);
        const sent: object[] = [];
        let editData: unknown = null;
        await page.route(`**/api/works/${OWN_AND_SERIES}/adaptations/edit`, async (route: Route) => {
            const resp = await route.fetch();
            editData = await resp.json();
            await route.fulfill({ response: resp });
        });
        await page.route(`**/api/works/${OWN_AND_SERIES}/adaptations`, async (route: Route) => {
            if (route.request().method() !== 'PUT') return route.fallback();
            sent.push(route.request().postDataJSON());
            await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify((editData as { response?: unknown }).response ?? editData) });
        });
        await version(page, 'suomisf.workPageVersion', 'uusi');
        await page.goto(`/works/${OWN_AND_SERIES}`);
        await page.locator('section#sovitukset').getByRole('button', { name: 'Muokkaa sovituksia' }).click({ timeout: 20000 });
        const card = filmCard(page);
        await card.getByRole('button', { name: 'Muokkaa' }).click();
        // the TMDb link is both the work's and the series': shown as the series', with a remove button for the work's copy
        const shared = card.getByRole('textbox', { name: 'Kirjasarjan linkki 1' });
        await expect(shared).toHaveValue(TMDB);
        await expect(shared).toBeDisabled();
        const inherited = card.getByRole('textbox', { name: 'Kirjasarjan linkki 2' });
        await expect(inherited).toHaveValue(IMDB);
        await expect(inherited).toBeDisabled();
        await expect(card.getByRole('button', { name: 'Poista teoksen oma linkki' })).toHaveCount(1);
        await expect(card.getByRole('textbox', { name: 'Linkki 1', exact: true })).toHaveCount(0);
        await expect(card.getByRole('link', { name: 'Muokkaa kirjasarjan sivulla' }).first()).toHaveAttribute('href', `/bookseries/${SERIES}`);
        await expect(card.getByRole('textbox', { name: 'Suomeksi' })).toBeDisabled();
        await expect(card.getByRole('group', { name: 'Tyyppi' }).getByRole('button', { name: 'Tv-sarja' })).toBeDisabled();
        await expect(card.getByRole('button', { name: /^Palauta lähteen tieto/ })).toHaveCount(0);
        await expect(card.getByRole('button', { name: 'Poista sovitus' })).toBeVisible();
        await expectAccessible(page, { include: '.p-dialog' });

        await card.getByRole('button', { name: 'Poista teoksen oma linkki' }).click();
        await expect(card.getByRole('button', { name: 'Poista teoksen oma linkki' })).toHaveCount(0);
        await expect(card).toContainText('Teoksen oma linkki poistetaan');
        await card.getByRole('button', { name: 'Tallenna' }).click();
        await expect(card.getByRole('button', { name: 'Tallenna' })).toHaveCount(0);
        expect(sent).toEqual([{ key: 'tmdb:movie/8204', links: [IMDB], overrides: {} }]);
        // the page reads the form again after the save: let that request go before the test ends
        await page.unrouteAll({ behavior: 'ignoreErrors' });
    });

    test('a work line whose every series link is also the work\'s own: still locked as the series\' film', async ({ adminPage: page }) => {
        // stand-in edit data: the line as 5250's with the series' IMDb link left out (only the shared TMDb link)
        await page.route(`**/api/works/${OWN_AND_SERIES}/adaptations/edit`, async (route: Route) => {
            const resp = await route.fetch();
            const body = await resp.json();
            const lines = (body.response ?? body) as { links: { url: string }[] }[];
            for (const line of lines) line.links = line.links.filter(l => l.url !== IMDB);
            await route.fulfill({ response: resp, json: body });
        });
        await version(page, 'suomisf.workPageVersion', 'uusi');
        await page.goto(`/works/${OWN_AND_SERIES}`);
        await page.locator('section#sovitukset').getByRole('button', { name: 'Muokkaa sovituksia' }).click({ timeout: 20000 });
        const card = filmCard(page);
        await card.getByRole('button', { name: 'Muokkaa' }).click();
        await expect(card.getByRole('textbox', { name: 'Kirjasarjan linkki 1' })).toHaveValue(TMDB);
        await expect(card.getByRole('button', { name: 'Poista teoksen oma linkki' })).toBeVisible();
        await expect(card.getByRole('textbox', { name: 'Suomeksi' })).toBeDisabled();
        await expect(card.getByText('Tiedot:')).toBeVisible();
    });

    test('a work whose line is only the series\': listed greyed, edited on the series page', async ({ adminPage: page }) => {
        await version(page, 'suomisf.workPageVersion', 'uusi');
        await page.goto(`/works/${SUB_SERIES_WORK}`);
        await page.locator('section#sovitukset').getByRole('button', { name: 'Muokkaa sovituksia' }).click({ timeout: 20000 });
        const card = filmCard(page);
        await expect(card).toBeVisible();
        await expect(card.getByRole('button', { name: 'Muokkaa' })).toHaveCount(0);
        await expect(card.getByRole('link', { name: 'Muokkaa kirjasarjan sivulla' })).toHaveAttribute('href', `/bookseries/${SERIES}`);
        await expectAccessible(page, { include: '.p-dialog' });
    });

    test('phone: the work section with the series note fits the screen', async ({ adminPage: page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await version(page, 'suomisf.workPageVersion', 'uusi');
        await page.goto(`/works/${SUB_SERIES_WORK}`);
        await expect(page.locator('section#sovitukset .sv-via')).toBeVisible({ timeout: 20000 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    });
});

test.describe('Sovitukset page', () => {
    test('the series is one block under its first author, counting every work of it and its sub-series', async ({ adminPage: page }) => {
        await page.goto('/sovitukset');
        const blocks = page.locator('.sv-series').filter({ has: page.getByRole('link', { name: 'Spiderwickin kronikat', exact: true }) });
        await expect(blocks).toHaveCount(1, { timeout: 20000 });
        const block = blocks.first();
        await expect(block.getByRole('link', { name: 'Spiderwickin kronikat', exact: true })).toHaveAttribute('href', `/bookseries/${SERIES}`);
        // based on the series as a whole: its eight books (sub-series too) are counted, not listed (followup-1 item 2)
        await expect(block.locator('.sv-meta')).toHaveText('kirjasarja · 8 teosta · nF');
        await expect(block.locator('.sv-line')).toHaveText([FILM_TEXT]);
        await expect(block.locator('.sv-based')).toHaveCount(0);
        await expect(block.locator(`a[href="/works/${SUB_SERIES_WORK}"]`)).toHaveCount(0);
        // the cover of its first book with one: the 2003 books have covers, the lowest id is Haltijakirja (followup-1 item 3)
        const cover = block.getByRole('button', { name: 'Suurenna kansikuva: Spiderwickin kronikat' });
        await expect(cover.locator('img')).toHaveAttribute('alt', 'Spiderwickin kronikat');
        await expect(cover.locator('img')).toHaveAttribute('src', /DiTerlizzi_Black_Haltijakirja_1p/);
        await expect(block.locator('.sv-none')).toHaveCount(0);
        await cover.click();
        await expect(page.locator('.p-galleria-mask .p-galleria img.wn-gallery-img').first())
            .toHaveAttribute('alt', 'Kansikuva: Spiderwickin kronikat');
        await page.keyboard.press('Escape');
        // the book linking the film itself has no row of its own: the film is in the series block
        await expect(page.locator('.sv-work').filter({ hasText: 'Haltijakirja' })).toHaveCount(0);
        const group = page.locator('section.sv-group').filter({ has: block });
        await expect(group.locator('h2.sv-author')).toHaveText('Holly Black & Tony DiTerlizzi');
    });

    test('filters: any author of the series, its genre, any of its works\' years', async ({ adminPage: page }) => {
        const block = page.locator('.sv-series').filter({ hasText: 'Spiderwickin kronikat' });
        await page.goto('/sovitukset?kirjailija=diterlizzi');
        await expect(block).toHaveCount(1, { timeout: 20000 });
        await expect(page.locator('h2.sv-author')).toHaveText(['Holly Black & Tony DiTerlizzi']);
        await page.goto('/sovitukset?genre=nF');
        await expect(block).toHaveCount(1, { timeout: 20000 });
        await page.goto('/sovitukset?teosvuosi=2007-2007');
        await expect(block).toHaveCount(1, { timeout: 20000 });
        await page.goto('/sovitukset?teosvuosi=2010-2020');
        await expect(page.locator('.sv-count')).toBeVisible({ timeout: 20000 });
        await expect(block).toHaveCount(0);
    });
});
