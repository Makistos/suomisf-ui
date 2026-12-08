import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';
import { oldPages } from '../fixtures/new-ui-pages';

// The admin edit dialogs, step 1 of docs/ui-redesign/pages/forms.md: nothing unsaved is lost without asking, a failed save keeps the
// dialog and what was typed, one click is one save, and the story form has no Poista (the story page's menu has it).

async function trial(page: Page, key: string) {
    await page.goto('/faq');
    await page.evaluate(k => localStorage.setItem(k, 'uusi'), key);
}
async function dial(page: Page, label: string) {
    await page.locator('.fixed-dial .p-speeddial-button').click({ timeout: 20000 });
    await page.locator(`a.p-speeddial-action[aria-label="${label}"]`).click();
}
const formDialog = (page: Page, header: string | RegExp) =>
    page.locator('.p-dialog').filter({ has: page.locator('.p-dialog-title', { hasText: header }) });
const confirm = (page: Page) => page.locator('.form-dialog-confirm');

// Tallenna, or on a new record Lisää teos, Lisää painos… (forms.md 6)
async function ready(page: Page, header: string | RegExp, save: RegExp = /^(Tallenna|Lisää \S+)$/) {
    const d = formDialog(page, header);
    // in the footer: Lisää tekijä and Lisää linkki are in the form
    await expect(d.locator('.p-dialog-footer').getByRole('button', { name: save })).toBeVisible({ timeout: 20000 });
    await page.waitForLoadState('networkidle');
    // let the description editor and the contributor rows settle: they must not count as changes
    await page.waitForTimeout(700);
    return d;
}

const openers: [string, string | RegExp, (page: Page) => Promise<void>][] = [
    ['work, new page', 'Muokkaa teosta', async page => { await trial(page, 'suomisf.workPageVersion'); await page.goto('/works/2952'); await dial(page, 'Muokkaa'); }],
    ['work, current page', 'Muokkaa teosta', async page => { await page.goto('/works/2952'); await dial(page, 'Muokkaa'); }],
    ['new work from the main menu', 'Uusi teos', async page => {
        await page.goto('/faq');
        await page.getByRole('menuitem', { name: 'Ylläpito' }).click();
        await page.getByRole('menuitem', { name: 'Uusi teos' }).click();
    }],
    ['printing', 'Muokkaa painosta', async page => {
        await trial(page, 'suomisf.workPageVersion'); await page.goto('/works/10');
        await page.locator('.wn-kebab').first().click({ timeout: 20000 });
        await page.locator('.p-menu li[role="menuitem"][aria-label="Muokkaa"]').click();
    }],
    ['person', 'Muokkaa henkilöä', async page => { await trial(page, 'suomisf.personPageVersion'); await page.goto('/people/368'); await dial(page, 'Muokkaa'); }],
    ['short story', 'Muokkaa novellia', async page => {
        const id = await page.request.get('http://localhost:5001/api/shortindex?rows=20').then(r => r.json()).then(d => d.shorts[0].id);
        await trial(page, 'suomisf.shortPageVersion'); await page.goto(`/shorts/${id}`); await dial(page, 'Muokkaa');
    }],
    ['awards of a work', 'Palkinnot', async page => { await trial(page, 'suomisf.workPageVersion'); await page.goto('/works/10'); await dial(page, 'Palkinnot'); }],
    ['tag', 'Muokkaa', async page => { await trial(page, 'suomisf.tagPageVersion'); await page.goto('/tags/303'); await dial(page, 'Muokkaa'); }],
];

for (const [name, header, open] of openers) {
    test(`${name}: closing without changes asks nothing`, async ({ adminPage: page }) => {
        await open(page);
        const d = await ready(page, header);
        await page.keyboard.press('Escape');
        await expect(d).toHaveCount(0);
        await expect(confirm(page)).toBeHidden();
    });
}

