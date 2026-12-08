import { test, expect } from '../fixtures/auth';
import { Page, Route } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';

// Short story adaptations (docs/ui-redesign/pages/sovitukset.md, "Short stories and book series", Part 3) on the backend's E2E
// seed (tests/scripts/setup_e2e_db.py): Rita Hayworth ja Shawshankin vankila (935, Stephen King, 1982) is tagged elokuva and
// links the 1994 film (TMDb + IMDb); it is in the collection Kauhun vuodenajat (3658), which has no adaptation link of its own.
// Lisää sovitus is answered by a stand-in (page.route); the backend's own tests cover saving adaptations.
const STORY = 935;
const STORY_TITLE = 'Rita Hayworth ja Shawshankin vankila';
const COLLECTION = 3658;
const PLAIN_STORY = 932; // Usva: no adaptations
const FILM_TEXT = /Rita Hayworth – avain pakoon \(The Shawshank Redemption\)\s*·\s*Frank Darabont\s*·\s*1994/;
const TMDB = 'https://www.themoviedb.org/movie/278';
const IMDB = 'https://www.imdb.com/title/tt0111161/';

type VersionKey = 'suomisf.workPageVersion' | 'suomisf.shortPageVersion';
async function version(page: Page, key: VersionKey, value: 'uusi' | 'nykyinen') {
    await page.goto('/faq');
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, value]);
}

// Two tests save story 935's links (a second line or link on it would break the others' exact lines): one at a time.
test.describe.configure({ mode: 'serial' });

const editDialog = (page: Page) => page.getByRole('dialog', { name: 'Muokkaa sovituksia' });
const filmCard = (page: Page) => editDialog(page).getByRole('region', { name: /^Rita Hayworth – avain pakoon/ });
const noSidewaysScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

