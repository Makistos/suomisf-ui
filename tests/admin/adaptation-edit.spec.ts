import { test, expect } from '../fixtures/auth';
import { Page, Route } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';

// Muokkaa sovituksia (docs/ui-redesign/pages/sovitukset.md). Writes are answered by stand-ins (page.route): the backend's own
// tests cover saving, overrides and removal; here every control of the dialog and what it sends. One test reads the seeded
// E2E data (work 5332: Dune 1984, shared with 2949 and 2950, and Frank Herbert's Dune) through the real backend.
const FILM = {
    key: 'tmdb:movie/841', kind: 'film', title_fi: 'Dyyni', orig_title: 'Dune', year_start: 1984, year_end: null, running: false,
    directors: ['David Lynch'], channels: [], read: true, tmdb_data: true, overridden: [],
    target: { source: 'tmdb', source_id: 'movie/841' },
    // the work's own links, as the edit data marks them
    links: [{ source: 'tmdb', url: 'https://www.themoviedb.org/movie/841', inherited: false, own: true },
        { source: 'imdb', url: 'https://www.imdb.com/title/tt0087182/', inherited: false, own: true }],
    via: null,
    source_data: { kind: 'film', title_fi: 'Dyyni', orig_title: 'Dune', directors: ['David Lynch'], channels: [], year_start: 1984,
        year_end: null, running: false },
    overrides: {}, work_count: 3,
};
const SERIES = {
    ...FILM, key: 'tmdb:tv/19566', kind: 'tv', title_fi: 'Frank Herbertin Dyyni', orig_title: "Frank Herbert's Dune", year_start: 2000,
    year_end: 2000, directors: [], channels: ['Syfy'], target: { source: 'tmdb', source_id: 'tv/19566' },
    links: [{ source: 'tmdb', url: 'https://www.themoviedb.org/tv/19566', inherited: false, own: true }],
    source_data: { kind: 'tv', title_fi: 'Frank Herbertin Dyyni', orig_title: "Frank Herbert's Dune", directors: [], channels: ['Syfy'],
        year_start: 2000, year_end: 2000, running: false },
    work_count: 1,
};

interface Sent { method: string; body: Record<string, unknown> }

/**
 * Stand-ins for the three routes: GET answers `lines`, a write answers `status` with `answer` (default: the lines). After a
 * successful write GET answers what the write did, as the backend would (the page reads the list again after a save).
 */
async function stub(page: Page, sent: Sent[], lines: object[], status = 200, answer?: object) {
    let current = lines;
    await page.route('**/api/works/5332/adaptations/edit', (route: Route) =>
        route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(current) }));
    const write = async (route: Route) => {
        sent.push({ method: route.request().method(), body: route.request().postDataJSON() });
        if (status === 200 && Array.isArray(answer)) current = answer;
        await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(answer ?? lines) });
    };
    await page.route('**/api/works/5332/adaptations', (route: Route) =>
        route.request().method() === 'PUT' ? write(route) : route.fallback());
    await page.route('**/api/works/5332/adaptations/remove', write);
}

const dialog = (page: Page) => page.getByRole('dialog', { name: 'Muokkaa sovituksia' });
const card = (page: Page, name: string) => dialog(page).getByRole('region', { name });

async function openNewPage(page: Page) {
    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('suomisf.workPageVersion', 'uusi'));
    await page.goto('/works/5332');
    await page.locator('section#sovitukset').getByRole('button', { name: 'Muokkaa sovituksia' }).click({ timeout: 20000 });
    await expect(dialog(page)).toBeVisible();
}

test('the dialog lists the seeded adaptations with what the source says (real backend)', async ({ adminPage: page }) => {
    await openNewPage(page);
    const film = card(page, /^Dyyni \(Dune\)/);
    await expect(film).toBeVisible();
    await expect(card(page, /^Frank Herbertin Dyyni/)).toBeVisible();
    await film.getByRole('button', { name: 'Muokkaa' }).click();
    await expect(film).toContainText('Lähde: David Lynch');
    await expect(film).toContainText('Muutokset näkyvät kaikilla teoksilla, joilla on tämä sovitus (3).');
    await expectAccessible(page, { include: '.p-dialog' });
});

