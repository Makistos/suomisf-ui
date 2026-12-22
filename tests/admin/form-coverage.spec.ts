import { test, expect } from '../fixtures/auth';
import { Locator, Page } from '@playwright/test';

// Create, update and delete through the admin dialogs where no test did it yet (docs/ui-redesign/pages/forms.md, "Pickers and the
// prices dialog", tests 1–9). Each test makes its own E2E_TEST_ records or uses a work no other spec saves, and puts the data back.

const API = 'http://localhost:5001/api/';
// Works no other spec saves: stories (318, 319: three stories each), omnibus (12), awards (13), tags (14), prices (7).
// For awards also a person (Rintala, Paavo) and a story (Shoredanin kellot) without any.
const STORIES_WORK = 318;
const PRICES_WORK = 7;
const EDITION_WORK = 319;
const OMNIBUS_WORK = 12;
const AWARDS_WORK = 13;
const AWARDS_PERSON = 453;
const AWARDS_STORY = 1500;
const TAG_WORK = 14;
const AUTHOR = { id: 15, name: 'Vaara, Maria' };

async function api(page: Page, method: string, path: string, data?: unknown) {
    const token = await page.evaluate(() => JSON.parse(localStorage.getItem('user') ?? '{}').access_token);
    return page.request.fetch(API + path, { method, headers: { Authorization: `Bearer ${token}` }, data });
}
const getJson = async (page: Page, path: string) => (await api(page, 'GET', path)).json();

async function dial(page: Page, label: string) {
    await page.locator('.fixed-dial .p-speeddial-button').click({ timeout: 20000 });
    await page.locator(`a.p-speeddial-action[aria-label="${label}"]`).click();
}
const dialog = (page: Page, title: string | RegExp) =>
    page.locator('.p-dialog').filter({ has: page.locator('.p-dialog-title', { hasText: title }) });

/** The story and omnibus pickers: choose a person, then the n-th item of their list, and add it. */
async function pickFromPerson(page: Page, d: Locator, person: string, nth = 0) {
    await d.locator('.p-autocomplete input').first().fill(person);
    await page.locator('.p-autocomplete-item', { hasText: person }).first().click();
    await d.locator('.p-dropdown').first().click();
    const option = page.locator('.p-dropdown-item').nth(nth);
    await expect(option).toBeVisible({ timeout: 20000 });
    const text = (await option.innerText()).trim();
    await option.click();
    await d.getByRole('button', { name: 'Lisää', exact: true }).click();
    return text;
}

/** The award form (work, person, story): add a row, with the first category offered for that kind, and save. */
async function addAward(page: Page, year: string, name: string) {
    await dial(page, 'Palkinnot');
    const d = dialog(page, 'Palkinnot');
    await d.getByRole('button', { name: 'Lisää palkinto' }).click({ timeout: 20000 });
    // typed: .fill() does not register on this InputNumber
    const yearInput = d.locator('input[name="year"]').last();
    await yearInput.click();
    await yearInput.pressSequentially(year, { delay: 30 });
    const award = d.locator('input[aria-label="Palkinto"]').last();
    await award.click();
    await award.pressSequentially(name, { delay: 60 });
    await page.locator('.p-autocomplete-item', { hasText: name }).first().click({ timeout: 10000 });
    await d.locator('.form-rows-row').last().locator('.p-dropdown').click();
    await page.locator('.p-dropdown-item').first().click();
    await d.getByRole('button', { name: 'Tallenna' }).click();
    await expect(d).toHaveCount(0, { timeout: 20000 });
}
/** Remove the first award row and save. */
async function removeAward(page: Page) {
    await dial(page, 'Palkinnot');
    const d = dialog(page, 'Palkinnot');
    await d.locator('.form-rows-remove').first().click({ timeout: 20000 });
    await d.getByRole('button', { name: 'Tallenna' }).click();
    await expect(d).toHaveCount(0, { timeout: 20000 });
}
/** The saved awards: "2020 Hugo, Paras romaani". */
const savedAwards = async (page: Page, path: string) => (await getJson(page, `${path}/awarded`))
    .map((a: { year: number; award: { name: string }; category: { name: string } }) => `${a.year} ${a.award.name}, ${a.category.name}`);

