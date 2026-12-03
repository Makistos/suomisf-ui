import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';

// The new person page (docs/ui-redesign/pages/person-identity.md) under trial:
// admins switch to it with a button or Shift+U; everyone else sees the
// current page (tests/anon/person-version.spec.ts). The expected numbers are
// the ones compared with the live site in docs/ui-redesign/pages/person.md.
const LE_GUIN = 2435;
const MAKELA = 191;
const KING = 2286;
const HUNTER = 2053;
const TAN = 8151;
const LEINONEN = 2370; // seven tabs
const STOWELL = 6824; // three books with covers: under the toolbar's 10
const HILTUNEN = 123; // magazine covers: Kansikuva 35 issues, Päätoimittaja 3

const newPage = (page: Page) => page.locator('[data-person-page="uusi"]');
const fact = (page: Page, label: string) => page.locator('.pn-facts dt', { hasText: label }).locator('xpath=following-sibling::dd[1]');
const tab = (page: Page, name: RegExp) => page.getByRole('tab', { name });

async function openNew(page: Page, id: number, query = '') {
    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('suomisf.personPageVersion', 'uusi'));
    await page.goto(`/people/${id}${query}`);
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
}

test('the switch button and Shift+U swap between the current and the new page, and the choice stays', async ({ adminPage: page }) => {
    await page.goto(`/people/${LE_GUIN}`);
    const toggle = page.getByTestId('page-version');
    await expect(toggle).toHaveText('Uusi henkilösivu', { timeout: 20000 });
    await expect(toggle).toHaveAttribute('aria-keyshortcuts', 'Shift+U');
    await expect(page.locator('main.person-page')).toBeVisible();

    await toggle.click();
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
    await expect(toggle).toHaveText('Nykyinen henkilösivu');

    // Stays on another person and after a reload.
    await page.goto(`/people/${MAKELA}`);
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
    await page.reload();
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });

    // The hotkey goes back...
    await page.keyboard.press('Shift+KeyU');
    await expect(page.locator('main.person-page')).toBeVisible({ timeout: 20000 });
    await expect(newPage(page)).toHaveCount(0);
    // ...but does nothing while typing in a field (the menu's search box).
    await page.getByPlaceholder('Etsi').first().focus();
    await page.keyboard.press('Shift+KeyU');
    await expect(page.locator('main.person-page')).toBeVisible();
    await expect(newPage(page)).toHaveCount(0);
});

test('Le Guin: record, counts and roles from her own contributions', async ({ adminPage: page }) => {
    await openNew(page, LE_GUIN);
    await expect(page.getByRole('heading', { level: 1, name: 'Ursula K. Le Guin' })).toBeVisible();
    await expect(fact(page, 'Koko nimi')).toHaveText('Ursula Kroeber Le Guin');
    await expect(fact(page, 'Elinvuodet')).toHaveText('1929–2018');
    // She only appears in a non-fiction book: no "tietokirjailija".
    await expect(fact(page, 'Roolit')).toHaveText('kirjailija, kirjoittaja, novellisti');
    // Awards include those for her books and stories (2 + 19 + 14).
    await expect(fact(page, 'Tuotanto')).toHaveText('30 kirjaa, 39 painosta, 80 novellia ja artikkelia, 35 palkintoa');
    // No second name line under the heading (decided 2026-11-24).
    await expect(page.getByText('Le Guin, Ursula K., 1929–2018')).toHaveCount(0);

    const tabs = page.getByRole('tablist', { name: 'Tuotanto' }).getByRole('tab');
    await expect(tabs).toHaveText([/^Teokset\s*29$/, /^Novellit ja artikkelit\s*80$/, /^Sarjat\s*3$/, /^Palkinnot\s*35$/,
        /^Muu tuotanto\s*1$/, /^Henkilöstä\s*14$/]);
    await expect(page.locator('.pn-row')).toHaveCount(29);
    // No publication graph (owner, 2026-11-25).
    await expect(page.locator('.pn-bars, .pn-tl')).toHaveCount(0);
});

test('the description is closed behind "Näytä kuvaus"', async ({ adminPage: page }) => {
    await openNew(page, LE_GUIN);
    const show = page.getByRole('button', { name: 'Näytä kuvaus' });
    await expect(show).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('.pn-bio .html-content')).toHaveCount(0);
    await show.click();
    const hide = page.getByRole('button', { name: 'Piilota kuvaus' });
    await expect(hide).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('.pn-bio .html-content')).toContainText('Ursula K. Le Guin oli yhdysvaltalainen kirjailija');
    await expect(page.locator('.pn-bio .pn-src')).toHaveText('Lähde: ChatGPT');
    await hide.press('Enter');
    await expect(page.locator('.pn-bio .html-content')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Näytä kuvaus' })).toBeFocused();
});