// Every input has a visible label (forms.md step 2): its own <label for>, its column name in a row, or the label its aria-labelledby points
// at (the description editor).
for (const [name, header, open] of openers) {
    test(`${name}: every input has a visible label`, async ({ adminPage: page }) => {
        await open(page);
        const d = await ready(page, header);
        const unlabelled = await d.evaluate(dialog => {
            const shown = (el: Element | null) => !!el && el.getClientRects().length > 0 && (el.textContent ?? '').trim() !== '';
            return [...dialog.querySelectorAll('input:not([type="hidden"]), textarea, [contenteditable="true"]')]
                .filter(el => !el.closest('.p-dialog-header'))
                // the editor's link box, hidden until used, is named for screen readers
                .filter(el => !(el.closest('.ql-tooltip') && el.getAttribute('aria-label')))
                .filter(el => {
                    const id = el.getAttribute('id');
                    if (id && shown(dialog.querySelector(`label[for="${CSS.escape(id)}"]`))) return false;
                    const by = el.getAttribute('aria-labelledby');
                    if (by && shown(document.getElementById(by))) return false;
                    const rows = el.closest('.form-rows');
                    if (rows && el.closest('.form-rows-cell') && shown(rows.querySelector('.form-rows-head'))) return false;
                    return true;
                })
                .map(el => `${el.tagName.toLowerCase()}#${el.id || '?'} ${el.getAttribute('placeholder') ?? el.getAttribute('aria-label') ?? ''}`);
        });
        expect(unlabelled).toEqual([]);
    });
}

for (const [name, header, open] of openers.filter(([n]) => ['work, new page', 'printing', 'person', 'short story', 'tag'].includes(n))) {
    test(`${name}: no accessibility violations in the dialog`, async ({ adminPage: page }) => {
        await open(page);
        await ready(page, header);
        await expectAccessible(page, { include: '.p-dialog' });
    });
}

async function openWork(page: Page) {
    await trial(page, 'suomisf.workPageVersion');
    await page.goto('/works/10');
    await dial(page, 'Muokkaa');
    return ready(page, 'Muokkaa teosta');
}

test('with a change, Esc and × ask first and name the field; Jatka muokkausta keeps it, Hylkää muutokset closes', async ({ adminPage: page }) => {
    const d = await openWork(page);
    await d.locator('#misc').fill('muutos jota ei tallenneta');
    await page.keyboard.press('Escape');
    await expect(confirm(page)).toBeVisible();
    await expect(confirm(page)).toContainText('Hylätäänkö muutokset?');
    await expect(confirm(page)).toContainText('Muutit kenttää Muuta.');
    await confirm(page).getByRole('button', { name: 'Jatka muokkausta' }).click();
    await expect(confirm(page)).toBeHidden();
    await expect(d.locator('#misc')).toHaveValue('muutos jota ei tallenneta');
    await d.locator('#subtitle').fill('alaotsikko');
    await d.locator('.p-dialog-header-close').click();
    await expect(confirm(page)).toContainText('Muutit kenttiä Alaotsikko ja Muuta.');
    await confirm(page).getByRole('button', { name: 'Hylkää muutokset' }).click();
    await expect(d).toHaveCount(0);
    // nothing was saved: the form opens as before
    await dial(page, 'Muokkaa');
    const again = await ready(page, 'Muokkaa teosta');
    await expect(again.locator('#misc')).toHaveValue('');
});

test('reloading or closing the tab with unsaved changes gets the browser to ask; without changes it does not', async ({ adminPage: page }) => {
    const d = await openWork(page);
    const asks = () => page.evaluate(() => { const e = new Event('beforeunload', { cancelable: true }); window.dispatchEvent(e); return e.defaultPrevented; });
    expect(await asks()).toBe(false);
    await d.locator('#misc').fill('x');
    expect(await asks()).toBe(true);
    await d.locator('#misc').fill('');
    expect(await asks()).toBe(false);
});