test('a story: update from its page, then delete it from the admin menu', async ({ adminPage: page }) => {
    const title = `E2E_TEST_story_${Date.now()}`;
    const created = await api(page, 'POST', 'shorts', { data: {
        title, orig_title: '', pubyear: '', lang: null, type: { id: 1 }, notes: '', genres: [], tags: [],
        contributors: [{ person: AUTHOR, role: { id: 1, name: 'Kirjoittaja' }, description: '' }],
    } });
    expect(created.ok()).toBe(true);
    const id = Number(await created.json());

    await page.goto(`/shorts/${id}`);
    await dial(page, 'Muokkaa');
    const d = dialog(page, 'Muokkaa novellia');
    await expect(d.locator('#orig_title')).toBeVisible({ timeout: 20000 });
    await d.locator('#orig_title').fill('E2E Original Title');
    await d.getByRole('button', { name: 'Tallenna' }).click();
    await expect(d).toHaveCount(0, { timeout: 20000 });
    expect((await getJson(page, `shorts/${id}`)).orig_title).toBe('E2E Original Title');

    await dial(page, 'Poista');
    await expect(page.getByText('Haluatko varmasti poistaa novellin?')).toBeVisible();
    await page.locator('.p-confirm-dialog-accept').click();
    await expect.poll(async () => (await api(page, 'GET', `shorts/${id}`)).status(), { timeout: 20000 }).not.toBe(200);
});

test('an issue: update, add and remove a story in its contents, then delete it', async ({ adminPage: page }) => {
    // a magazine and an issue of our own, made through the forms as in magazine.spec
    const name = `E2E_TEST_issue_magazine_${Date.now()}`;
    await page.goto('/magazines/6');
    await dial(page, 'Uusi lehti');
    const m = dialog(page, 'Uusi lehti');
    await m.locator('input[name="name"]').fill(name);
    await m.getByRole('group', { name: 'Tyyppi', exact: true }).getByRole('button', { name: 'Fanzine' }).click();
    await m.getByRole('button', { name: 'Lisää lehti' }).click();
    // the new magazine's own page, not the one the form was opened on
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible({ timeout: 20000 });
    await expect(page).not.toHaveURL(/\/magazines\/6$/);
    const magazineId = Number(page.url().split('/').pop());
    await dial(page, 'Uusi numero');
    const n = dialog(page, 'Uusi numero');
    await n.locator('input#number').fill('1');
    await n.locator('input[name="cover_number"]').fill('1/2026');
    await n.locator('input#count').fill('1');
    await n.locator('input#year').fill('2026');
    await n.getByRole('button', { name: 'Lisää numero' }).click();
    await expect(n).toHaveCount(0, { timeout: 20000 });
    await expect.poll(async () => (await getJson(page, `magazines/${magazineId}`)).issues?.length ?? 0, { timeout: 20000 }).toBe(1);
    const issueId = (await getJson(page, `magazines/${magazineId}`)).issues[0].id;

    await page.goto(`/issues/${issueId}`);
    // update
    await dial(page, 'Muokkaa');
    const e = dialog(page, 'Muokkaa numeroa');
    await expect(e.locator('#title')).toBeVisible({ timeout: 20000 });
    await e.locator('#title').fill('E2E teemanumero');
    await e.getByRole('button', { name: 'Tallenna' }).click();
    await expect(e).toHaveCount(0, { timeout: 20000 });
    expect((await getJson(page, `issues/${issueId}`)).title).toBe('E2E teemanumero');

    // its contents: add a story, then remove it
    await dial(page, 'Artikkelit ja novellit');
    let c = dialog(page, /Artikkelit ja novellit|Novellit ja artikkelit/);
    const added = await pickFromPerson(page, c, 'Waltari');
    await expect(c.locator('.p-orderlist-item')).toHaveCount(1);
    await c.getByRole('button', { name: /^Tallenna/ }).click();
    await expect(c).toHaveCount(0, { timeout: 20000 });
    await expect.poll(async () => (await getJson(page, `issues/${issueId}/shorts`)).length ?? 0, { timeout: 20000 }).toBe(1);
    expect(added).toBeTruthy();
    await dial(page, 'Artikkelit ja novellit');
    c = dialog(page, /Artikkelit ja novellit|Novellit ja artikkelit/);
    await expect(c.locator('.p-orderlist-item')).toHaveCount(1, { timeout: 20000 });
    await c.locator('.p-orderlist-item').first().getByRole('button').click();
    await expect(c.locator('.p-orderlist-item')).toHaveCount(0);
    await c.getByRole('button', { name: /^Tallenna/ }).click();
    await expect(c).toHaveCount(0, { timeout: 20000 });
    await expect.poll(async () => (await getJson(page, `issues/${issueId}/shorts`)).length ?? 0, { timeout: 20000 }).toBe(0);

    // delete the issue, then the magazine it was in
    await dial(page, 'Poista numero');
    await page.locator('.p-confirm-dialog-accept, .p-confirm-popup-accept').first().click();
    await expect.poll(async () => (await api(page, 'GET', `issues/${issueId}`)).status(), { timeout: 20000 }).not.toBe(200);
    expect((await api(page, 'DELETE', `magazines/${magazineId}`)).ok()).toBe(true);
});

