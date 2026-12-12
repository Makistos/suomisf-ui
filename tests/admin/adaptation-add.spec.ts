import { test, expect } from '../fixtures/auth';
import { Page, Route } from '@playwright/test';

// Lisää sovitus (docs/ui-redesign/pages/sovitukset.md). The backend's answers are stand-ins (page.route): the backend's
// own tests cover reading Wikidata; here the dialog: preview, save, errors, and the section refreshing after a save.
const PREVIEW = {
    qid: 'Q114819', kind: 'film', title_fi: 'Dyyni', orig_title: 'Dune', year_start: 1984, year_end: null, running: false,
    directors: ['David Lynch'], channels: [], existing: false, tag_to_add: 'elokuva', saved: false,
    links_to_add: [
        { source: 'wikidata', url: 'https://www.wikidata.org/wiki/Q114819' },
        { source: 'elonet', url: 'https://elonet.finna.fi/Record/kavi.elonet_elokuva_115493' },
        { source: 'archive', url: 'https://archive.org/details/lost_world' },
    ],
};

async function answerAdd(page: Page, workId: number, sent: { qid: string; save: boolean }[], status = 200, body: object = PREVIEW) {
    await page.route(`**/api/works/${workId}/adaptations/wikidata`, async (route: Route) => {
        const data = route.request().postDataJSON();
        sent.push(data);
        await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(status === 200 ? { ...body, saved: !!data.save } : body) });
    });
}

const dialog = (page: Page) => page.getByRole('dialog', { name: 'Lisää sovitus' });

test('new work page: Lisää sovitus previews the Wikidata item, saves it and refreshes the section', async ({ adminPage: page }) => {
    const sent: { qid: string; save: boolean }[] = [];
    await answerAdd(page, 5332, sent);
    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('suomisf.workPageVersion', 'uusi'));
    await page.goto('/works/5332');
    await page.locator('section#sovitukset').getByRole('button', { name: 'Lisää sovitus' }).click({ timeout: 20000 });
    await dialog(page).getByRole('textbox', { name: 'Wikidata-tunniste' }).fill('q114819');
    await dialog(page).getByRole('button', { name: 'Hae' }).click();
    const preview = dialog(page).locator('.sv-add-preview');
    await expect(preview).toContainText('Dyyni (Dune)');
    await expect(preview).toContainText('elokuva');
    await expect(preview).toContainText('1984');
    await expect(preview).toContainText('David Lynch');
    await expect(preview).toContainText('Lisätään linkit: Wikidata, Elonet, Internet Archive');
    await expect(preview).toContainText('Teokselle lisätään asiasana elokuva.');
    expect(sent).toEqual([{ qid: 'q114819', save: false }]);
    const refetch = page.waitForRequest(r => r.url().endsWith('/api/works/5332/adaptations') && r.method() === 'GET');
    await dialog(page).getByRole('button', { name: 'Tallenna' }).click();
    await expect(dialog(page)).toBeHidden();
    expect(sent[1]).toEqual({ qid: 'q114819', save: true });
    await refetch;
});

test('Lisää sovitus of a single TV episode names its series and adds the tv-sarja tag', async ({ adminPage: page }) => {
    // Moment of Fear: The Accomplice (1960), based on Conjure Wife (work 6016)
    const episode = {
        qid: 'Q142121972', kind: 'ep', title_fi: null, orig_title: 'The Accomplice', series: 'Moment of Fear', year_start: 1960,
        year_end: null, running: false, directors: [], channels: [], existing: false, tag_to_add: 'tv-sarja', saved: false,
        links_to_add: [{ source: 'wikidata', url: 'https://www.wikidata.org/wiki/Q142121972' }],
    };
    await answerAdd(page, 6016, [], 200, episode);
    await page.goto('/works/6016');
    await page.getByRole('button', { name: 'Lisää sovitus' }).first().click({ timeout: 20000 });
    await dialog(page).getByRole('textbox', { name: 'Wikidata-tunniste' }).fill('Q142121972');
    await dialog(page).getByRole('button', { name: 'Hae' }).click();
    const preview = dialog(page).locator('.sv-add-preview');
    await expect(preview).toContainText('The Accomplice · jakso sarjasta Moment of Fear · 1960');
    await expect(preview).toContainText('Teokselle lisätään asiasana tv-sarja.');
});