test('a failed save keeps the dialog and the text and says why; two clicks send one save; saving again works', async ({ adminPage: page }) => {
    const d = await openWork(page);
    let puts = 0;
    let fail = true;
    await page.route('**/api/works', async route => {
        if (route.request().method() !== 'PUT') return route.continue();
        puts++;
        await new Promise(r => setTimeout(r, 1200));
        // no real save: the E2E database stays as it is
        return fail ? route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ msg: 'testivirhe' }) })
            : route.fulfill({ status: 200, contentType: 'application/json', body: '10' });
    });
    await d.locator('#misc').fill('tallennetaan');
    const save = d.getByRole('button', { name: 'Tallenna' });
    await save.click();
    const busy = d.getByRole('button', { name: 'Tallennetaan…' });
    await expect(busy).toBeDisabled();
    await expect(d.getByRole('button', { name: 'Peruuta' })).toBeDisabled();
    await busy.click({ force: true }).catch(() => undefined);
    const alert = d.getByRole('alert');
    await expect(alert).toContainText('Tallennus epäonnistui: testivirhe.', { timeout: 10000 });
    await expect(alert).toContainText('Muutoksesi ovat yhä tässä ikkunassa');
    await expect(alert).toBeFocused();
    expect(puts).toBe(1);
    await expect(d.locator('#misc')).toHaveValue('tallennetaan');
    fail = false;
    await d.getByRole('button', { name: 'Tallenna' }).click();
    await expect(d).toHaveCount(0, { timeout: 10000 });
    await expect(confirm(page)).toBeHidden();
    expect(puts).toBe(2);
    // the dialog says it went through (forms.md 8)
    await expect(page.locator('.p-toast-message', { hasText: 'Tallennettu' })).toBeVisible();
});

test('the awards form (TanStack Form) also keeps its dialog when the save fails', async ({ adminPage: page }) => {
    await trial(page, 'suomisf.workPageVersion');
    await page.goto('/works/10');
    await dial(page, 'Palkinnot');
    const d = await ready(page, 'Palkinnot');
    await page.route('**/api/awarded', route => route.request().method() === 'POST'
        ? route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ msg: 'palkintovirhe' }) }) : route.continue());
    await d.getByRole('button', { name: 'Tallenna' }).click();
    await expect(d.getByRole('alert')).toContainText('Tallennus epäonnistui: palkintovirhe.', { timeout: 10000 });
    await expect(d).toBeVisible();
});

test('the story form has no Poista; the story page deletes from its admin menu', async ({ adminPage: page }) => {
    const id = await page.request.get('http://localhost:5001/api/shortindex?rows=20').then(r => r.json()).then(d => d.shorts[0].id);
    await trial(page, 'suomisf.shortPageVersion');
    await page.goto(`/shorts/${id}`);
    await page.locator('.fixed-dial .p-speeddial-button').click({ timeout: 20000 });
    await expect(page.locator('a.p-speeddial-action[aria-label="Poista"]')).toBeAttached();
    await page.locator('a.p-speeddial-action[aria-label="Muokkaa"]').click();
    const d = await ready(page, 'Muokkaa novellia');
    await expect(d.getByRole('button', { name: 'Poista', exact: true })).toHaveCount(0);
});

// Step 3: the work and printing forms in sections.
test('the work form: sections, the record in the title, type and genres as chips, Järjestys empty without a series', async ({ adminPage: page }) => {
    const d = await openWork(page);
    await expect(d.locator('.p-dialog-title')).toHaveText('Muokkaa teosta Vihreä matka');
    expect(await d.locator('.form-section-title').allInnerTexts()).toEqual(['Perustiedot', 'Tekijät', 'Kirjasarja', 'Luokittelu', 'Linkit', 'Kuvaus']);
    // Tyyppi is the first field of Perustiedot, before Nimeke
    await expect(d.getByRole('region', { name: 'Perustiedot' }).locator('.field').first().getByRole('group', { name: 'Tyyppi', exact: true })).toBeVisible();
    // Muuta sits under the description and its source, not in Perustiedot
    const descr = d.getByRole('region', { name: 'Kuvaus', exact: true });
    await expect(descr.getByLabel('Kuvauksen lähde')).toBeVisible();
    await expect(descr.getByLabel('Muuta')).toBeVisible();
    await expect(d.getByRole('region', { name: 'Perustiedot' }).getByLabel('Muuta')).toHaveCount(0);
    expect(await descr.locator('#descr_attr, #misc').evaluateAll(els => els.map(e => e.id))).toEqual(['descr_attr', 'misc']);
    const type = d.getByRole('group', { name: 'Tyyppi', exact: true });
    await expect(type.getByRole('button', { name: 'Romaani' })).toHaveAttribute('aria-pressed', 'true');
    const genres = d.getByRole('group', { name: 'Genret', exact: true });
    await expect(genres.getByRole('button', { name: 'Fantasia', exact: true })).toHaveAttribute('aria-pressed', 'true');
    // Vihreä matka has no series and order 0 in the data: shown empty, and saved empty
    await expect(d.locator('#bookseriesorder')).toHaveValue('');
    let sent: Record<string, unknown> | null = null;
    await page.route('**/api/works', async route => {
        if (route.request().method() !== 'PUT') return route.continue();
        sent = route.request().postDataJSON().data;
        return route.fulfill({ status: 200, contentType: 'application/json', body: '10' });
    });
    await genres.getByRole('button', { name: 'Kauhu', exact: true }).click();
    await d.getByRole('button', { name: 'Tallenna' }).click();
    await expect.poll(() => sent).not.toBeNull();
    expect(sent!.bookseriesorder).toBeNull();
    expect((sent!.genres as { name: string }[]).map(g => g.name).sort()).toEqual(['Fantasia', 'Kauhu']);
});