test('an award on a work: add, change and remove', async ({ adminPage: page }) => {
    const work = `works/${AWARDS_WORK}`;
    await page.goto(`/${work}`);
    await addAward(page, '2020', 'Hugo');
    await expect.poll(() => savedAwards(page, work), { timeout: 20000 }).toEqual([expect.stringMatching(/^2020 Hugo, Paras /)]);

    // a saved row's year
    await dial(page, 'Palkinnot');
    const d = dialog(page, 'Palkinnot');
    const saved = d.locator('input[name="year"]').first();
    await expect(saved).toHaveValue('2020', { timeout: 20000 });
    await saved.click({ clickCount: 3 });
    await saved.press('Backspace');
    await saved.pressSequentially('2021', { delay: 30 });
    await expect(saved).toHaveValue('2021');
    await d.getByRole('button', { name: 'Tallenna' }).click();
    await expect(d.getByRole('alert')).toHaveCount(0);
    await expect(d).toHaveCount(0, { timeout: 20000 });
    await expect.poll(() => savedAwards(page, work), { timeout: 20000 }).toEqual([expect.stringMatching(/^2021 Hugo, Paras /)]);

    await removeAward(page);
    await expect.poll(() => savedAwards(page, work), { timeout: 20000 }).toEqual([]);
});

test('an award on a person: add and remove, shown on the page at once', async ({ adminPage: page }) => {
    const person = `people/${AWARDS_PERSON}`;
    await page.goto(`/${person}`);
    await addAward(page, '2020', 'Kosmoskynä');
    await expect.poll(() => savedAwards(page, person), { timeout: 20000 }).toEqual(['2020 Kosmoskynä, Elämäntyöpalkinto']);
    const tab = page.getByRole('tab', { name: /^Palkinnot/ });
    await tab.click({ timeout: 10000 });
    await expect(page.locator('.pn-r-t', { hasText: 'Kosmoskynä 2020' })).toBeVisible();

    await removeAward(page);
    await expect.poll(() => savedAwards(page, person), { timeout: 20000 }).toEqual([]);
    await expect(tab).toHaveCount(0);
});

test('an award on a story: add and remove, shown on the page at once', async ({ adminPage: page }) => {
    const story = `shorts/${AWARDS_STORY}`;
    await page.goto(`/${story}`);
    await addAward(page, '2020', 'Nova-novellikilpailu');
    await expect.poll(() => savedAwards(page, story), { timeout: 20000 }).toEqual([expect.stringMatching(/^2020 Nova-novellikilpailu, Paras /)]);
    const award = page.locator('.sn-award', { hasText: 'Nova-novellikilpailu 2020' });
    await expect(award).toBeVisible({ timeout: 10000 });

    await removeAward(page);
    await expect.poll(() => savedAwards(page, story), { timeout: 20000 }).toEqual([]);
    await expect(award).toHaveCount(0);
});