test.describe('story page', () => {
    test('new page: the Sovitukset section with both admin buttons, counted in the facts', async ({ adminPage: page }) => {
        await version(page, 'suomisf.shortPageVersion', 'uusi');
        await page.goto(`/shorts/${STORY}`);
        const section = page.locator('section#sovitukset');
        await expect(section.getByRole('heading', { name: 'Sovitukset' })).toBeVisible({ timeout: 20000 });
        await expect(section.locator('.sv-line')).toHaveText([FILM_TEXT]);
        await expect(section.locator('.sv-line').getByRole('link')).toHaveText(['TMDb', 'IMDb']);
        await expect(section.locator('.sv-via')).toHaveCount(0);
        await expect(page.getByRole('link', { name: '1 sovitus ↓' })).toHaveAttribute('href', '#sovitukset');
        await expect(section.getByRole('button', { name: 'Muokkaa sovituksia' })).toBeVisible();
        await expect(section.getByRole('button', { name: 'Lisää sovitus' })).toBeVisible();
        // the adaptation links are in the section only
        await expect(page.locator('.sn-facts').locator(`a[href="${TMDB}"]`)).toHaveCount(0);
        await expectAccessible(page);
    });

    test('old page: the Sovitukset tab, and the SpeedDial items', async ({ adminPage: page }) => {
        await version(page, 'suomisf.shortPageVersion', 'nykyinen');
        await page.goto(`/shorts/${STORY}`);
        await page.getByRole('tab', { name: 'Sovitukset' }).click({ timeout: 20000 });
        await expect(page.locator('.sv-embed .sv-line')).toHaveText([FILM_TEXT]);
        await expect(page.locator('main.person-page .p-card').locator(`a[href="${TMDB}"]`)).toHaveCount(0);
        await page.locator('.fixed-dial .p-speeddial-button').click();
        await expect(page.locator('a.p-speeddial-action[aria-label="Lisää sovitus"]')).toBeVisible();
        await page.locator('a.p-speeddial-action[aria-label="Muokkaa sovituksia"]').click();
        await expect(filmCard(page)).toBeVisible();
        await expectAccessible(page, { include: '.p-dialog' });
    });

    test('a link added in the story form shows on both story pages; the adaptation links stay out of the list', async ({ adminPage: page }) => {
        test.setTimeout(90_000);
        const url = 'https://example.org/e2e-story-link';
        const site = 'E2E_TEST linkki';
        const openForm = async () => {
            await page.locator('.fixed-dial .p-speeddial-button').click({ timeout: 20000 });
            await page.locator('a.p-speeddial-action[aria-label="Muokkaa"]').click();
            const form = page.locator('.p-dialog').filter({ has: page.locator('.p-dialog-title', { hasText: 'Muokkaa novellia' }) });
            await expect(form.getByRole('region', { name: 'Linkit' })).toBeVisible();
            return form;
        };
        await version(page, 'suomisf.shortPageVersion', 'uusi');
        await page.goto(`/shorts/${STORY}`);
        let form = await openForm();
        const links = form.getByRole('region', { name: 'Linkit' });
        // the seeded adaptation links are ordinary rows in the form
        await expect(links.getByRole('textbox', { name: 'Osoite' })).toHaveCount(2);
        await expect(links.getByRole('textbox', { name: 'Osoite' }).first()).toHaveValue(TMDB);
        await links.getByRole('button', { name: 'Lisää linkki' }).click();
        await links.getByRole('textbox', { name: 'Osoite' }).nth(2).fill(url);
        // the site field's dropdown offers the story links' descriptions
        await links.locator('.p-autocomplete-dropdown').nth(2).click();
        // picked, not dismissed with Escape: Escape would ask to close the form
        await page.locator('.p-autocomplete-panel').getByRole('option', { name: 'e2e-sovitukset' }).click();
        await expect(page.locator('.p-autocomplete-panel')).toHaveCount(0);
        await links.getByRole('combobox', { name: 'Sivusto' }).nth(2).fill(site);
        await form.getByRole('button', { name: 'Tallenna' }).click();
        await expect(form).toBeHidden({ timeout: 20000 });
        try {
            const facts = page.locator('.sn-facts');
            await expect(facts.getByRole('link', { name: site })).toHaveAttribute('href', url, { timeout: 20000 });
            await expect(facts.locator(`a[href="${TMDB}"], a[href="${IMDB}"]`)).toHaveCount(0);
            await expect(page.locator('section#sovitukset .sv-line')).toHaveText([FILM_TEXT]);

            await version(page, 'suomisf.shortPageVersion', 'nykyinen');
            await page.goto(`/shorts/${STORY}`);
            const card = page.locator('main.person-page .p-card');
            await expect(card.getByRole('link', { name: site })).toHaveAttribute('href', url, { timeout: 20000 });
            await expect(card.locator(`a[href="${TMDB}"], a[href="${IMDB}"]`)).toHaveCount(0);
        } finally {
            // leave the story's links as seeded
            await version(page, 'suomisf.shortPageVersion', 'uusi');
            await page.goto(`/shorts/${STORY}`);
            form = await openForm();
            await form.getByRole('button', { name: `Poista linkki ${site}` }).click();
            await form.getByRole('button', { name: 'Tallenna' }).click();
            await expect(form).toBeHidden({ timeout: 20000 });
        }
        await expect(page.locator('.sn-facts').getByRole('link', { name: site })).toHaveCount(0, { timeout: 20000 });
    });

    test('old page: an adaptation link saved in the story form shows in the Sovitukset tab at once, not among the links', async ({ adminPage: page }) => {
        test.setTimeout(90_000);
        // the E2E backend has no TMDb token: the new line says its details are not read yet
        const url = 'https://www.themoviedb.org/movie/9980002';
        const form = page.locator('.p-dialog').filter({ has: page.locator('.p-dialog-title', { hasText: 'Muokkaa novellia' }) });
        const openForm = async () => {
            await page.locator('.fixed-dial .p-speeddial-button').click({ timeout: 20000 });
            await page.locator('a.p-speeddial-action[aria-label="Muokkaa"]').click();
            await expect(form.getByRole('region', { name: 'Linkit' })).toBeVisible();
            await page.waitForLoadState('networkidle');
        };
        await version(page, 'suomisf.shortPageVersion', 'nykyinen');
        await page.goto(`/shorts/${STORY}`);
        await page.getByRole('tab', { name: 'Sovitukset' }).click({ timeout: 20000 });
        const lines = page.locator('.sv-embed .sv-line');
        await expect(lines).toHaveText([FILM_TEXT]);
        await openForm();
        const links = form.getByRole('region', { name: 'Linkit' });
        await links.getByRole('button', { name: 'Lisää linkki' }).click();
        await links.getByRole('textbox', { name: 'Osoite' }).nth(2).fill(url);
        // the site picked from the dropdown, not typed
        await links.locator('.p-autocomplete-dropdown').nth(2).click();
        await page.locator('.p-autocomplete-panel').getByRole('option', { name: 'e2e-sovitukset' }).click();
        await expect(links.getByRole('combobox', { name: 'Sivusto' }).nth(2)).toHaveValue('e2e-sovitukset');
        await form.getByRole('button', { name: 'Tallenna' }).click();
        await expect(form).toBeHidden({ timeout: 20000 });
        try {
            // no reload: the page's refresh after the save reads the story's adaptations again
            await expect(lines).toHaveCount(2, { timeout: 10000 });
            await expect(lines.filter({ hasText: 'Tietoja ei ole vielä haettu' }).getByRole('link', { name: 'TMDb' })).toHaveAttribute('href', url);
            await expect(page.locator('main.person-page .p-card').locator(`a[href="${url}"]`)).toHaveCount(0);
        } finally {
            // leave the story's links as seeded (a fresh page: the cleanup must not depend on what is tested above)
            await page.reload();
            await page.getByRole('tab', { name: 'Sovitukset' }).click({ timeout: 20000 });
            await openForm();
            await expect(links.getByRole('textbox', { name: 'Osoite' }).nth(2)).toHaveValue(url);
            await links.locator('.form-rows-remove').nth(2).click();
            await form.getByRole('button', { name: 'Tallenna' }).click();
            await expect(form).toBeHidden({ timeout: 20000 });
        }
        await expect(lines).toHaveText([FILM_TEXT], { timeout: 10000 });
    });

    test('Lisää sovitus on the story previews the tag, saves to the story and refreshes the section', async ({ adminPage: page }) => {
        const sent: { qid: string; save: boolean }[] = [];
        await page.route(`**/api/shorts/${STORY}/adaptations/wikidata`, async (route: Route) => {
            const data = route.request().postDataJSON();
            sent.push(data);
            await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
                qid: 'Q172241', kind: 'film', title_fi: 'Rita Hayworth – avain pakoon', orig_title: 'The Shawshank Redemption',
                year_start: 1994, year_end: null, running: false, directors: ['Frank Darabont'], channels: [], existing: true,
                links_to_add: [{ source: 'wikipedia', url: 'https://fi.wikipedia.org/wiki/Rita_Hayworth_%E2%80%93_avain_pakoon' }],
                tag_to_add: 'elokuva', saved: !!data.save,
            }) });
        });
        await version(page, 'suomisf.shortPageVersion', 'uusi');
        await page.goto(`/shorts/${STORY}`);
        await page.locator('section#sovitukset').getByRole('button', { name: 'Lisää sovitus' }).click({ timeout: 20000 });
        const dialog = page.getByRole('dialog', { name: 'Lisää sovitus' });
        await expect(dialog).toContainText('Novellille lisätään suomenkielinen Wikipedia-sivu');
        await dialog.getByRole('textbox', { name: 'Wikidata-tunniste' }).fill('Q172241');
        await dialog.getByRole('button', { name: 'Hae' }).click();
        const preview = dialog.locator('.sv-add-preview');
        await expect(preview).toContainText('Sovitus on jo novellilla: lisätään vain puuttuvat linkit.');
        await expect(preview).toContainText('Lisätään linkit: Wikipedia');
        await expect(preview).toContainText('Novellille lisätään asiasana elokuva.');
        await expectAccessible(page, { include: '.p-dialog' });
        const refetch = page.waitForRequest(r => r.url().endsWith(`/api/shorts/${STORY}/adaptations`) && r.method() === 'GET');
        await dialog.getByRole('button', { name: 'Tallenna' }).click();
        await expect(dialog).toBeHidden();
        expect(sent).toEqual([{ qid: 'Q172241', save: false }, { qid: 'Q172241', save: true }]);
        await refetch;
    });

    test('Lisää sovitus given the story\'s own item offers the films based on it; a click previews one', async ({ adminPage: page }) => {
        // the backend's 400 for the novella Q968314 (a literary work), as backend wikidata_adaptation answers it
        const sent: { qid: string; save: boolean }[] = [];
        await page.route(`**/api/shorts/${STORY}/adaptations/wikidata`, async (route: Route) => {
            const data = route.request().postDataJSON();
            sent.push(data);
            if (data.qid === 'Q968314') {
                await route.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({
                    msg: `${STORY_TITLE} (Q968314) ei ole elokuva eikä sarja. Siihen perustuvat:`,
                    suggestions: [{ qid: 'Q172241', label: 'Rita Hayworth – avain pakoon', year: 1994, kind: 'elokuva' }],
                }) });
                return;
            }
            await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
                qid: 'Q172241', kind: 'film', title_fi: 'Rita Hayworth – avain pakoon', orig_title: 'The Shawshank Redemption',
                year_start: 1994, year_end: null, running: false, directors: ['Frank Darabont'], channels: [], existing: true,
                links_to_add: [], tag_to_add: null, saved: !!data.save,
            }) });
        });
        await version(page, 'suomisf.shortPageVersion', 'uusi');
        await page.goto(`/shorts/${STORY}`);
        await page.locator('section#sovitukset').getByRole('button', { name: 'Lisää sovitus' }).click({ timeout: 20000 });
        const dialog = page.getByRole('dialog', { name: 'Lisää sovitus' });
        const input = dialog.getByRole('textbox', { name: 'Wikidata-tunniste' });
        await input.fill('Q968314');
        await dialog.getByRole('button', { name: 'Hae' }).click();
        await expect(dialog.getByRole('alert')).toHaveText(`${STORY_TITLE} (Q968314) ei ole elokuva eikä sarja. Siihen perustuvat:`);
        const offered = dialog.getByRole('group', { name: 'Siihen perustuvat' }).getByRole('button');
        await expect(offered).toHaveText(['Rita Hayworth – avain pakoon (1994, elokuva)']);
        await expect(dialog.getByRole('button', { name: 'Tallenna' })).toBeDisabled();
        await expectAccessible(page, { include: '.p-dialog' });
        // the click fills the field and previews at once, as Hae would
        await offered.first().click();
        await expect(input).toHaveValue('Q172241');
        const preview = dialog.locator('.sv-add-preview');
        await expect(preview).toContainText('Rita Hayworth – avain pakoon (The Shawshank Redemption)');
        await expect(preview).toContainText('Frank Darabont');
        await expect(dialog.getByRole('alert')).toHaveCount(0);
        await expect(dialog.getByRole('group', { name: 'Siihen perustuvat' })).toHaveCount(0);
        expect(sent).toEqual([{ qid: 'Q968314', save: false }, { qid: 'Q172241', save: false }]);
        await expectAccessible(page, { include: '.p-dialog' });
    });

    test('Muokkaa sovituksia on the story: its links editable, the type buttons, the remove confirmation', async ({ adminPage: page }) => {
        await version(page, 'suomisf.shortPageVersion', 'uusi');
        await page.goto(`/shorts/${STORY}`);
        await page.locator('section#sovitukset').getByRole('button', { name: 'Muokkaa sovituksia' }).click({ timeout: 20000 });
        const card = filmCard(page);
        await card.getByRole('button', { name: 'Muokkaa' }).click();
        await expect(card.getByRole('textbox', { name: 'Linkki 1' })).toHaveValue(TMDB);
        await expect(card.getByRole('textbox', { name: 'Linkki 2' })).toHaveValue(IMDB);
        await expect(card.getByRole('textbox', { name: 'Suomeksi' })).toBeEnabled();
        // one collection shows it: no "Muutokset näkyvät kaikilla teoksilla" note (that is for two or more)
        await expect(card).not.toContainText('Muutokset näkyvät');
        await card.getByRole('group', { name: 'Tyyppi' }).getByRole('button', { name: 'Tv-sarja' }).click();
        await expect(card.getByRole('checkbox', { name: 'Käynnissä' })).toBeVisible();
        await card.getByRole('group', { name: 'Tyyppi' }).getByRole('button', { name: 'Elokuva' }).click();
        await expectAccessible(page, { include: '.p-dialog' });
        await card.getByRole('button', { name: 'Poista sovitus' }).click();
        const confirm = page.getByRole('dialog', { name: 'Poista sovitus?' });
        await expect(confirm).toContainText('Sovituksen linkit poistetaan tältä novellilta');
        await expect(confirm).toContainText('Kokoelmat eivät enää näytä sitä, ellei kokoelmalla ole omaa linkkiä siihen.');
        const tag = confirm.getByRole('checkbox', { name: 'Poista novellilta myös tagi elokuva / tv-sarja' });
        await expect(tag).toBeChecked();
        await tag.click();
        await expect(tag).not.toBeChecked();
        await confirm.getByRole('button', { name: 'Peruuta' }).click();
        await card.getByRole('button', { name: 'Peruuta' }).click();
    });

    test('new page of a story without adaptations: no section, Lisää sovitus in the SpeedDial', async ({ adminPage: page }) => {
        await version(page, 'suomisf.shortPageVersion', 'uusi');
        await page.goto(`/shorts/${PLAIN_STORY}`);
        await expect(page.locator('[data-short-page="uusi"] h1')).toBeVisible({ timeout: 20000 });
        await expect(page.locator('section#sovitukset')).toHaveCount(0);
        await page.locator('.fixed-dial .p-speeddial-button').click();
        await page.locator('a.p-speeddial-action[aria-label="Lisää sovitus"]').click();
        await expect(page.getByRole('dialog', { name: 'Lisää sovitus' })).toContainText('Novellille lisätään');
    });

    test('a visitor (the old page: the new one is an admin trial) sees the Sovitukset tab but no admin controls', async ({ page }) => {
        await page.goto(`/shorts/${STORY}`);
        await page.getByRole('tab', { name: 'Sovitukset' }).click({ timeout: 20000 });
        const panel = page.locator('.sv-embed');
        await expect(panel.locator('.sv-line')).toHaveText([FILM_TEXT]);
        await expect(panel.getByRole('button')).toHaveCount(0);
        await expect(page.locator('.fixed-dial')).toHaveCount(0);
        await expectAccessible(page, { include: '.sv-embed' });
    });

    test('phone: the section fits the screen', async ({ adminPage: page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await version(page, 'suomisf.shortPageVersion', 'uusi');
        await page.goto(`/shorts/${STORY}`);
        await expect(page.locator('section#sovitukset .sv-line')).toHaveText([FILM_TEXT], { timeout: 20000 });
        expect(await noSidewaysScroll(page)).toBe(true);
    });
});