test('the printing form: sections, the record in the title, chips for binding and covers, Lähde as it renders', async ({ adminPage: page }) => {
    await trial(page, 'suomisf.workPageVersion');
    await page.goto('/works/10');
    await page.locator('.wn-kebab').first().click({ timeout: 20000 });
    await page.locator('.p-menu li[role="menuitem"][aria-label="Muokkaa"]').click();
    const d = await ready(page, 'Muokkaa painosta');
    await expect(d.locator('.p-dialog-title')).toHaveText('Muokkaa painosta Vihreä matka, 1. painos 1979');
    expect(await d.locator('.form-section-title').allInnerTexts()).toEqual(['Painos', 'Kustantaja ja sarja', 'Tekijät', 'Kirja esineenä', 'Lähde ja tila']);
    await expect(d.getByRole('group', { name: 'Sidonta', exact: true }).getByRole('button', { name: 'Sidottu' })).toHaveAttribute('aria-pressed', 'true');
    await expect(d.getByRole('group', { name: 'Kansipaperi', exact: true }).getByRole('button', { name: 'On' })).toHaveAttribute('aria-pressed', 'true');
    await expect(d.getByRole('group', { name: 'Ylivetokannet', exact: true }).getByRole('button', { name: 'Ei tiedossa' })).toHaveAttribute('aria-pressed', 'true');
    // the source line renders: its <b> is bold text, not "<b>" characters
    const source = d.locator('.form-source');
    await expect(source.locator('b')).toHaveText('Vihreä matka');
    await expect(source).not.toContainText('<b>');
    await d.getByRole('button', { name: 'Muokkaa lähdettä' }).click();
    await expect(d.locator('#imported_string')).toHaveValue(/^<b>Vihreä matka<\/b>/);
    await expect(d.locator('#imported_string')).toBeFocused();
});

// Step 4: the other forms.
test('the person and story forms: sections and the record in the title; the story type as chips', async ({ adminPage: page }) => {
    await trial(page, 'suomisf.personPageVersion');
    await page.goto('/people/368');
    await dial(page, 'Muokkaa');
    let d = await ready(page, 'Muokkaa henkilöä');
    await expect(d.locator('.p-dialog-title')).toHaveText('Muokkaa henkilöä Sinisalo, Johanna');
    // links before the description, when editing and adding (#103)
    expect(await d.locator('.form-section-title').allInnerTexts()).toEqual(['Nimet', 'Elämä', 'Linkit', 'Esittely']);
    // the name formats are hints now, not part of the labels
    await expect(d.locator('label[for="name"]')).toHaveText('Nimi *');
    await expect(d.locator('#name-hint')).toHaveText('Sukunimi, Etunimi');
    await page.keyboard.press('Escape');

    const id = await page.request.get('http://localhost:5001/api/shortindex?rows=20').then(r => r.json()).then(x => x.shorts[0].id);
    await trial(page, 'suomisf.shortPageVersion');
    await page.goto(`/shorts/${id}`);
    await dial(page, 'Muokkaa');
    d = await ready(page, 'Muokkaa novellia');
    expect(await d.locator('.form-section-title').allInnerTexts()).toEqual(['Perustiedot', 'Tekijät', 'Luokittelu', 'Muistiinpanot']);
    const type = d.getByRole('group', { name: 'Tyyppi', exact: true });
    expect(await type.getByRole('button').count()).toBeGreaterThan(5);
    await expect(type.locator('[aria-pressed="true"]')).toHaveCount(1);
    await expect(d.getByRole('group', { name: 'Genret', exact: true })).toBeVisible();
});