test('a new subject tag from the work form (Lisää uusi), then removed and deleted', async ({ adminPage: page }) => {
    const tag = `e2e_test_tag_${Date.now()}`;
    await page.goto(`/works/${TAG_WORK}`);
    await dial(page, 'Muokkaa');
    let d = dialog(page, 'Muokkaa teosta');
    await expect(d.getByRole('button', { name: 'Tallenna' })).toBeVisible({ timeout: 20000 });
    // the dialog puts the focus on its first field as it opens; type only after that
    await page.waitForLoadState('networkidle');
    await d.locator('#tags').click();
    // the list is rebuilt when the search for the whole name answers; choose after that
    const searched = page.waitForResponse(r => r.url().includes(`/filter/tags/${tag}`));
    await d.locator('#tags').pressSequentially(tag, { delay: 30 });
    await searched;
    const create = page.locator('.p-autocomplete-item', { hasText: `Lisää uusi: "${tag}"` });
    await expect(create).toBeVisible({ timeout: 20000 });
    await page.waitForTimeout(200);
    await create.click();
    await expect(d.locator('.p-autocomplete-token', { hasText: tag })).toBeVisible();
    await d.getByRole('button', { name: 'Tallenna' }).click();
    await expect(d).toHaveCount(0, { timeout: 20000 });
    const tags = async () => (await getJson(page, `works/${TAG_WORK}`)).tags as { id: number; name: string }[];
    await expect.poll(async () => (await tags()).map(t => t.name), { timeout: 20000 }).toContain(tag);
    const tagId = (await tags()).find(t => t.name === tag)!.id;
    expect(tagId).toBeGreaterThan(0);

    // put it back: off the work, then the tag deleted
    await dial(page, 'Muokkaa');
    d = dialog(page, 'Muokkaa teosta');
    await d.locator('.p-autocomplete-token', { hasText: tag }).locator('.p-autocomplete-token-icon').click({ timeout: 20000 });
    await d.getByRole('button', { name: 'Tallenna' }).click();
    await expect.poll(async () => (await tags()).map(t => t.name), { timeout: 20000 }).not.toContain(tag);
    expect((await api(page, 'DELETE', `tags/${tagId}`)).ok()).toBe(true);
});

test('the stories in a work: reorder and remove, saved', async ({ adminPage: page }) => {
    const ids = async () => ((await getJson(page, `works/shorts/${STORIES_WORK}`)) as { id: number }[]).map(s => s.id);
    const original = await ids();
    expect(original.length).toBeGreaterThanOrEqual(3);
    try {
        await page.goto(`/works/${STORIES_WORK}`);
        await dial(page, 'Muokkaa novelleja');
        const d = dialog(page, 'Novellit');
        const items = d.locator('.p-orderlist-item');
        await expect(items).toHaveCount(original.length, { timeout: 20000 });
        // the last story first, then the (new) second one removed
        await items.last().click();
        await d.getByRole('button', { name: 'Siirrä ensimmäiseksi' }).click();
        await items.nth(1).getByRole('button').click();
        await expect(items).toHaveCount(original.length - 1);
        await d.getByRole('button', { name: /^Tallenna/ }).click();
        await expect(d).toHaveCount(0, { timeout: 20000 });
        const last = original[original.length - 1];
        await expect.poll(ids, { timeout: 20000 }).toEqual([last, ...original.slice(1, -1)]);
    } finally {
        await api(page, 'PUT', 'works/shorts', { work_id: String(STORIES_WORK), shorts: original });
    }
    expect(await ids()).toEqual(original);
});