test('Lisää sovitus of a radio play names its series and broadcaster and adds the kuunnelma tag', async ({ adminPage: page }) => {
    // The War of the Worlds 1938, an episode of The Mercury Theatre on the Air (work 325 Maailmojen sota)
    const radio = {
        qid: 'Q24958', kind: 'rad', title_fi: 'Maailmojen sota', orig_title: 'The War of the Worlds', series: 'The Mercury Theatre on the Air',
        year_start: 1938, year_end: null, running: false, directors: [], channels: ['CBS Radio'], existing: false, tag_to_add: 'kuunnelma',
        saved: false, links_to_add: [{ source: 'wikidata', url: 'https://www.wikidata.org/wiki/Q24958' }],
    };
    await answerAdd(page, 325, [], 200, radio);
    await page.goto('/works/325');
    await page.getByRole('button', { name: 'Lisää sovitus' }).first().click({ timeout: 20000 });
    await dialog(page).getByRole('textbox', { name: 'Wikidata-tunniste' }).fill('Q24958');
    await dialog(page).getByRole('button', { name: 'Hae' }).click();
    const preview = dialog(page).locator('.sv-add-preview');
    await expect(preview).toContainText('Maailmojen sota (The War of the Worlds) · jakso sarjasta The Mercury Theatre on the Air · 1938 · CBS Radio');
    await expect(preview).toContainText('Teokselle lisätään asiasana kuunnelma.');
});

test('Lisää sovitus takes a Wikipedia address and lists the article it adds', async ({ adminPage: page }) => {
    const sent: { qid: string; save: boolean }[] = [];
    const article = 'https://fi.wikipedia.org/wiki/Dyyni_(vuoden_1984_elokuva)';
    await answerAdd(page, 5332, sent, 200, { ...PREVIEW, links_to_add: [{ source: 'wikipedia', url: article }] });
    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('suomisf.workPageVersion', 'uusi'));
    await page.goto('/works/5332');
    await page.locator('section#sovitukset').getByRole('button', { name: 'Lisää sovitus' }).click({ timeout: 20000 });
    await dialog(page).getByRole('textbox', { name: 'Wikidata-tunniste tai Wikipedia-osoite' }).fill(article);
    await dialog(page).getByRole('button', { name: 'Hae' }).click();
    await expect(dialog(page).locator('.sv-add-preview')).toContainText('Lisätään linkit: Wikipedia');
    expect(sent).toEqual([{ qid: article, save: false }]);
});

test('Lisää sovitus of a film the work shows through its series or a story says where it is edited', async ({ adminPage: page }) => {
    const sent: { qid: string; save: boolean }[] = [];
    const answer = { ...PREVIEW, existing: true, links_to_add: [], tag_to_add: null, inherited: true,
        via: { kind: 'bookseries', id: 375, name: 'Spiderwickin kronikat' } };
    await page.route('**/api/works/5252/adaptations/wikidata', async (route: Route) => {
        sent.push(route.request().postDataJSON());
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(answer) });
    });
    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('suomisf.workPageVersion', 'uusi'));
    await page.goto('/works/5252');
    await page.locator('section#sovitukset').getByRole('button', { name: 'Lisää sovitus' }).click({ timeout: 20000 });
    await dialog(page).getByRole('textbox', { name: 'Wikidata-tunniste' }).fill('Q114819');
    await dialog(page).getByRole('button', { name: 'Hae' }).click();
    const preview = dialog(page).locator('.sv-add-preview');
    await expect(preview).toContainText('Sovitus näkyy jo kirjasarjan kautta. Muokkaa sitä kirjasarjan sivulla.');
    await expect(preview).not.toContainText('Sovitus on jo');
    await expect(preview).not.toContainText('Kaikki linkit ovat jo');
    await expect(dialog(page).getByRole('button', { name: 'Tallenna' })).toBeDisabled();
    // the same answer for a story's film
    answer.via = { kind: 'story', id: 935, name: 'Novelli' };
    await dialog(page).getByRole('textbox', { name: 'Wikidata-tunniste' }).fill('Q114820');
    await dialog(page).getByRole('button', { name: 'Hae' }).click();
    await expect(preview).toContainText('Sovitus näkyy jo novellin kautta. Muokkaa sitä novellin sivulla.');
    expect(sent).toEqual([{ qid: 'Q114819', save: false }, { qid: 'Q114820', save: false }]);
});