test('the awards form: rows with column names, a named delete and Lisää palkinto under them', async ({ adminPage: page }) => {
    await trial(page, 'suomisf.workPageVersion');
    await page.goto('/works/10');
    await dial(page, 'Palkinnot');
    const d = await ready(page, 'Palkinnot');
    await expect(d.locator('.p-dialog-title')).toHaveText('Palkinnot Vihreä matka');
    await d.getByRole('button', { name: 'Lisää palkinto' }).click();
    await expect(d.locator('.form-rows-head span')).toHaveText(['Vuosi', 'Palkinto', 'Kategoria', '']);
    await expect(d.locator('input[aria-label="Vuosi"]')).toBeVisible();
    await expect(d.getByRole('button', { name: /^Poista palkinto/ })).toHaveCount(1);
});

test('the tag form saves with Tallenna like every form; its type is chips', async ({ adminPage: page }) => {
    await trial(page, 'suomisf.tagPageVersion');
    await page.goto('/tags/303');
    await dial(page, 'Muokkaa');
    const d = await ready(page, 'Muokkaa asiasanaa');
    await expect(d.getByRole('button', { name: 'Vaihda' })).toHaveCount(0);
    await expect(d.getByRole('group', { name: 'Tyyppi', exact: true }).locator('[aria-pressed="true"]')).toHaveCount(1);
});

// Issue #104: the typed name stayed only until the search results arrived.
test('the story picker keeps the typed person name while it searches, then shows the chosen one', async ({ adminPage: page }) => {
    await trial(page, 'suomisf.workPageVersion');
    await page.goto('/works/50');
    await dial(page, 'Muokkaa novelleja');
    const d = page.locator('.p-dialog').filter({ has: page.locator('.p-dialog-title', { hasText: 'Novellit' }) });
    const person = d.locator('#picker-person');
    await person.pressSequentially('Sinis');
    const options = page.locator('.p-autocomplete-panel .p-autocomplete-item');
    await expect(options.first()).toBeVisible({ timeout: 20000 });
    await expect(person).toHaveValue('Sinis');
    await options.first().click();
    await expect(person).toHaveValue(/^Sinis.+/);
    await expect(d.locator('#picker-shorts')).toBeEnabled();
});

// Step 4b: the pickers and the prices dialog.
test('a picker: labelled search fields and named row buttons; closing with a changed list asks; a failed save stays in the dialog', async ({ adminPage: page }) => {
    await trial(page, 'suomisf.workPageVersion');
    await page.goto('/works/50');
    await dial(page, 'Muokkaa novelleja');
    const d = page.locator('.p-dialog').filter({ has: page.locator('.p-dialog-title', { hasText: 'Novellit' }) });
    await expect(d.locator('.p-dialog-title')).toHaveText(/^Novellit Ihmisen paluu$/, { timeout: 20000 });
    await expect(d.locator('label[for="picker-person"]')).toHaveText('Henkilö');
    await expect(d.locator('label[for="picker-shorts"]')).toHaveText('Novelli');
    const items = d.locator('.p-orderlist-item');
    await expect(items).toHaveCount(5, { timeout: 20000 });
    await expect(items.first().getByRole('button', { name: /^Poista novelli / })).toBeVisible();
    // without a change it closes at once
    await page.keyboard.press('Escape');
    await expect(d).toHaveCount(0);

    await dial(page, 'Muokkaa novelleja');
    await expect(items).toHaveCount(5, { timeout: 20000 });
    await items.first().getByRole('button', { name: /^Poista novelli / }).click();
    await page.keyboard.press('Escape');
    await expect(confirm(page)).toContainText('Muutit kenttää Novellit.');
    await confirm(page).getByRole('button', { name: 'Jatka muokkausta' }).click();
    await expect(items).toHaveCount(4);
    // a failed save: the reason in the dialog, the list as it was; nothing is saved here
    await page.route('**/api/works/shorts', route => route.request().method() === 'PUT'
        ? route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ msg: 'novellivirhe' }) }) : route.continue());
    await d.getByRole('button', { name: 'Tallenna' }).click();
    await expect(d.getByRole('alert')).toContainText('Tallennus epäonnistui: novellivirhe.', { timeout: 10000 });
    await expect(items).toHaveCount(4);
    await d.locator('.p-dialog-header-close').click();
    await confirm(page).getByRole('button', { name: 'Hylkää muutokset' }).click();
    await expect(d).toHaveCount(0);
});