test('every tab is visible when there are many, without scrolling the tab bar', async ({ adminPage: page }) => {
    await openNew(page, LEINONEN);
    const bar = page.getByRole('tablist', { name: 'Tuotanto' });
    await expect(bar.getByRole('tab')).toHaveCount(7);
    expect(await bar.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
    const box = (await bar.boundingBox())!;
    for (const tab of await bar.getByRole('tab').all()) {
        const t = (await tab.boundingBox())!;
        expect(t.x + t.width).toBeLessThanOrEqual(box.x + box.width + 0.5);
    }
    await bar.getByRole('tab', { name: /^Henkilöstä/ }).click();
    await expect(page).toHaveURL(/osio=henkilosta/);
});

test('Henkilöstä lists the books and the articles about the person apart', async ({ adminPage: page }) => {
    await openNew(page, LE_GUIN);
    await tab(page, /^Henkilöstä/).click();
    await expect(page).toHaveURL(/osio=henkilosta/);
    await expect(page.locator('.pn-group-h')).toHaveText([/^Kirjat\s*1$/, /^Artikkelit\s*13$/]);
    await expect(page.getByRole('region', { name: 'Kirjat' }).getByRole('link', { name: 'Velhot, örkit, sankarit' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Artikkelit' }).getByRole('link', { name: 'Mustavalkea metsä' })).toBeVisible();
});

test('an old link with a year still filters the list, and the year can be cleared', async ({ adminPage: page }) => {
    // The timeline that set the year is gone; links made with it keep working.
    await openNew(page, LE_GUIN, '?osio=teokset&vuosi=1984');
    await expect(page.locator('.pn-result')).toContainText(/Näytetään \d+ \/ 29/);
    const shown = await page.locator('.pn-row').count();
    expect(shown).toBeGreaterThan(0);
    expect(shown).toBeLessThan(29);
    await page.getByRole('button', { name: 'Poista vuosirajaus' }).click();
    await expect(page.locator('.pn-row')).toHaveCount(29);
    await expect(page).not.toHaveURL(/vuosi=/);
});

test('type and name filters show faceted counts, live in the URL and clear together', async ({ adminPage: page }) => {
    await openNew(page, KING);
    await expect(tab(page, /^Teokset/)).toHaveText(/81/);
    const types = page.getByRole('group', { name: 'Tyyppi' });
    await types.getByRole('button', { name: /^Kokoelmat/ }).click();
    await expect(page).toHaveURL(/tyyppi=kokoelma/);
    await page.getByLabel('Suodata nimellä').fill('yö');
    await expect(page).toHaveURL(/haku=y%C3%B6/);
    await expect(page.locator('.pn-result')).toContainText('Kokoelmat ×');
    const rows = page.locator('.pn-row .pn-r-t a');
    await expect(rows.first()).toBeVisible();
    // the URL changes before the rows re-render: wait until every row matches
    await expect.poll(async () => (await rows.allTextContents()).every(t => t.toLowerCase().includes('yö'))).toBe(true);

    // Typing replaced the history entry: one back undoes the type chip, not each letter.
    await page.getByRole('button', { name: 'Tyhjennä' }).click();
    await expect(page).not.toHaveURL(/tyyppi=|haku=/);
    await expect(page.locator('.pn-row')).toHaveCount(81);
});

test('books are sorted by title by default; the sort dropdown shows its value and changes it without breaking the page', async ({ adminPage: page }) => {
    await openNew(page, KING);
    await expect(page.locator('.pn-toolbar .p-dropdown-label').first()).toHaveText('Nimi');
    // Within each author group (own name, pen name, collaborations) the titles are in order.
    const own = await page.getByRole('region', { name: 'Stephen King', exact: true }).locator('.pn-r-t a').allTextContents();
    expect(own.length).toBe(75);
    expect(own).toEqual([...own].sort((a, b) => a.localeCompare(b, 'fi')));
    await page.locator('.pn-toolbar .p-dropdown').first().click();
    await page.getByRole('option', { name: 'Alkuteoksen vuosi', exact: true }).click();
    await expect(page).toHaveURL(/jarjestys=alkuvuosi/);
    await expect(newPage(page)).toBeVisible();
    await expect(page.locator('.pn-toolbar .p-dropdown-label').first()).toHaveText('Alkuteoksen vuosi');
    await expect(page.locator('.pn-group-h').first()).toContainText('luku');
});

test('pen names: a person who used one and a pen name shared by several writers', async ({ adminPage: page }) => {
    await openNew(page, KING);
    await expect(fact(page, 'Salanimi')).toHaveText('Richard Bachman');
    await expect(fact(page, 'Salanimi').getByRole('link')).toHaveAttribute('href', '/people/2712');
    const kirous = page.locator('.pn-row', { has: page.getByRole('link', { name: 'Kirous', exact: true }) });
    await expect(kirous.locator('.pn-r-sub')).toContainText('nimellä Richard Bachman');

    await openNew(page, HUNTER);
    await expect(fact(page, 'Oikeat henkilöt').getByRole('link')).toHaveCount(8);
    await expect(page.locator('.pn-portrait')).toHaveCount(0);
});

test('the Tekijä row picks books by pen name or collaboration; King\'s Bachman books', async ({ adminPage: page }) => {
    await openNew(page, KING);
    const credits = page.getByRole('group', { name: 'Tekijä' });
    await expect(credits.getByRole('button')).toHaveText([/^Kaikki\s*81$/, /^Stephen King\s*75$/, /^Richard Bachman\s*2$/,
        /^Stephen King & Owen King\s*1$/, /^Stephen King & Peter Straub\s*2$/, /^Stephen King & Richard Chizmar\s*1$/]);
    await credits.getByRole('button', { name: /^Richard Bachman/ }).click();
    await expect(page).toHaveURL(/tekija=2712/);
    await expect(page.locator('.pn-row')).toHaveCount(2);
    for (const sub of await page.locator('.pn-row .pn-r-sub').allTextContents()) expect(sub).toContain('nimellä Richard Bachman');
    await expect(page.locator('.pn-result')).toContainText('Näytetään 2 / 81');
    await expect(page.locator('.pn-result')).toContainText('Richard Bachman ×');
    await page.getByRole('button', { name: 'Tyhjennä' }).click();
    await expect(page).not.toHaveURL(/tekija=/);
    await expect(page.locator('.pn-row')).toHaveCount(81);
});

test('collaborations are grouped and named, as on the old page (Anne Leinonen)', async ({ adminPage: page }) => {
    await openNew(page, LEINONEN);
    // Sorted by title (the default): own name first, then each collaboration.
    await expect(page.locator('.pn-group-h')).toHaveText([/^Anne Leinonen\s*14$/, /^Anne Leinonen & Eija Laitinen\s*1$/,
        /^Anne Leinonen & Eija Lappalainen\s*4$/, /^Anne Leinonen & Petri Laine\s*1$/]);
    const routasisarukset = page.locator('.pn-row', { has: page.getByRole('link', { name: 'Routasisarukset', exact: true }) });
    await expect(routasisarukset.locator('.pn-r-sub')).toContainText('yhdessä Eija Lappalainen');
    await page.getByRole('group', { name: 'Tekijä' }).getByRole('button', { name: /^Anne Leinonen & Eija Lappalainen/ }).click();
    await expect(page.locator('.pn-row')).toHaveCount(4);

    // Stories: her three pen names, and her many collaborations folded into one button.
    await page.goto(`/people/${LEINONEN}?osio=novellit`);
    const credits = page.getByRole('group', { name: 'Tekijä' });
    // Counts come from production data and grow: check that they add up, not their values.
    await expect(credits.getByRole('button')).toHaveText([/^Kaikki\s*\d+$/, /^Anne Leinonen\s*\d+$/, /^Aimo-Inari Holappa\s*1$/,
        /^Impi Kure\s*1$/, /^Kalervo Rauta-Kalske\s*1$/, /^Yhdessä muiden kanssa\s*\d+$/], { timeout: 20000 });
    const counts = (await credits.getByRole('button').allInnerTexts()).map(t => Number(t.replace(/\D/g, '')));
    expect(counts[0]).toBe(counts.slice(1).reduce((a, b) => a + b, 0));
    const together = counts[counts.length - 1];
    await credits.getByRole('button', { name: /^Impi Kure/ }).click();
    await expect(page.locator('.pn-row')).toHaveCount(1);
    await expect(page.locator('.pn-row .pn-r-sub')).toContainText('nimellä Impi Kure');
    await credits.getByRole('button', { name: /^Yhdessä muiden kanssa/ }).click();
    await expect(page.locator('.pn-row')).toHaveCount(together);
});

test('a writer behind a shared pen name gets only their own books under it (Cherith Baldry, Erin Hunter)', async ({ adminPage: page }) => {
    // The old page's rule: a book under the shared name counts when its credit's real person is unset or this person.
    await openNew(page, 2054, '?tekija=' + HUNTER);
    await expect(page.getByRole('link', { name: 'Auringon polku', exact: true })).toBeVisible({ timeout: 20000 });
    await expect(page.getByRole('link', { name: 'Aamunkoi', exact: true })).toHaveCount(0); // Kate Cary's
    // 36 of the 94 Erin Hunter works are hers; the tab no longer counts the others.
    const teokset = Number((await tab(page, /^Teokset/).innerText()).replace(/\D/g, ''));
    expect(teokset).toBeLessThan(94);
});

test('an admin\'s visit looks for a picture on Wikimedia when the person has none, shows it and saves it', async ({ adminPage: page }) => {
    // As on the old page. The backend's lookup goes to Wikimedia, so the test answers for it and for the saves.
    const NO_IMAGE = 874; // James W. Kunetka: no image record of their own or through an alias, no Wikidata id
    const found = { url: 'https://upload.wikimedia.org/test/kunetka.jpg', description_url: 'https://commons.wikimedia.org/wiki/File:Kunetka.jpg',
        credit: '<a href="x">Kuvaaja</a>', license: 'CC BY-SA 4.0', score: 1 };
    const saved: { url: string; body: unknown }[] = [];
    await page.route(`**/api/person/${NO_IMAGE}/images?limit=1`, route => route.fulfill({ json: [found] }));
    await page.route(new RegExp(`/api/person/${NO_IMAGE}/(images|links)$`), route => {
        if (route.request().method() !== 'POST') return route.fallback();
        saved.push({ url: route.request().url(), body: route.request().postDataJSON() });
        return route.fulfill({ json: { response: 'ok' } });
    });
    await openNew(page, NO_IMAGE);
    await expect(page.locator('img.pn-portrait')).toHaveAttribute('src', found.url, { timeout: 20000 });
    await expect(page.locator('.pn-credit')).toHaveText('Kuva: Kuvaaja, CC BY-SA 4.0');
    await expect(page.getByText('Kuva lisätty')).toBeVisible();
    await expect.poll(() => saved.length).toBe(2);
    expect(saved.find(x => x.url.endsWith('/images'))!.body).toEqual({ src: found.url, attr: 'Kuvaaja', license: 'CC BY-SA 4.0' });
    expect(saved.find(x => x.url.endsWith('/links'))!.body).toEqual({ link: found.description_url, description: 'Wikimedia Commons' });
});

test('no Wikimedia lookup when an admin chose "Ei kuvaa", and a lookup that finds nothing says so', async ({ adminPage: page }) => {
    const lookups: string[] = [];
    page.on('request', r => { if (/\/api\/person\/\d+\/images\?limit=/.test(r.url())) lookups.push(r.url()); });
    await openNew(page, 1); // Barry Unsworth: "Ei kuvaa"
    await page.waitForLoadState('networkidle');
    expect(lookups).toEqual([]);
    await expect(page.locator('img.pn-portrait')).toHaveCount(0);

    await page.route('**/api/person/888/images?limit=1', route => route.fulfill({ json: [] }));
    await openNew(page, 888); // Eugène Sue: no image record
    await expect(page.getByText('Kuvia ei löytynyt')).toBeVisible({ timeout: 20000 });
    await expect(page.locator('img.pn-portrait')).toHaveCount(0);
});

test('a book the user owns is marked before its title', async ({ adminPage: page }) => {
    const me = await page.evaluate(() => JSON.parse(localStorage.getItem('user') ?? '{}').id);
    await page.route(`**/api/people/${LE_GUIN}`, async route => {
        const response = await route.fetch();
        const person = await response.json();
        const work = person.works.find((w: { title: string }) => w.title === 'Pimeyden vasen käsi');
        work.editions[0].owners = [{ id: me, name: 'Test Admin' }];
        await route.fulfill({ response, json: person });
    });
    await openNew(page, LE_GUIN);
    const row = page.locator('.pn-row', { has: page.getByRole('link', { name: 'Pimeyden vasen käsi', exact: true }) });
    const title = row.locator('.pn-r-t');
    await expect(title.getByRole('img', { name: /^Omistat: \d{4}/ })).toBeVisible();
    // The mark comes before the title, and the printings list has none.
    expect(await title.evaluate(el => el.firstElementChild?.classList.contains('pn-mark'))).toBe(true);
    await expect(row.locator('.pn-r-eds .pn-mark')).toHaveCount(0);
});

test('roles get their own row only when there is more than one', async ({ adminPage: page }) => {
    await openNew(page, MAKELA);
    const roles = page.getByRole('group', { name: 'Rooli' });
    await expect(roles.getByRole('button')).toHaveText([/^Kirjoittanut\s*7$/, /^Kääntänyt\s*28$/, /^Kansikuva\s*1$/]);
    await roles.getByRole('button', { name: /^Kääntänyt/ }).click();
    await expect(page).toHaveURL(/rooli=kaantaja/);
    await expect(page.locator('.pn-row')).toHaveCount(28);

    await openNew(page, LE_GUIN);
    await expect(page.getByRole('group', { name: 'Rooli' })).toHaveCount(0);
});

test('Kannet shows the books as covers, and the choice is in the URL', async ({ adminPage: page }) => {
    await openNew(page, KING);
    await page.locator('.p-selectbutton').getByText('Kannet', { exact: true }).click();
    await expect(page).toHaveURL(/nakyma=kannet/);
    await expect(page.locator('.pn-covers a')).toHaveCount(81);
});

// PrimeReact keeps an empty overlay layer in the page; an open gallery has its content in it.
const gallery = (page: Page) => page.locator('.p-galleria-mask .p-galleria');
const ORIGINAL = /\/static\/images\/books\/[^/]+\.(jpe?g|png|webp)$/i;

test('a book row\'s cover opens full size; several covers open a gallery of the book\'s covers', async ({ adminPage: page }) => {
    await openNew(page, LE_GUIN);
    await newPage(page).getByRole('button', { name: 'Suurenna kansikuva: Pimeyden vasen käsi' }).click();
    await expect(gallery(page)).toBeVisible();
    await expect(gallery(page).locator('img.wn-gallery-img')).toHaveAttribute('src', ORIGINAL);
    await expect(gallery(page).locator('.wn-gallery-cap')).toHaveText('1. painos 1976, WSOY');
    await expect(gallery(page).locator('img.wn-gallery-thumb')).toHaveCount(2);
    await gallery(page).locator('.p-galleria-close').click();
    await expect(gallery(page)).toHaveCount(0);
    await expect(page).toHaveURL(new RegExp(`/people/${LE_GUIN}`));
    // One cover: the full-size image alone, no thumbnails, and both arrows disabled (nowhere to go).
    await openNew(page, TAN);
    await newPage(page).getByRole('button', { name: 'Suurenna kansikuva: Siltavaltakunta' }).click();
    await expect(gallery(page).locator('img.wn-gallery-img')).toHaveAttribute('src', ORIGINAL);
    await expect(gallery(page).locator('img.wn-gallery-thumb')).toHaveCount(0);
    await expect(gallery(page).locator('.p-galleria-item-prev')).toBeDisabled();
    await expect(gallery(page).locator('.p-galleria-item-next')).toBeDisabled();
});

test('a click on the gallery image zooms in at that point and out again; a drag pans; another cover starts unzoomed', async ({ adminPage: page }) => {
    await openNew(page, LE_GUIN);
    await newPage(page).getByRole('button', { name: 'Suurenna kansikuva: Pimeyden vasen käsi' }).click();
    const zoom = gallery(page).getByRole('button', { name: 'Suurenna kuva' });
    const img = gallery(page).locator('img.wn-gallery-img');
    await expect(zoom).toHaveAttribute('aria-pressed', 'false');
    // measured after the opening animation, which starts at 70 % scale
    await expect(gallery(page)).not.toHaveClass(/p-galleria-enter-active/);
    const fit = (await img.boundingBox())!;
    // click near the bottom right corner: the zoomed view scrolls there
    await img.click({ position: { x: fit.width * 0.8, y: fit.height * 0.8 } });
    const zoomed = gallery(page).getByRole('button', { name: 'Pienennä kuva' });
    await expect(zoomed).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(async () => (await img.boundingBox())!.width).toBeGreaterThanOrEqual(fit.width * 1.9);
    const view = gallery(page).locator('.wn-zoom-view');
    // the view grows as far as the screen allows (here the 1,000 px tall zoom doesn't fit 720 px, so it scrolls),
    // and the whole gallery, caption and thumbnails included, stays on screen
    expect((await view.boundingBox())!.height).toBeGreaterThan(fit.height);
    const whole = (await gallery(page).boundingBox())!;
    expect(whole.y).toBeGreaterThanOrEqual(0);
    expect(whole.y + whole.height).toBeLessThanOrEqual(720 + 1);
    const at = await view.evaluate(v => ({ x: v.scrollLeft, y: v.scrollTop, maxY: v.scrollHeight - v.clientHeight }));
    expect(at.y).toBeGreaterThan(at.maxY * 0.4);
    // a drag pans the image and does not zoom out
    const box = (await view.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2 + 120, { steps: 6 });
    await page.mouse.up();
    expect(await view.evaluate(v => v.scrollTop)).toBeLessThan(at.y - 60);
    await expect(zoomed).toHaveAttribute('aria-pressed', 'true');
    // the keyboard works too: Enter zooms out
    await zoomed.focus();
    await page.keyboard.press('Enter');
    await expect(zoom).toHaveAttribute('aria-pressed', 'false');
    await expect.poll(async () => Math.round((await img.boundingBox())!.width)).toBe(Math.round(fit.width));
    // zoom in, move to the next cover: it starts fitted
    await img.click();
    await expect(zoomed).toBeVisible();
    await gallery(page).locator('.p-galleria-item-next').click();
    await expect(gallery(page).locator('.wn-gallery-cap')).toHaveText('2. painos 1986, WSOY');
    await expect(gallery(page).getByRole('button', { name: 'Suurenna kuva' })).toHaveAttribute('aria-pressed', 'false');
});

test('a zoomed cover that fits the screen is shown whole, without scrolling', async ({ adminPage: page }) => {
    await page.setViewportSize({ width: 1600, height: 1400 });
    await openNew(page, LE_GUIN);
    await newPage(page).getByRole('button', { name: 'Suurenna kansikuva: Pimeyden vasen käsi' }).click();
    await expect(gallery(page)).not.toHaveClass(/p-galleria-enter-active/);
    const img = gallery(page).locator('img.wn-gallery-img');
    const fit = (await img.boundingBox())!;
    await img.click();
    await expect(gallery(page).getByRole('button', { name: 'Pienennä kuva' })).toBeVisible();
    // 2x of a 333 x 500 file: 666 x 1,000, which fits 1,600 x 1,400 with the caption and thumbnails
    await expect.poll(async () => Math.round((await img.boundingBox())!.height)).toBe(Math.round(fit.height * 2));
    const view = gallery(page).locator('.wn-zoom-view');
    const fits = await view.evaluate(v => v.scrollHeight <= v.clientHeight + 1 && v.scrollWidth <= v.clientWidth + 1);
    expect(fits).toBe(true);
    const shown = (await img.boundingBox())!;
    expect(shown.y).toBeGreaterThanOrEqual(0);
    expect(shown.y + shown.height).toBeLessThanOrEqual(1400);
});

test('on a phone the close button stays clickable over a zoomed cover', async ({ adminPage: page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await openNew(page, LE_GUIN);
    await newPage(page).getByRole('button', { name: 'Suurenna kansikuva: Pimeyden vasen käsi' }).click();
    await expect(gallery(page)).not.toHaveClass(/p-galleria-enter-active/);
    await gallery(page).locator('img.wn-gallery-img').click();
    await expect(gallery(page).getByRole('button', { name: 'Pienennä kuva' })).toBeVisible();
    // a plain click: Playwright fails it if the image is on top
    await gallery(page).locator('.p-galleria-close').click({ timeout: 3000 });
    await expect(gallery(page)).toHaveCount(0);
});

test('the cover gallery closes on a click outside the image and its controls, not on the image', async ({ adminPage: page }) => {
    await openNew(page, LE_GUIN);
    await newPage(page).getByRole('button', { name: 'Suurenna kansikuva: Pimeyden vasen käsi' }).click();
    await expect(gallery(page)).toBeVisible();
    // several covers: the arrows work
    await expect(gallery(page).locator('.p-galleria-item-next')).toBeEnabled();
    // a click on the image zooms (in, then out again), never closes
    await gallery(page).locator('img.wn-gallery-img').click();
    await gallery(page).locator('img.wn-gallery-img').click();
    await gallery(page).locator('img.wn-gallery-thumb').first().click();
    await expect(gallery(page)).toBeVisible();
    // the printing's caption is under the image, not over it
    const img = await gallery(page).locator('img.wn-gallery-img').boundingBox();
    const cap = await gallery(page).locator('.p-galleria-caption').boundingBox();
    expect(cap!.y).toBeGreaterThanOrEqual(img!.y + img!.height - 1);
    // the dark backdrop, top-left corner, away from the image and the close button
    await page.locator('.p-galleria-mask').click({ position: { x: 10, y: 200 } });
    await expect(gallery(page)).toHaveCount(0);
});

test('Kannet: the gallery goes through every cover of the books shown, from the one clicked; the title goes to the work', async ({ adminPage: page }) => {
    await openNew(page, LE_GUIN, '?nakyma=kannet');
    const buttons = newPage(page).locator('.pn-covers .pn-cover-btn');
    const tiles = await buttons.count();
    expect(tiles).toBeGreaterThan(2);
    const tile = newPage(page).locator('.pn-covers > *').filter({ hasText: 'Pimeyden vasen käsi' }).first();
    await tile.getByRole('button', { name: 'Suurenna kansikuva: Pimeyden vasen käsi' }).click();
    await expect(gallery(page).locator('img.wn-gallery-img')).toHaveAttribute('src', ORIGINAL);
    // each image names its book, as the gallery now spans books
    await expect(gallery(page).locator('.wn-gallery-cap')).toHaveText('Pimeyden vasen käsi · 1. painos 1976, WSOY');
    // at least one cover per tile, more where a book has several (Pimeyden vasen käsi has 2)
    expect(await gallery(page).locator('img.wn-gallery-thumb').count()).toBeGreaterThan(tiles);
    await gallery(page).locator('.p-galleria-item-next').click();
    await expect(gallery(page).locator('.wn-gallery-cap')).toHaveText('Pimeyden vasen käsi · 2. painos 1986, WSOY');
    await gallery(page).locator('.p-galleria-item-next').click();
    await expect(gallery(page).locator('.wn-gallery-cap')).not.toHaveText(/^Pimeyden vasen käsi/);
    await gallery(page).locator('.p-galleria-close').click();
    await expect(page).toHaveURL(/nakyma=kannet/);
    await tile.getByRole('link', { name: 'Pimeyden vasen käsi' }).click();
    await expect(page).toHaveURL(/\/works\/\d+$/);
});

test('under 10 books: no filters, but Lista / Kannet when the books have covers', async ({ adminPage: page }) => {
    await openNew(page, STOWELL);
    await expect(newPage(page).getByRole('button', { name: /Suodata ja järjestä/ })).toHaveCount(0);
    await expect(newPage(page).getByRole('group', { name: 'Tyyppi' })).toHaveCount(0);
    const view = newPage(page).locator('.p-selectbutton[aria-label="Näkymä"]');
    await expect(view).toBeVisible();
    await view.getByText('Kannet', { exact: true }).click();
    await expect(page).toHaveURL(/nakyma=kannet/);
    await expect(newPage(page).locator('.pn-covers .pn-cover-btn')).toHaveCount(3);
    await view.getByText('Lista', { exact: true }).click();
    await expect(newPage(page).locator('.pn-covers')).toHaveCount(0);
});

// Lehdet: magazine issues as rows like the books, their covers in the gallery (they didn't show at all before: image_src).
const issueGallery = (page: Page) => page.locator('.p-galleria-mask .p-galleria');

test('Lehdet: role row, rows grouped by magazine with covers and the issue link, magazine chips and the year sort', async ({ adminPage: page }) => {
    await openNew(page, HILTUNEN, '?osio=lehdet');
    const panel = newPage(page);
    const roles = panel.getByRole('group', { name: 'Rooli' });
    await expect(roles.getByRole('button')).toHaveText([/Kansikuva\s*35/, /Päätoimittaja\s*3/]);
    await expect(roles.getByRole('button', { name: /Kansikuva/ })).toHaveAttribute('aria-pressed', 'true');
    // grouped by magazine by default (Lehti), each with its count
    await expect(panel.locator('.pn-group-h')).toHaveText([/Aikakone\s*1/, /Kosmoskynä\s*1/, /Legolas\s*6/, /Marvin the Lehti\s*13/,
        /Mustainmaan Sotahuuto\s*1/, /Spin\s*2/, /Tähtivaeltaja\s*11/]);
    // a row: the cover, the issue link (the old row's link), its own title, year and pages
    const row = panel.locator('.pn-row').filter({ has: page.getByRole('link', { name: 'Marvin the Lehti 4/1992' }) });
    await expect(row.getByRole('link', { name: 'Marvin the Lehti 4/1992' })).toHaveAttribute('href', '/issues/943');
    await expect(row.locator('.pn-r-sub')).toHaveText('Dark Valley');
    await expect(row.locator('.pn-r-eds')).toHaveText('1992 · 28 sivua');
    await expect(row.getByRole('button', { name: 'Suurenna kansikuva: Marvin the Lehti 4/1992' })).toBeVisible();
    await expect(panel.locator('.pn-cover-btn')).toHaveCount(35);
    // toolbar from 10: the magazines are the chips
    const chips = panel.getByRole('group', { name: 'Lehti' });
    await expect(chips.getByRole('button')).toHaveText([/Kaikki\s*35/, /Aikakone\s*1/, /Kosmoskynä\s*1/, /Legolas\s*6/,
        /Marvin the Lehti\s*13/, /Mustainmaan Sotahuuto\s*1/, /Spin\s*2/, /Tähtivaeltaja\s*11/]);
    await chips.getByRole('button', { name: /^Legolas/ }).click();
    await expect(panel.locator('.pn-row')).toHaveCount(6);
    await expect(page).toHaveURL(/tyyppi=legolas/);
    await chips.getByRole('button', { name: /^Kaikki/ }).click();
    // the name filter matches the magazine and number, and the issue's own title
    await panel.getByRole('textbox', { name: 'Suodata nimellä' }).fill('Dark Valley');
    await expect(panel.locator('.pn-row')).toHaveCount(1);
    await panel.getByRole('textbox', { name: 'Suodata nimellä' }).fill('Marvin');
    await expect(panel.locator('.pn-row')).toHaveCount(13);
    await panel.getByRole('textbox', { name: 'Suodata nimellä' }).fill('');
    // Vuosi: by decade
    await expect(panel.locator('.pn-toolbar .p-dropdown-label').first()).toHaveText('Lehti');
    await panel.locator('.pn-toolbar .p-dropdown').first().click();
    // the issue list's own options, not the books'
    await expect(page.getByRole('option')).toHaveText(['Lehti', 'Vuosi']);
    await page.getByRole('option', { name: 'Vuosi', exact: true }).click();
    await expect(page).toHaveURL(/jarjestys=alkuvuosi/);
    await expect(panel.locator('.pn-group-h')).toHaveText([/1980-luku\s*3/, /1990-luku\s*21/, /2000-luku\s*6/, /2010-luku\s*3/, /2020-luku\s*2/]);
    await expect(panel.locator('.pn-row').first().getByRole('link')).toHaveText('Tähtivaeltaja 3 / 1988');
});

test('Lehdet: a cover opens the gallery of every cover shown, from the one clicked, in order', async ({ adminPage: page }) => {
    await openNew(page, HILTUNEN, '?osio=lehdet');
    await newPage(page).getByRole('button', { name: 'Suurenna kansikuva: Aikakone 2 / 1992' }).click();
    const g = issueGallery(page);
    await expect(g.locator('.wn-gallery-cap')).toHaveText('Aikakone 2 / 1992');
    await expect(g.locator('img.wn-gallery-img')).toHaveAttribute('src', /\/static\/images\/magazines\/[^/]+\.(jpe?g|png|webp)$/i);
    await expect(g.locator('img.wn-gallery-thumb')).toHaveCount(35);
    await g.locator('.p-galleria-item-next').click();
    await expect(g.locator('.wn-gallery-cap')).toHaveText('Kosmoskynä 3/1996');
});

test('Lehdet: a role under 10 issues has no filters but Lista / Kannet; the role and view are in the URL', async ({ adminPage: page }) => {
    await openNew(page, HILTUNEN, '?osio=lehdet');
    const panel = newPage(page);
    await panel.getByRole('group', { name: 'Rooli' }).getByRole('button', { name: /Päätoimittaja/ }).click();
    await expect(page).toHaveURL(/rooli=paatoimittaja/);
    await expect(panel.locator('.pn-row')).toHaveCount(3);
    await expect(panel.getByRole('group', { name: 'Lehti' })).toHaveCount(0);
    await expect(panel.getByRole('button', { name: /Suodata ja järjestä/ })).toHaveCount(0);
    const view = panel.locator('.p-selectbutton[aria-label="Näkymä"]');
    await view.getByText('Kannet', { exact: true }).click();
    await expect(page).toHaveURL(/nakyma=kannet/);
    const tiles = panel.locator('.pn-covers > *');
    await expect(tiles).toHaveCount(3);
    await tiles.first().getByRole('button').click();
    await expect(issueGallery(page).locator('img.wn-gallery-thumb')).toHaveCount(3);
    await issueGallery(page).locator('.p-galleria-close').click();
    const first = tiles.first().getByRole('link');
    const href = await first.getAttribute('href');
    expect(href).toMatch(/^\/issues\/\d+$/);
    await first.click();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
});

test('Lehdet: issues without a cover get a placeholder and stay out of the gallery (Leinonen)', async ({ adminPage: page }) => {
    await openNew(page, LEINONEN, '?osio=lehdet');
    const panel = newPage(page);
    await expect(panel.getByRole('group', { name: 'Rooli' }).getByRole('button').first()).toHaveText(/Päätoimittaja\s*53/);
    const covers = await panel.locator('.pn-cover-btn').count();
    expect(covers).toBeLessThan(await panel.locator('.pn-row').count());
    await expect(panel.locator('.pn-row .pn-thumb.pn-none').first()).toBeVisible();
    await panel.locator('.pn-cover-btn').first().click();
    await expect(issueGallery(page).locator('img.wn-gallery-thumb')).toHaveCount(covers);
    await issueGallery(page).locator('.p-galleria-close').click();
    await expectAccessible(page, { include: '[data-person-page="uusi"]' });
});

test('a person with one cover: a sentence, and a heading instead of tabs', async ({ adminPage: page }) => {
    await openNew(page, TAN);
    await expect(page.locator('.pn-summary')).toHaveText('Kansikuva kirjaan Siltavaltakunta (Danielle L. Jensen), Docendo 2019.');
    await expect(page.getByRole('tablist')).toHaveCount(0);
    await expect(page.locator('.pn-onegroup')).toHaveText(/Teokset\s*1/);
});

test('the admin pencil opens the work in the edit dialog', async ({ adminPage: page }) => {
    await openNew(page, LE_GUIN);
    await page.getByRole('button', { name: 'Muokkaa teosta Maameren velho' }).click();
    const dialog = page.getByRole('dialog', { name: 'Muokkaa teosta Maameren velho' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Tallenna' })).toBeVisible({ timeout: 20000 });
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
});

test('on a phone the page fits the screen and the filters fold into a sheet', async ({ adminPage: page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openNew(page, KING);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await expect(page.getByLabel('Suodata nimellä')).toBeHidden();
    await page.getByRole('button', { name: /^Suodata ja järjestä/ }).click();
    const sheet = page.locator('.p-sidebar');
    await expect(sheet.getByLabel('Suodata nimellä')).toBeVisible();
});

test('the new page has the site\'s own background, light and dark, not a grey box inside it', async ({ adminPage: page }) => {
    const backgrounds = () => page.evaluate(() => [
        getComputedStyle(document.body).backgroundColor,
        getComputedStyle(document.querySelector('[data-person-page="uusi"]')!).backgroundColor,
    ]);
    await openNew(page, LE_GUIN);
    const [site, person] = await backgrounds();
    expect(person).toBe(site);

    await page.emulateMedia({ colorScheme: 'dark' });
    await expect.poll(async () => (await backgrounds())[0]).not.toBe(site);
    const [darkSite, darkPerson] = await backgrounds();
    expect(darkPerson).toBe(darkSite);
});

test('the new person page has no accessibility violations', async ({ adminPage: page }) => {
    await openNew(page, LE_GUIN);
    await page.waitForLoadState('networkidle');
    await expectAccessible(page, { include: '[data-person-page="uusi"]' });
    // And with the description open.
    await page.getByRole('button', { name: 'Näytä kuvaus' }).click();
    await expectAccessible(page, { include: '[data-person-page="uusi"]' });
});

// Issue #99: as on the publisher page (#90), a genre in Genret filters the book lists; it opens a book tab with that genre.
test('a genre in Genret filters the books, from any tab; a second click, the chip or Tyhjennä clears it (#99)', async ({ adminPage: page }) => {
    await openNew(page, LE_GUIN, '?osio=novellit');
    const genres = page.getByRole('complementary', { name: 'Lisätiedot' });
    const sf = genres.getByRole('button', { name: /^Science Fiction/ });
    await expect(sf).toHaveAttribute('aria-pressed', 'false');
    const sfCount = Number((await sf.locator('b').innerText()).replace(/\D/g, ''));
    await sf.click();
    await expect(page).toHaveURL(/genre=SF/);
    await expect(page).not.toHaveURL(/osio=/);
    await expect(page.getByRole('tab', { name: /^Teokset/ })).toHaveAttribute('aria-selected', 'true');
    await expect(sf).toHaveAttribute('aria-pressed', 'true');
    const result = page.locator('.pn-result');
    await expect(result).toContainText(/Näytetään \d+ \/ \d+/);
    await expect(result.getByRole('button', { name: 'Poista genrerajaus' })).toHaveText('Science Fiction ×');
    const rows = page.locator('#pn-panel .pn-row');
    expect(await rows.count()).toBeGreaterThan(0);
    expect(await rows.count()).toBeLessThanOrEqual(sfCount);
    for (const r of await rows.allInnerTexts()) expect(r).toContain('Science Fiction');
    // another genre replaces it; a second click clears it
    await genres.getByRole('button', { name: /^Fantasia/ }).click();
    await expect(page).toHaveURL(/genre=F(&|$)/);
    await expect(sf).toHaveAttribute('aria-pressed', 'false');
    await genres.getByRole('button', { name: /^Fantasia/ }).click();
    await expect(page).not.toHaveURL(/genre=/);
    // the chip and Tyhjennä clear it too
    await sf.click();
    await result.getByRole('button', { name: 'Poista genrerajaus' }).click();
    await expect(page).not.toHaveURL(/genre=/);
    await sf.click();
    await result.getByRole('button', { name: 'Tyhjennä' }).click();
    await expect(page).not.toHaveURL(/genre=/);
    await expect(genres.locator('[aria-pressed="true"]')).toHaveCount(0);
});