test('every control of a card, and what Tallenna sends', async ({ adminPage: page }) => {
    test.setTimeout(90_000);
    const sent: Sent[] = [];
    await stub(page, sent, [FILM, SERIES], 200, [{ ...FILM, year_start: 1985, overridden: ['year_start'] }, SERIES]);
    await openNewPage(page);
    const film = card(page, /^Dyyni \(Dune\)/);
    await film.getByRole('button', { name: 'Muokkaa' }).click();

    // Tyyppi: a series shows Kanavat and Käynnissä; back to film
    const kind = film.getByRole('group', { name: 'Tyyppi' });
    await kind.getByRole('button', { name: 'Tv-sarja' }).click();
    await expect(kind.getByRole('button', { name: 'Tv-sarja' })).toHaveAttribute('aria-pressed', 'true');
    await expect(film.getByRole('textbox', { name: 'Kanavat' })).toHaveValue('');
    await film.getByRole('checkbox', { name: 'Käynnissä' }).check();
    await expect(film.getByRole('checkbox', { name: 'Käynnissä' })).toBeChecked();
    await film.getByRole('button', { name: 'Palauta lähteen tieto: Tyyppi' }).click();
    await expect(film.getByRole('textbox', { name: 'Ohjaajat' })).toHaveValue('David Lynch');
    await kind.getByRole('button', { name: 'Ei tietoa' }).click();
    await film.getByRole('button', { name: 'Palauta lähteen tieto: Tyyppi' }).click();
    // Tv-jakso shows Sarja, with its own ↺; leaving the type hides it and drops what was typed
    await kind.getByRole('button', { name: 'Tv-jakso' }).click();
    const series = film.getByRole('textbox', { name: 'Sarja' });
    await series.fill('Moment of Fear');
    await expect(film.getByRole('button', { name: 'Palauta lähteen tieto: Sarja' })).toBeVisible();
    await film.getByRole('button', { name: 'Palauta lähteen tieto: Tyyppi' }).click();
    await expect(series).toHaveCount(0);
    // Kuunnelma: Sarja and Kanavat (its broadcaster), no Käynnissä
    await kind.getByRole('button', { name: 'Kuunnelma' }).click();
    await expect(film.getByRole('textbox', { name: 'Sarja' })).toBeVisible();
    await expect(film.getByRole('textbox', { name: 'Kanavat' })).toBeVisible();
    await expect(film.getByRole('checkbox', { name: 'Käynnissä' })).toHaveCount(0);
    await film.getByRole('button', { name: 'Palauta lähteen tieto: Tyyppi' }).click();

    // a typed title gets ↺, which puts the source's back
    const fi = film.getByRole('textbox', { name: 'Suomeksi' });
    await fi.fill('Dyyni (1984)');
    await film.getByRole('button', { name: 'Palauta lähteen tieto: Suomeksi' }).click();
    await expect(fi).toHaveValue('Dyyni');
    await film.getByRole('textbox', { name: 'Alkuperäinen' }).fill('Dune!');
    await film.getByRole('button', { name: 'Palauta lähteen tieto: Alkuperäinen' }).click();

    // directors separated by commas
    const directors = film.getByRole('textbox', { name: 'Ohjaajat' });
    await directors.fill('David Lynch, Raffaella De Laurentiis');
    await film.getByRole('button', { name: 'Palauta lähteen tieto: Ohjaajat' }).click();
    await expect(directors).toHaveValue('David Lynch');

    // years
    await film.getByRole('spinbutton', { name: 'Ensimmäinen vuosi' }).fill('1985');
    await film.getByRole('spinbutton', { name: 'Viimeinen vuosi' }).fill('1986');
    await film.getByRole('spinbutton', { name: 'Viimeinen vuosi' }).fill('');

    // links: add one, then remove it
    await film.getByRole('button', { name: 'Linkki', exact: true }).click();
    await film.getByRole('textbox', { name: 'Linkki 3' }).fill('https://www.themoviedb.org/movie/1');
    await film.getByRole('button', { name: 'Poista linkki 3' }).click();
    await expect(film.getByRole('textbox', { name: 'Linkki 3' })).toHaveCount(0);

    await film.getByRole('button', { name: 'Tallenna' }).click();
    await expect(film.getByRole('button', { name: 'Tallenna' })).toHaveCount(0);
    expect(sent).toEqual([{ method: 'PUT', body: {
        key: 'tmdb:movie/841',
        links: ['https://www.themoviedb.org/movie/841', 'https://www.imdb.com/title/tt0087182/'],
        overrides: { year_start: 1985 },
    } }]);
});

test('Peruuta closes the card; Lisää Wikidatasta / Wikipediasta opens Lisää sovitus', async ({ adminPage: page }) => {
    await stub(page, [], [FILM, SERIES]);
    await openNewPage(page);
    const film = card(page, /^Dyyni \(Dune\)/);
    await film.getByRole('button', { name: 'Muokkaa' }).click();
    await film.getByRole('button', { name: 'Peruuta' }).click();
    await expect(film.getByRole('button', { name: 'Tallenna' })).toHaveCount(0);
    await dialog(page).getByRole('button', { name: 'Lisää Wikidatasta / Wikipediasta' }).click();
    await expect(page.getByRole('dialog', { name: 'Lisää sovitus' })).toBeVisible();
});

test('the backend\'s message shows in the card', async ({ adminPage: page }) => {
    await stub(page, [], [FILM, SERIES], 400, { msg: 'Ei sovituslinkki: https://example.com/x (TMDb, Wikipedia, Wikidata, IMDb, Elonet tai Internet Archive).' });
    await openNewPage(page);
    const film = card(page, /^Dyyni \(Dune\)/);
    await film.getByRole('button', { name: 'Muokkaa' }).click();
    await film.getByRole('textbox', { name: 'Linkki 2' }).fill('https://example.com/x');
    await film.getByRole('button', { name: 'Tallenna' }).click();
    await expect(film.getByRole('alert')).toContainText('Ei sovituslinkki: https://example.com/x');
});