test('Lisää sovitus shows the error the backend gives, and Tallenna waits for a preview', async ({ adminPage: page }) => {
    const sent: { qid: string; save: boolean }[] = [];
    await answerAdd(page, 5332, sent, 400, { msg: 'Anna Wikidata-tunniste (esim. Q114819).' });
    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('suomisf.workPageVersion', 'uusi'));
    await page.goto('/works/5332');
    await page.locator('section#sovitukset').getByRole('button', { name: 'Lisää sovitus' }).click({ timeout: 20000 });
    await expect(dialog(page).getByRole('button', { name: 'Tallenna' })).toBeDisabled();
    await dialog(page).getByRole('textbox', { name: 'Wikidata-tunniste' }).fill('Dune');
    await dialog(page).getByRole('button', { name: 'Hae' }).click();
    await expect(dialog(page).getByRole('alert')).toHaveText('Anna Wikidata-tunniste (esim. Q114819).');
    await expect(dialog(page).getByRole('button', { name: 'Tallenna' })).toBeDisabled();
});

test('Lisää sovitus given a book item offers its films and series; without any only the refusal', async ({ adminPage: page }) => {
    const sent: { qid: string; save: boolean }[] = [];
    const refusals: Record<string, object> = {
        Q190192: { msg: 'Dyyni (Q190192) ei ole elokuva eikä sarja. Siihen perustuvat:', suggestions: [
            { qid: 'Q114819', label: 'Dyyni', year: 1984, kind: 'elokuva' },
            { qid: 'Q987305', label: "Frank Herbert's Dune", year: null, kind: 'tv-sarja' },
        ] },
        Q1: { msg: 'Kirja (Q1) ei ole elokuva eikä sarja.', suggestions: [] },
    };
    await page.route('**/api/works/5332/adaptations/wikidata', async (route: Route) => {
        const data = route.request().postDataJSON();
        sent.push(data);
        const refusal = refusals[data.qid];
        await route.fulfill({ status: refusal ? 400 : 200, contentType: 'application/json',
            body: JSON.stringify(refusal ?? { ...PREVIEW, saved: !!data.save }) });
    });
    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('suomisf.workPageVersion', 'uusi'));
    await page.goto('/works/5332');
    await page.locator('section#sovitukset').getByRole('button', { name: 'Lisää sovitus' }).click({ timeout: 20000 });
    const input = dialog(page).getByRole('textbox', { name: 'Wikidata-tunniste' });
    const offered = dialog(page).getByRole('group', { name: 'Siihen perustuvat' }).getByRole('button');
    await input.fill('Q1');
    await dialog(page).getByRole('button', { name: 'Hae' }).click();
    await expect(dialog(page).getByRole('alert')).toHaveText('Kirja (Q1) ei ole elokuva eikä sarja.');
    await expect(offered).toHaveCount(0);
    await input.fill('Q190192');
    await dialog(page).getByRole('button', { name: 'Hae' }).click();
    await expect(offered).toHaveText(['Dyyni (1984, elokuva)', "Frank Herbert's Dune (tv-sarja)"]);
    await offered.first().click();
    await expect(input).toHaveValue('Q114819');
    await expect(dialog(page).locator('.sv-add-preview')).toContainText('Dyyni (Dune)');
    // Tallenna saves the item the button chose
    await dialog(page).getByRole('button', { name: 'Tallenna' }).click();
    await expect(dialog(page)).toBeHidden();
    expect(sent).toEqual([{ qid: 'Q1', save: false }, { qid: 'Q190192', save: false }, { qid: 'Q114819', save: false },
        { qid: 'Q114819', save: true }]);
});