test.describe('collection page', () => {
    const fromStory = new RegExp(`${FILM_TEXT.source}[\\s\\S]*Novellista: ${STORY_TITLE}`);

    test('new work page: the story\'s line with "Novellista", counted in the facts', async ({ adminPage: page }) => {
        await version(page, 'suomisf.workPageVersion', 'uusi');
        await page.goto(`/works/${COLLECTION}`);
        const section = page.locator('section#sovitukset');
        await expect(section.locator('.sv-line')).toHaveText([fromStory], { timeout: 20000 });
        await expect(section.locator('.sv-via').getByRole('link', { name: STORY_TITLE })).toHaveAttribute('href', `/shorts/${STORY}`);
        await expect(page.getByRole('link', { name: '1 sovitus ↓' })).toHaveAttribute('href', '#sovitukset');
        await expectAccessible(page, { include: 'section#sovitukset' });
    });

    test('old work page: the Sovitukset tab names the story', async ({ adminPage: page }) => {
        await version(page, 'suomisf.workPageVersion', 'nykyinen');
        await page.goto(`/works/${COLLECTION}`);
        await page.getByRole('tab', { name: 'Sovitukset' }).click({ timeout: 20000 });
        await expect(page.locator('.sv-embed .sv-line')).toHaveText([fromStory]);
    });

    test('the collection\'s Muokkaa sovituksia: the story\'s line greyed, edited on the story page', async ({ adminPage: page }) => {
        await version(page, 'suomisf.workPageVersion', 'uusi');
        await page.goto(`/works/${COLLECTION}`);
        await page.locator('section#sovitukset').getByRole('button', { name: 'Muokkaa sovituksia' }).click({ timeout: 20000 });
        const card = filmCard(page);
        await expect(card).toHaveClass(/sv-ed-inherited/);
        await expect(card.getByRole('button', { name: 'Muokkaa' })).toHaveCount(0);
        const there = card.getByRole('link', { name: 'Muokkaa novellin sivulla' });
        await expect(there).toHaveAttribute('href', `/shorts/${STORY}`);
        await expectAccessible(page, { include: '.p-dialog' });
        await there.click();
        await expect(page).toHaveURL(new RegExp(`/shorts/${STORY}$`));
    });

    test('phone: the collection section with the story note fits the screen', async ({ adminPage: page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await version(page, 'suomisf.workPageVersion', 'uusi');
        await page.goto(`/works/${COLLECTION}`);
        await expect(page.locator('section#sovitukset .sv-via')).toBeVisible({ timeout: 20000 });
        expect(await noSidewaysScroll(page)).toBe(true);
    });
});

test.describe('Sovitukset page', () => {
    const story = (page: Page) => page.locator('.sv-story');

    test('the story row under its author, with its collections, sorted with the works by title', async ({ page }) => {
        await page.goto('/sovitukset');
        await expect(story(page)).toHaveCount(1, { timeout: 20000 });
        const row = story(page);
        await expect(row.getByRole('link', { name: STORY_TITLE })).toHaveAttribute('href', `/shorts/${STORY}`);
        await expect(row.locator('.sv-meta')).toHaveText('1982 · novelli');
        // a story has no cover: a page icon, not the grey box of a missing image (owner, 2026-12-08)
        await expect(row.locator('.sv-story-thumb svg')).toBeVisible();
        await expect(row.locator('.sv-story-thumb')).toHaveAttribute('aria-hidden', 'true');
        await expect(row.locator('.sv-thumb.sv-none')).toHaveCount(0);
        await expect(row.locator('.sv-coll')).toHaveText('Kokoelmissa: Kauhun vuodenajat 1982');
        await expect(row.locator('.sv-coll').getByRole('link', { name: 'Kauhun vuodenajat' })).toHaveAttribute('href', `/works/${COLLECTION}`);
        await expect(row.locator('.sv-line')).toHaveText([FILM_TEXT]);
        await expect(row.locator('.sv-line').getByRole('link')).toHaveText(['TMDb', 'IMDb']);
        const king = page.locator('section.sv-group').filter({ has: row });
        await expect(king.locator('h2.sv-author')).toHaveText('Stephen King');
        // Hohto before Rita…, by title
        await expect(king.locator('.sv-wt > a')).toHaveText(['Hohto', STORY_TITLE]);
        // the collection has no row: the film is on the story's
        await expect(page.locator('.sv-wt > a', { hasText: 'Kauhun vuodenajat' })).toHaveCount(0);
    });

    test('Kirjat / Novellit chips: counts, the URL, a reload, with the type chips', async ({ page }) => {
        await page.goto('/sovitukset');
        const base = page.getByRole('group', { name: 'Pohja' });
        await expect(base.getByRole('button')).toHaveText([/Kaikki\s*\d+/, /Kirjat\s*\d+/, /Novellit\s*1/], { timeout: 20000 });
        await expect(base.getByRole('button', { name: /Kaikki/ })).toHaveAttribute('aria-pressed', 'true');

        await base.getByRole('button', { name: /Novellit/ }).click();
        await expect(page).toHaveURL(/pohja=novellit/);
        await expect(base.getByRole('button', { name: /Novellit/ })).toHaveAttribute('aria-pressed', 'true');
        await expect(page.locator('h2.sv-author')).toHaveText(['Stephen King']);
        await expect(page.locator('.sv-work')).toHaveCount(1);
        await expect(page.locator('.sv-count')).toHaveText('1 novelli, 1 sovitus');
        // the type chips count within it
        await expect(page.getByRole('group', { name: 'Tyyppi' }).getByRole('button')).toHaveText([/Kaikki\s*1/, /Elokuvat\s*1/, /Tv-sarjat\s*0/]);
        await page.reload();
        await expect(story(page)).toHaveCount(1, { timeout: 20000 });
        await expect(page.locator('.sv-count')).toHaveText('1 novelli, 1 sovitus');

        await page.getByRole('group', { name: 'Pohja' }).getByRole('button', { name: /Kirjat/ }).click();
        await expect(page).toHaveURL(/pohja=kirjat/);
        await expect(page.locator('.sv-count')).toBeVisible();
        await expect(story(page)).toHaveCount(0);
        await expect(page.locator('.sv-count')).not.toContainText('novelli');

        await page.getByRole('group', { name: 'Pohja' }).getByRole('button', { name: /Kaikki/ }).click();
        await expect(page).not.toHaveURL(/pohja=/);
        await expect(story(page)).toHaveCount(1);
        await page.goBack();
        await expect(page).toHaveURL(/pohja=kirjat/);
        await expect(story(page)).toHaveCount(0);
    });

    test('story filters: its own author and year; a genre it lacks drops it', async ({ page }) => {
        await page.goto('/sovitukset?kirjailija=stephen%20king');
        await expect(story(page)).toHaveCount(1, { timeout: 20000 });
        await page.goto('/sovitukset?teosvuosi=1982-1982');
        await expect(story(page)).toHaveCount(1, { timeout: 20000 });
        await page.goto('/sovitukset?teosvuosi=1990-2000');
        await expect(page.locator('.sv-count')).toBeVisible({ timeout: 20000 });
        await expect(story(page)).toHaveCount(0);
        await page.goto('/sovitukset');
        await page.locator('.sv-genre').click({ timeout: 20000 });
        await page.getByRole('option', { name: 'Kauhu' }).click();
        await expect(page).toHaveURL(/genre=K/);
        await expect(story(page)).toHaveCount(0);
        await page.goto('/sovitukset?ohjaaja=darabont');
        await expect(story(page)).toHaveCount(1, { timeout: 20000 });
        await expect(page.locator('.sv-count')).toHaveText('1 novelli, 1 sovitus');
    });

    test('axe light and dark; phone without sideways scroll', async ({ page }) => {
        await page.goto('/sovitukset?pohja=novellit');
        await expect(story(page)).toHaveCount(1, { timeout: 20000 });
        await expectAccessible(page, { include: '.sv' });
        await page.emulateMedia({ colorScheme: 'dark' });
        await expectAccessible(page, { include: '.sv' });
        await page.setViewportSize({ width: 390, height: 800 });
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
        await expect(page.getByRole('group', { name: 'Pohja' })).toBeVisible();
    });
});