test('a line changed by someone else: 409, the message, and the list read again', async ({ adminPage: page }) => {
    await stub(page, [], [FILM, SERIES], 409, { msg: 'Sovitus on muuttunut, avaa lomake uudelleen.' });
    await openNewPage(page);
    const film = card(page, /^Dyyni \(Dune\)/);
    await film.getByRole('button', { name: 'Muokkaa' }).click();
    const reread = page.waitForRequest(r => r.url().endsWith('/api/works/5332/adaptations/edit'));
    await film.getByRole('button', { name: 'Tallenna' }).click();
    await expect(dialog(page).getByRole('alert')).toHaveText('Sovitus on muuttunut, avaa lomake uudelleen.');
    await reread;
});

test('Lisää linkillä sends a new line', async ({ adminPage: page }) => {
    const sent: Sent[] = [];
    await stub(page, sent, [FILM, SERIES]);
    await openNewPage(page);
    await dialog(page).getByRole('button', { name: 'Lisää linkillä' }).click();
    const fresh = card(page, 'Uusi sovitus');
    await expect(fresh.getByRole('button', { name: 'Tallenna' })).toBeDisabled();
    await fresh.getByRole('textbox', { name: 'Linkki 1' }).fill('https://www.themoviedb.org/movie/438631');
    await fresh.getByRole('button', { name: 'Tallenna' }).click();
    await expect(fresh).toHaveCount(0);
    expect(sent).toEqual([{ method: 'PUT', body: { key: null, links: ['https://www.themoviedb.org/movie/438631'], overrides: {} } }]);
});

test('removing one of two lines asks first and leaves the tag alone', async ({ adminPage: page }) => {
    const sent: Sent[] = [];
    await stub(page, sent, [FILM, SERIES], 200, [FILM]);
    await openNewPage(page);
    const series = card(page, /^Frank Herbertin Dyyni/);
    await series.getByRole('button', { name: 'Muokkaa' }).click();
    await series.getByRole('button', { name: 'Poista sovitus' }).click();
    const confirm = page.getByRole('dialog', { name: 'Poista sovitus?' });
    await expect(confirm).toContainText('Muut teokset eivät muutu.');
    await expect(confirm.getByRole('checkbox')).toHaveCount(0);
    await confirm.getByRole('button', { name: 'Peruuta' }).click();
    expect(sent).toEqual([]);
    await series.getByRole('button', { name: 'Poista sovitus' }).click();
    await confirm.getByRole('button', { name: 'Poista' }).click();
    await expect(series).toHaveCount(0);
    expect(sent).toEqual([{ method: 'POST', body: { key: 'tmdb:tv/19566', remove_tag: false } }]);
});

for (const keep of [false, true]) {
    test(`removing the last line ${keep ? 'can keep' : 'removes'} the tag`, async ({ adminPage: page }) => {
        const sent: Sent[] = [];
        await stub(page, sent, [FILM], 200, []);
        await openNewPage(page);
        const film = card(page, /^Dyyni \(Dune\)/);
        await film.getByRole('button', { name: 'Muokkaa' }).click();
        await film.getByRole('button', { name: 'Poista sovitus' }).click();
        const confirm = page.getByRole('dialog', { name: 'Poista sovitus?' });
        const tag = confirm.getByRole('checkbox', { name: 'Poista teokselta myös tagi elokuva / tv-sarja' });
        await expect(tag).toBeChecked();
        if (keep) await tag.uncheck();
        await confirm.getByRole('button', { name: 'Poista' }).click();
        await expect(dialog(page)).toContainText('Teoksella ei ole sovituksia.');
        expect(sent).toEqual([{ method: 'POST', body: { key: 'tmdb:movie/841', remove_tag: !keep } }]);
    });
}

test('old work page: the SpeedDial has Muokkaa sovituksia', async ({ adminPage: page }) => {
    await page.route('**/api/works/2949/adaptations/edit', (route: Route) =>
        route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([FILM]) }));
    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('suomisf.workPageVersion', 'vanha'));
    await page.goto('/works/2949');
    await page.locator('.fixed-dial .p-speeddial-button').click({ timeout: 20000 });
    await page.locator('a.p-speeddial-action[aria-label="Muokkaa sovituksia"]').click();
    await expect(card(page, /^Dyyni \(Dune\)/)).toBeVisible();
});

test('phone: the open card fits the screen', async ({ adminPage: page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await stub(page, [], [FILM, SERIES]);
    await openNewPage(page);
    const film = card(page, /^Dyyni \(Dune\)/);
    await film.getByRole('button', { name: 'Muokkaa' }).click();
    await expect(film.getByRole('button', { name: 'Tallenna' })).toBeVisible();
    const content = dialog(page).locator('.p-dialog-content');
    expect(await content.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
});