test('the stories in one printing: add and remove, saved', async ({ adminPage: page }) => {
    const editionId = (await getJson(page, `works/${EDITION_WORK}`)).editions[0].id;
    const ids = async () => ((await getJson(page, `editions/${editionId}/shorts`)) as { id: number }[]).map(s => s.id);
    const original = await ids();
    try {
        await page.goto(`/works/${EDITION_WORK}`);
        await page.locator('.wn-kebab').first().click({ timeout: 20000 });
        await page.locator('.p-menu li[role="menuitem"][aria-label="Novellit ja artikkelit"]').click();
        let d = dialog(page, /Artikkelit ja novellit|Novellit ja artikkelit/);
        await expect(d.locator('.p-orderlist-item')).toHaveCount(original.length, { timeout: 20000 });
        await pickFromPerson(page, d, 'Waltari');
        await expect(d.locator('.p-orderlist-item')).toHaveCount(original.length + 1);
        await d.getByRole('button', { name: /^Tallenna/ }).click();
        await expect(d).toHaveCount(0, { timeout: 20000 });
        await expect.poll(async () => (await ids()).length, { timeout: 20000 }).toBe(original.length + 1);
        const addedId = (await ids()).find(id => !original.includes(id))!;

        await page.locator('.wn-kebab').first().click();
        await page.locator('.p-menu li[role="menuitem"][aria-label="Novellit ja artikkelit"]').click();
        d = dialog(page, /Artikkelit ja novellit|Novellit ja artikkelit/);
        await expect(d.locator('.p-orderlist-item')).toHaveCount(original.length + 1, { timeout: 20000 });
        await d.locator('.p-orderlist-item').last().getByRole('button').click();
        await d.getByRole('button', { name: /^Tallenna/ }).click();
        await expect(d).toHaveCount(0, { timeout: 20000 });
        await expect.poll(ids, { timeout: 20000 }).not.toContain(addedId);
    } finally {
        if ((await ids()).join() !== original.join()) await api(page, 'PUT', `editions/${editionId}/shorts`, original);
    }
});

test('an omnibus: reorder and change an explanation, saved', async ({ adminPage: page }) => {
    type Item = { work: { id: number }; explanation: string | null };
    const contents = async () => (await getJson(page, `works/${OMNIBUS_WORK}/omnibus`)) as Item[];
    expect(await contents()).toEqual([]);
    try {
        await page.goto(`/works/${OMNIBUS_WORK}`);
        await dial(page, 'Muokkaa kokoomateosta');
        let d = dialog(page, 'Kokoomateos');
        await pickFromPerson(page, d, 'Waltari', 0);
        await pickFromPerson(page, d, 'Waltari', 1);
        const items = () => d.locator('.p-orderlist-item');
        await expect(items()).toHaveCount(2);
        await items().first().getByPlaceholder('Lisää selitys...').fill('E2E selitys');
        await d.getByRole('button', { name: /^Tallenna/ }).click();
        await expect(d).toHaveCount(0, { timeout: 20000 });
        await expect.poll(async () => (await contents()).length, { timeout: 20000 }).toBe(2);
        const [first, second] = (await contents()).map(i => i.work.id);

        // the change this test is about: the second one first, the first one's explanation changed
        await dial(page, 'Muokkaa kokoomateosta');
        d = dialog(page, 'Kokoomateos');
        await expect(items()).toHaveCount(2, { timeout: 20000 });
        await items().first().getByPlaceholder('Lisää selitys...').fill('E2E selitys muutettu');
        await items().last().locator('b').first().click();
        await d.getByRole('button', { name: 'Siirrä ensimmäiseksi' }).click();
        await d.getByRole('button', { name: /^Tallenna/ }).click();
        await expect(d).toHaveCount(0, { timeout: 20000 });
        await expect.poll(async () => (await contents()).map(i => i.work.id), { timeout: 20000 }).toEqual([second, first]);
        expect((await contents()).find(i => i.work.id === first)!.explanation).toBe('E2E selitys muutettu');
    } finally {
        await api(page, 'POST', 'works/omnibus', { omnibus: OMNIBUS_WORK, works: [] });
    }
    await expect.poll(contents, { timeout: 20000 }).toEqual([]);
});