test('new work page without adaptations: the button is in the admin box', async ({ adminPage: page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('suomisf.workPageVersion', 'uusi'));
    await page.goto('/works/4470');
    await expect(page.locator('.wn-adminbox').getByRole('button', { name: 'Lisää sovitus' })).toBeVisible({ timeout: 20000 });
});

test('a work without adaptations gets its first one by link, without Wikidata', async ({ adminPage: page }) => {
    const puts: { key: string | null; links: string[]; overrides: Record<string, unknown> }[] = [];
    await page.route('**/api/works/4470/adaptations', async (route: Route) => {
        if (route.request().method() !== 'PUT') return route.fallback();
        puts.push(route.request().postDataJSON());
        await route.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
    });
    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('suomisf.workPageVersion', 'uusi'));
    await page.goto('/works/4470');
    await page.locator('.wn-adminbox').getByRole('button', { name: 'Lisää sovitus' }).click({ timeout: 20000 });
    await dialog(page).getByRole('button', { name: 'Lisää linkillä' }).click();
    const card = dialog(page).getByRole('region', { name: 'Uusi sovitus' });
    await card.getByRole('textbox', { name: 'Linkki 1' }).fill('https://www.imdb.com/title/tt1234567/');
    await card.getByRole('button', { name: 'Tv-sarja' }).click();
    await card.getByRole('button', { name: 'Tallenna' }).click();
    await expect(dialog(page)).toBeHidden();
    expect(puts).toHaveLength(1);
    expect(puts[0]).toMatchObject({ key: null, links: ['https://www.imdb.com/title/tt1234567/'], overrides: { kind: 'tv' } });
});

test('Lisää linkillä: Peruuta goes back to the Wikidata field', async ({ adminPage: page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('suomisf.workPageVersion', 'uusi'));
    await page.goto('/works/4470');
    await page.locator('.wn-adminbox').getByRole('button', { name: 'Lisää sovitus' }).click({ timeout: 20000 });
    await dialog(page).getByRole('button', { name: 'Lisää linkillä' }).click();
    await expect(dialog(page).getByRole('textbox', { name: 'Wikidata-tunniste' })).toBeHidden();
    await dialog(page).getByRole('region', { name: 'Uusi sovitus' }).getByRole('button', { name: 'Peruuta' }).click();
    await expect(dialog(page).getByRole('textbox', { name: 'Wikidata-tunniste' })).toBeVisible();
});

test('old work page: the SpeedDial has Lisää sovitus', async ({ adminPage: page }) => {
    const sent: { qid: string; save: boolean }[] = [];
    await answerAdd(page, 2949, sent);
    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('suomisf.workPageVersion', 'vanha'));
    await page.goto('/works/2949');
    await page.locator('.fixed-dial .p-speeddial-button').click({ timeout: 20000 });
    await page.locator('a.p-speeddial-action[aria-label="Lisää sovitus"]').click();
    await expect(dialog(page)).toBeVisible();
    await dialog(page).getByRole('textbox', { name: 'Wikidata-tunniste' }).fill('Q114819');
    await dialog(page).getByRole('button', { name: 'Hae' }).click();
    await expect(dialog(page).locator('.sv-add-preview')).toContainText('Dyyni (Dune)');
});

test('while Hae runs the id cannot be changed, so the preview and Tallenna are about the same item', async ({ adminPage: page }) => {
    await page.route('**/api/works/5332/adaptations/wikidata', async (route: Route) => {
        await new Promise(r => setTimeout(r, 1500));
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(PREVIEW) });
    });
    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('suomisf.workPageVersion', 'uusi'));
    await page.goto('/works/5332');
    await page.locator('section#sovitukset').getByRole('button', { name: 'Lisää sovitus' }).click({ timeout: 20000 });
    const input = dialog(page).getByRole('textbox', { name: 'Wikidata-tunniste' });
    await input.fill('Q114819');
    await dialog(page).getByRole('button', { name: 'Hae' }).click();
    await expect(input).toBeDisabled();
    await expect(dialog(page).locator('.sv-add-preview')).toContainText('Dyyni (Dune)');
    await expect(input).toBeEnabled();
});