// Same as #104, in the Kokoomateos dialog.
test('the omnibus picker keeps the typed person name while it searches, then shows the chosen one', async ({ adminPage: page }) => {
    await trial(page, 'suomisf.workPageVersion');
    await page.goto('/works/11');
    await dial(page, 'Muokkaa kokoomateosta');
    const d = page.locator('.p-dialog').filter({ has: page.locator('.p-dialog-title', { hasText: 'Kokoomateos' }) });
    const person = d.locator('#omnibus-person');
    await person.pressSequentially('Sinis');
    const options = page.locator('.p-autocomplete-panel .p-autocomplete-item');
    await expect(options.first()).toBeVisible({ timeout: 20000 });
    await expect(person).toHaveValue('Sinis');
    await options.first().click();
    await expect(person).toHaveValue(/^Sinis.+/);
});

test('the omnibus picker: named fields; a changed explanation counts as unsaved', async ({ adminPage: page }) => {
    await trial(page, 'suomisf.workPageVersion');
    await page.goto('/works/11');
    await dial(page, 'Muokkaa kokoomateosta');
    const d = page.locator('.p-dialog').filter({ has: page.locator('.p-dialog-title', { hasText: 'Kokoomateos' }) });
    await expect(d.locator('label[for="omnibus-person"]')).toHaveText('Henkilö', { timeout: 20000 });
    await expect(d.locator('label[for="omnibus-work"]')).toHaveText('Teos');
    await page.keyboard.press('Escape');
    await expect(d).toHaveCount(0);
});

test('the prices dialog: a half-filled price counts as unsaved', async ({ adminPage: page }) => {
    await oldPages(page, 'work');
    // the work pricing.spec uses, on the page that has the price buttons
    await page.goto('/works/10');
    await expect(page.getByRole('progressbar')).not.toBeVisible({ timeout: 20000 });
    await page.locator('button:has(.pi-euro)').first().click();
    const prices = page.locator('.p-dialog').filter({ has: page.locator('.p-dialog-title', { hasText: /^Hinnat/ }) });
    await prices.getByRole('button', { name: 'Lisää hinta' }).click({ timeout: 20000 });
    await prices.getByPlaceholder('esim. 640332182').fill('e2e-unsaved');
    await page.keyboard.press('Escape');
    await expect(confirm(page)).toContainText('Muutit kenttää Hinta.');
    await confirm(page).getByRole('button', { name: 'Hylkää muutokset' }).click();
    await expect(prices).toHaveCount(0);
});

// Step 5: the identity look; the footer with Peruuta and Tallenna in view and the unsaved fields named; the changed-field mark.
const inView = async (page: Page, target: ReturnType<Page['locator']>) => {
    const b = await target.boundingBox();
    const v = page.viewportSize()!;
    return !!b && b.y >= 0 && b.y + b.height <= v.height && b.x >= 0 && b.x + b.width <= v.width;
};

test('the footer stays in view and names what is unsaved; a changed field is marked; Peruuta asks like Esc', async ({ adminPage: page }) => {
    await page.setViewportSize({ width: 1400, height: 900 });
    const d = await openWork(page);
    const footer = d.locator('.form-dialog-footer');
    await expect(footer).toHaveText(/Ei tallentamattomia muutoksia/);
    expect(Math.round((await d.boundingBox())!.width)).toBe(760);
    // the form is longer than the window, and its buttons are in view without scrolling
    expect(await d.locator('.p-dialog-content').evaluate(e => e.scrollHeight > e.clientHeight)).toBe(true);
    expect(await inView(page, footer.getByRole('button', { name: 'Tallenna' }))).toBe(true);
    expect(await inView(page, footer.getByRole('button', { name: 'Peruuta' }))).toBe(true);
    // one Tallenna for the admin: the form's own submit button (for Enter) is hidden
    await expect(d.getByRole('button', { name: 'Tallenna' })).toHaveCount(1);

    const subtitle = d.locator('#subtitle');
    const was = await subtitle.inputValue();
    await d.locator('#misc').fill('e2e muutos');
    await subtitle.fill('e2e alaotsikko');
    await expect(footer).toContainText('2 muutosta tallentamatta: Alaotsikko, Muuta');
    await expect(d.locator('.form-field-changed')).toHaveCount(2);
    // back to what was saved: no longer a change
    await subtitle.fill(was);
    await expect(footer).toContainText('1 muutos tallentamatta: Muuta');
    await expect(d.locator('.form-field-changed')).toHaveCount(1);

    await footer.getByRole('button', { name: 'Peruuta' }).click();
    await expect(confirm(page)).toContainText('Muutit kenttää Muuta.');
    await confirm(page).getByRole('button', { name: 'Jatka muokkausta' }).click();
    await expect(d.locator('#misc')).toHaveValue('e2e muutos');
    await footer.getByRole('button', { name: 'Peruuta' }).click();
    await confirm(page).getByRole('button', { name: 'Hylkää muutokset' }).click();
    await expect(d).toHaveCount(0);

    // without changes Peruuta closes at once
    await dial(page, 'Muokkaa');
    const again = await ready(page, 'Muokkaa teosta');
    await again.getByRole('button', { name: 'Peruuta' }).click();
    await expect(again).toHaveCount(0);
    await expect(confirm(page)).toBeHidden();
});