test('prices: edit and delete a price added by hand', async ({ adminPage: page }) => {
    const bookId = `e2e-edit-${Date.now()}`;
    // one row per printing: the default grouping merges this work's three printings into a row without a menu
    await page.goto(`/works/${PRICES_WORK}?ryhmittely=kaikki`);
    await page.locator('.wn-kebab').first().click({ timeout: 20000 });
    await page.locator('.p-menu li[role="menuitem"][aria-label="Hinnat"]').click();
    // by its title: the text inside changes when the edit form opens
    const prices = page.locator('.p-dialog').filter({ has: page.locator('.p-dialog-title', { hasText: /^Hinnat/ }) });
    await prices.getByRole('button', { name: 'Lisää hinta' }).click();
    await prices.locator('.p-dropdown', { hasText: 'Valitse lähde' }).click();
    await page.locator('.p-dropdown-item', { hasText: /^Antikvaari$/ }).click();
    await prices.getByPlaceholder('esim. 640332182').fill(bookId);
    await prices.locator('.p-dropdown', { hasText: 'Valitse kunto' }).click();
    await page.locator('.p-dropdown-item', { hasText: /^K4$/ }).click();
    await prices.locator('.p-inputnumber input').pressSequentially('7');
    await prices.getByRole('button', { name: 'Tallenna' }).click();
    const row = (text: RegExp) => prices.getByRole('row').filter({ hasText: text }).first();
    await expect(row(/K4\s*7\.00/)).toBeVisible({ timeout: 20000 });

    // edit: the price to 9
    await row(/K4\s*7\.00/).getByRole('button', { name: 'Muokkaa hintaa' }).click();
    const amount = prices.locator('.p-inputnumber input');
    await amount.click({ clickCount: 3 });
    await amount.press('Backspace');
    await amount.pressSequentially('9');
    await prices.getByRole('button', { name: 'Päivitä' }).click();
    await expect(row(/K4\s*9\.00/)).toBeVisible({ timeout: 20000 });
    await expect(row(/K4\s*7\.00/)).toHaveCount(0);

    // delete it
    await row(/K4\s*9\.00/).getByRole('button', { name: 'Poista hinta' }).click();
    // one popup (it used to open twice: the page under the dialog has a popup of its own)
    await expect(page.locator('.p-confirm-popup')).toHaveCount(1);
    await page.locator('.p-confirm-popup-accept').click();
    await expect(row(/K4\s*9\.00/)).toHaveCount(0, { timeout: 20000 });
});

test("a person's image: choose one and save (the image search and the save are stubbed)", async ({ adminPage: page }) => {
    const PERSON = 874; // James W. Kunetka: no image of their own
    const found = { url: 'https://example.invalid/kunetka.jpg', description_url: 'https://example.invalid/p', credit: 'Kuvaaja',
        license: 'CC BY-SA 4.0', score: 1 };
    let saved: Record<string, unknown> | null = null;
    // the search reaches Wikimedia, and the save would download the picture: both answered here
    await page.route(new RegExp(`/api/person/${PERSON}/images\\?`), route => route.fulfill({ json: [found] }));
    await page.route(new RegExp(`/api/person/${PERSON}/(images|links)$`), route => {
        if (route.request().method() !== 'POST') return route.continue();
        if (route.request().url().endsWith('/images')) saved = route.request().postDataJSON();
        return route.fulfill({ status: 200, json: 'ok' });
    });
    await page.goto(`/people/${PERSON}`);
    await dial(page, 'Kuva');
    const d = page.getByRole('dialog', { name: 'Valitse kuva' });
    await d.locator(`img[src="${found.url}"]`).first().click({ timeout: 20000 });
    await d.getByRole('button', { name: 'Tallenna' }).click();
    await expect.poll(() => saved, { timeout: 20000 }).not.toBeNull();
    expect(saved).toMatchObject({ src: found.url, license: found.license });
    await expect(d).toHaveCount(0, { timeout: 20000 });
});