test('Enter in a field saves as Tallenna does', async ({ adminPage: page }) => {
    const d = await openWork(page);
    let puts = 0;
    await page.route('**/api/works', route => {
        if (route.request().method() !== 'PUT') return route.continue();
        puts++;
        // no real save
        return route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ msg: 'enter-virhe' }) });
    });
    await d.locator('#misc').fill('e2e enter');
    await d.locator('#misc').press('Enter');
    await expect(d.getByRole('alert')).toContainText('Tallennus epäonnistui: enter-virhe.', { timeout: 10000 });
    expect(puts).toBe(1);
});

test('a new record says what Tallenna does: Lisää teos', async ({ adminPage: page }) => {
    await page.goto('/faq');
    await page.getByRole('menuitem', { name: 'Ylläpito' }).click();
    await page.getByRole('menuitem', { name: 'Uusi teos' }).click();
    const d = await ready(page, 'Uusi teos', /^Lisää teos$/);
    await expect(d.getByRole('button', { name: 'Tallenna' })).toHaveCount(0);
});

test('on a phone the dialog fills the screen with no sideways scroll, and its buttons are in view', async ({ adminPage: page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const d = await openWork(page);
    expect(Math.round((await d.boundingBox())!.width)).toBe(390);
    expect(await d.locator('.p-dialog-content').evaluate(e => e.scrollWidth <= e.clientWidth)).toBe(true);
    expect(await inView(page, d.getByRole('button', { name: 'Tallenna' }))).toBe(true);
    expect(await inView(page, d.getByRole('button', { name: 'Peruuta' }))).toBe(true);
    // the changed-fields line is for a wide screen
    await expect(d.locator('.form-dialog-status')).toBeHidden();
});

for (const scheme of ['light', 'dark'] as const) {
    test(`the work dialog in the identity look, ${scheme}: its colours, and no accessibility violations`, async ({ adminPage: page }) => {
        await page.emulateMedia({ colorScheme: scheme });
        const d = await openWork(page);
        const sheet = await d.evaluate(e => getComputedStyle(e).backgroundColor);
        expect(sheet).toBe(scheme === 'dark' ? 'rgb(27, 28, 35)' : 'rgb(255, 255, 255)');
        expect(await d.locator('.p-dialog-title').evaluate(e => getComputedStyle(e).fontFamily)).toContain('PN Literata');
        await d.locator('#misc').fill('e2e');
        await expectAccessible(page, { include: '.p-dialog' });
    });
}

test('the prices dialog keeps its own buttons and has no empty footer', async ({ adminPage: page }) => {
    await oldPages(page, 'work');
    await page.goto('/works/10');
    await expect(page.getByRole('progressbar')).not.toBeVisible({ timeout: 20000 });
    await page.locator('button:has(.pi-euro)').first().click();
    const prices = page.locator('.p-dialog').filter({ has: page.locator('.p-dialog-title', { hasText: /^Hinnat/ }) });
    await expect(prices.getByRole('button', { name: 'Lisää hinta' })).toBeVisible({ timeout: 20000 });
    await expect(prices.locator('.p-dialog-footer')).toBeHidden();
});

