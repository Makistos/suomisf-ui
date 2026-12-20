import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';

// The new work page (docs/ui-redesign/pages/work-identity.md, behaviour from
// work.md) under trial: admins switch to it with a button or Shift+U;
// everyone else sees the current page (tests/anon/work-version.spec.ts,
// tests/user/work-version.spec.ts). The numbers are the ones compared with
// the live site in work.md: Le Guin 3 printings, Hugo and Nebula, 4/9 in
// Hain-sarja; Tolkien 20 printings in three laitos.
const LE_GUIN = 3984;
const TOLKIEN = 1514;
const COLLECTION = 3973; // Maailman syntymäpäivä ja muita tarinoita
const TUULEN = 185; // Tuulen tavoittelua: four printings, one cover
const MATKA = 552; // Matka alkaa: one printing with two covers, used only by the cover picker test
const TOLKIEN_2ND = 1752; // 2. painos 1985: two covers
const ATUAN = 3964; // Atuanin holvihaudat: one laitos row, three printings, two covers
const SPARSE = 3407; // Satujen maan taistelu: one printing, no cover
const TOLKIEN_4TH = 10208; // 4. painos 1988

const newPage = (page: Page) => page.locator('[data-work-page="uusi"]');
const fact = (page: Page, label: string) => page.locator('.wn-facts dt', { hasText: label }).locator('xpath=following-sibling::dd[1]');

// The subject headings and the description are closed behind one button (owner, 2026-11-25).
const openAbout = (page: Page) => page.getByRole('button', { name: 'Asiasanat ja kuvaus' }).click();

async function openNew(page: Page, path: string) {
    await page.goto('/');
    await page.evaluate(() => {
        localStorage.setItem('suomisf.workPageVersion', 'uusi');
        localStorage.removeItem('suomisf.work.ryhmittely');
        localStorage.removeItem('suomisf.work.nakyma');
    });
    await page.goto(path);
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
}

test('Le Guin: the catalogue record, awards, series order and subject headings', async ({ adminPage: page }) => {
    await openNew(page, `/works/${LE_GUIN}`);
    await expect(page.getByRole('heading', { level: 1, name: 'Pimeyden vasen käsi' })).toBeVisible();
    await expect(page.locator('.wn-orig')).toHaveText('The Left Hand of Darkness');
    // The record in the owner's order: original's language and year, type, genre, then the subgenre next to the genre.
    await expect(page.locator('.wn-facts dt')).toHaveText(['Alkuteos', 'Tyyppi', 'Genre', 'Alalaji', 'Palkinnot', 'Sarja']);
    await expect(fact(page, 'Alkuteos')).toHaveText('englanti, 1969');
    await expect(fact(page, 'Tyyppi')).toHaveText('Romaani');
    await expect(fact(page, 'Genre')).toHaveText('Science Fiction');
    await expect(fact(page, 'Alalaji')).toHaveText('yhteiskunnallinen scifi, antropologinen scifi');
    await expect(fact(page, 'Palkinnot').locator('.wn-award')).toHaveText(['Hugo 1970, paras romaani', 'Nebula 1970, paras romaani']);
    const series = fact(page, 'Sarja');
    await expect(series).toContainText('Hain-sarja');
    await expect(series).toContainText('4/9 alkuteosten ilmestymisjärjestyksessä');
    await expect(series.getByRole('link', { name: '‹ Harhakaupunki' })).toHaveAttribute('href', '/works/3966');
    await expect(series.getByRole('link', { name: 'Maailma, vihreä metsä ›' })).toHaveAttribute('href', '/works/3972');
    // The other subject headings are behind "Asiasanat ja kuvaus", above the description.
    await openAbout(page);
    await expect(page.locator('.wn-subjects dt')).toHaveText(['Tyyli', 'Aiheet', 'Hahmot ja olennot', 'Paikat', 'Aika', 'Listat ja sovitukset']);
    expect(await page.locator('.wn-subjects').evaluate(el => !!(el.compareDocumentPosition(document.querySelector('.wn-desc')!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
    await expect(page.locator('.wn-p-head p')).toHaveText('3 painosta vuosina 1976–1992, WSOY. Suomentanut Kalevi Nyytäjä.');
});

test('a single cover is large enough and opens at full size when clicked', async ({ adminPage: page }) => {
    await openNew(page, `/works/${TUULEN}`);
    const thumb = page.locator('table.wn-et td.c-th img').first();
    expect((await thumb.boundingBox())!.width).toBeGreaterThanOrEqual(44);

    // The table shows the small copy; its "Suurenna kuva" button opens the original file.
    await expect(thumb).toHaveAttribute('src', /\/thumbs\//);
    const cell = page.locator('table.wn-et td.c-th').first();
    await cell.evaluate(el => el.scrollIntoView({ block: 'center' }));
    await cell.getByRole('button', { name: 'Suurenna kuva' }).click();
    const full = page.locator('.p-image-preview');
    await expect(full).toBeVisible();
    await expect(full).toHaveAttribute('src', /\/static\/images\/books\/[^/]+\.(jpe?g|png|webp)$/i);
    await expect(full).not.toHaveAttribute('src', /\/thumbs\//);
    await page.keyboard.press('Escape');
    await expect(full).toHaveCount(0);

    await page.locator('.wn-cover').evaluate(el => el.scrollIntoView({ block: 'center' }));
    await page.locator('.wn-cover').getByRole('button', { name: 'Suurenna kuva' }).click();
    await expect(page.locator('.p-image-preview')).toBeVisible();
    // One cover: no gallery and nothing to choose.
    await expect(page.getByRole('button', { name: /^Näytä kaikki kannet/ })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Vaihda pääkuva' })).toHaveCount(0);
});

// PrimeReact keeps an empty overlay layer in the page (no content, pointer-events none); an open gallery has its content in it.
const gallery = (page: Page) => page.locator('.p-galleria-mask .p-galleria');

test('several covers: the header cover opens a gallery of all of them, each with its printing', async ({ adminPage: page }) => {
    await openNew(page, `/works/${LE_GUIN}`);
    await expect(page.locator('.wn-cover-note')).toHaveText('Kansi 1976 · 2 kantta');
    await page.getByRole('button', { name: 'Näytä kaikki kannet (2), alkaen: 1. painos 1976, WSOY' }).click();
    await expect(gallery(page)).toBeVisible();
    await expect(gallery(page).locator('.wn-gallery-cap')).toHaveText('1. painos 1976, WSOY');
    // The original file, not the small copy.
    const img = gallery(page).locator('img.wn-gallery-img');
    await expect(img).toHaveAttribute('src', /\/static\/images\/books\/[^/]+\.(jpe?g|png|webp)$/i);
    await expect(gallery(page).locator('img.wn-gallery-thumb')).toHaveCount(2);
    await gallery(page).locator('.p-galleria-item-next').click();
    await expect(gallery(page).locator('.wn-gallery-cap')).toHaveText('2. painos 1986, WSOY');
    await gallery(page).locator('.p-galleria-close').click();
    await expect(gallery(page)).toHaveCount(0);
    // The "2 kantta" link opens it too.
    await page.locator('.wn-cover-note').getByRole('button', { name: '2 kantta' }).click();
    await expect(gallery(page)).toBeVisible();
});

test('a table row with several covers opens a gallery of the row\'s covers', async ({ adminPage: page }) => {
    await openNew(page, `/works/${TOLKIEN}?ryhmittely=kaikki`);
    // One printing with two covers.
    const row = page.locator(`#painos-${TOLKIEN_2ND}`);
    await row.locator('td.c-th').evaluate(el => el.scrollIntoView({ block: 'center' }));
    await row.getByRole('button', { name: /^Näytä rivin kannet \(2\)/ }).click();
    await expect(gallery(page).locator('img.wn-gallery-thumb')).toHaveCount(2);
    await expect(gallery(page).locator('.wn-gallery-cap')).toHaveText('2. painos 1985, WSOY');
    await gallery(page).locator('.p-galleria-close').click();
    await expect(gallery(page)).toHaveCount(0);

    // A row holding many printings (the first laitos, 17 printings): every cover of every printing in it,
    // more than the printings since some have several.
    await openNew(page, `/works/${TOLKIEN}`);
    const first = page.locator('table.wn-et tbody tr').first();
    await first.locator('td.c-th').evaluate(el => el.scrollIntoView({ block: 'center' }));
    const button = first.getByRole('button', { name: /^Näytä rivin kannet \(\d+\): 1\.–36\. painos$/ });
    const n = Number((await button.getAttribute('aria-label'))!.match(/\((\d+)\)/)![1]);
    expect(n).toBeGreaterThan(17);
    await expect(first.locator('.wn-th-n')).toHaveText(String(n));
    await button.click();
    await expect(gallery(page).locator('img.wn-gallery-thumb')).toHaveCount(n);
    await gallery(page).locator('.p-galleria-close').click();
    // A row with one cover keeps the plain full-size view.
    const last = page.locator('table.wn-et tbody tr').last();
    await expect(last.getByRole('button', { name: /^Näytä rivin kannet/ })).toHaveCount(0);
    await last.locator('td.c-th').evaluate(el => el.scrollIntoView({ block: 'center' }));
    await last.getByRole('button', { name: 'Suurenna kuva' }).click();
    await expect(page.locator('.p-image-preview')).toBeVisible();
});

test('each gallery opens over a dark overlay with working arrows and close, whichever opens first', async ({ adminPage: page }) => {
    // The owner's report: a row's gallery opened without its overlay, white controls on the white page, the next arrow
    // under the admin SpeedDial, and no way to close it.
    for (const order of [['row', 'header'], ['header', 'row']]) {
        await openNew(page, `/works/${ATUAN}`);
        for (const which of order) {
            const opener = which === 'row'
                ? page.getByRole('button', { name: /^Näytä rivin kannet \(2\)/ })
                : page.getByRole('button', { name: /^Näytä kaikki kannet \(2\)/ });
            await opener.scrollIntoViewIfNeeded();
            await opener.click();
            await expect(page.locator('.p-galleria-mask.p-component-overlay')).toHaveCount(1);
            expect(Number(await page.locator('.p-galleria-mask.p-component-overlay').evaluate(el => getComputedStyle(el).zIndex))).toBeGreaterThan(1000);
            await expect(gallery(page).locator('.wn-gallery-cap')).toHaveText('1. painos 1977, WSOY');
            await gallery(page).locator('.p-galleria-item-next').click();
            await expect(gallery(page).locator('.wn-gallery-cap')).toHaveText('3. painos 1990, WSOY');
            await gallery(page).locator('.p-galleria-close').click();
            await expect(gallery(page)).toHaveCount(0);
        }
    }
});

test('an admin picks the cover the work page shows, and can return to the default', async ({ adminPage: page }) => {
    await openNew(page, `/works/${MATKA}`);
    const header = page.locator('.wn-cover img');
    const first = await header.getAttribute('src');
    await page.getByRole('button', { name: 'Vaihda pääkuva' }).click();
    const dialog = page.getByRole('dialog', { name: 'Teossivun pääkuva' });
    const choices = dialog.getByRole('group', { name: 'Pääkuva' }).getByRole('button');
    await expect(choices).toHaveCount(3);
    await expect(choices.first()).toHaveAttribute('aria-pressed', 'true');
    const saved = page.waitForResponse(r => r.url().includes(`/works/${MATKA}/cover`) && r.request().method() === 'PUT');
    await choices.nth(2).click();
    expect((await saved).status()).toBe(200);
    await expect(dialog).toHaveCount(0);
    await expect(header).not.toHaveAttribute('src', first!);
    const second = await header.getAttribute('src');
    // Everyone sees it: it is stored, not only in this browser.
    await page.reload();
    await expect(page.locator('.wn-cover img')).toHaveAttribute('src', second!, { timeout: 20000 });

    await page.getByRole('button', { name: 'Vaihda pääkuva' }).click();
    await expect(choices.nth(2)).toHaveAttribute('aria-pressed', 'true');
    await choices.first().click();
    await expect(dialog).toHaveCount(0);
    await expect(page.locator('.wn-cover img')).toHaveAttribute('src', first!);
});

test('a failed cover choice says so and leaves the cover as it was', async ({ adminPage: page }) => {
    await page.route(`**/api/works/${LE_GUIN}/cover`, route => route.fulfill({ status: 500, body: '{}' }));
    await openNew(page, `/works/${LE_GUIN}`);
    const before = await page.locator('.wn-cover img').getAttribute('src');
    await page.getByRole('button', { name: 'Vaihda pääkuva' }).click();
    const dialog = page.getByRole('dialog', { name: 'Teossivun pääkuva' });
    await dialog.getByRole('button', { name: 'Pääkuvaksi: 2. painos 1986, WSOY' }).click();
    await expect(dialog.getByRole('alert')).toHaveText('Pääkuvan tallentaminen ei onnistunut.');
    await expect(page.locator('.wn-cover img')).toHaveAttribute('src', before!);
});

test('a title with a long word stays in its column, on desktop and on a phone', async ({ adminPage: page }) => {
    for (const id of [3699, 1758]) { // Tapahtumapaikkana Duma Key; Houkutus: kymmenvuotisjuhlakirja …
        await page.setViewportSize({ width: 1400, height: 1000 });
        await openNew(page, `/works/${id}`);
        const title = (await page.locator('h1.wn-title').boundingBox())!;
        const words = await page.locator('h1.wn-title').evaluate(el => {
            const range = document.createRange();
            range.selectNodeContents(el.firstChild!);
            return Math.max(...[...range.getClientRects()].map(r => r.right));
        });
        const side = (await page.getByRole('complementary', { name: 'Lisätiedot' }).boundingBox())!;
        expect(words).toBeLessThanOrEqual(side.x);
        expect(title.x + title.width).toBeLessThanOrEqual(side.x);
        await page.setViewportSize({ width: 390, height: 844 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    }
});

test('the subject headings and the description are closed behind one button, there is no shelf, and the printings start on the first screen', async ({ adminPage: page }) => {
    await page.setViewportSize({ width: 1400, height: 900 });
    for (const id of [LE_GUIN, TOLKIEN]) {
        await openNew(page, `/works/${id}`);
        const top = await page.locator('#wn-printings-h').evaluate(el => el.getBoundingClientRect().top + window.scrollY);
        expect(top).toBeLessThan(900);
        // The shelf is gone (owner, 2026-11-25).
        await expect(page.locator('.wn-spine')).toHaveCount(0);
        await expect(page.getByRole('button', { name: /kirjahylly/ })).toHaveCount(0);
    }
    // Tolkien's note is a fact row, not prose.
    await expect(fact(page, 'Lisätietoja')).toContainText('Kokoomateos, suomennos vuoden 1966 korjatusta laitoksesta.');
    const about = page.getByRole('button', { name: 'Asiasanat ja kuvaus' });
    await expect(about).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('.wn-desc')).toHaveCount(0);
    await expect(page.locator('.wn-subjects')).toHaveCount(0);
    await about.click();
    await expect(about).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('.wn-subjects dt')).toHaveText(['Aiheet', 'Hahmot ja olennot', 'Listat ja sovitukset']);
    await expect(page.locator('.wn-desc')).toContainText('Taru Sormusten herrasta on kaikenikäisten fantasiaklassikko');
    // The opened region is the one the button names.
    expect(await page.locator('.wn-desc').evaluate(el => el.parentElement!.id)).toBe(await about.getAttribute('aria-controls'));
    await about.press('Enter');
    await expect(page.locator('.wn-desc')).toHaveCount(0);
    await expect(about).toBeFocused();
    await expect(about).toHaveAttribute('aria-expanded', 'false');
});

test('printings are grouped by laitos by default, and the URL stays clean', async ({ adminPage: page }) => {
    await openNew(page, `/works/${TOLKIEN}`);
    await expect(page.getByRole('group', { name: 'Ryhmittely' }).getByRole('button', { name: 'Laitoksittain' })).toHaveAttribute('aria-pressed', 'true');
    expect(new URL(page.url()).searchParams.get('ryhmittely')).toBeNull();
    await expect(page.locator('.wn-version h3')).toHaveText(['1. laitos', '2. laitos', '3. laitos']);
    // "Samanlaiset yhdessä" is now a choice of its own in the URL.
    await page.getByRole('group', { name: 'Ryhmittely' }).getByRole('button', { name: 'Samanlaiset yhdessä' }).click();
    await expect(page).toHaveURL(/ryhmittely=samanlaiset/);
});

test('a merged row opens into its printings, each with its own controls and one ownership request', async ({ adminPage: page }) => {
    const perPrinting: string[] = [];
    const perWork: string[] = [];
    page.on('request', r => {
        if (/\/api\/editions\/\d+\/owner\/\d+$/.test(r.url())) perPrinting.push(r.url());
        if (/\/api\/user\/\d+\/work\/\d+\/ownership$/.test(r.url())) perWork.push(r.url());
    });
    await openNew(page, `/works/${TOLKIEN}`);
    const first = page.locator('.wn-version').first();
    await expect(first.locator('tbody tr')).toHaveCount(1);
    await expect(first.locator('.wn-ownsum')).toHaveText('Et omista');
    await first.getByRole('button', { name: '1.–36. painos', exact: true }).click();
    await expect(first.locator('tr.wn-sub')).toHaveCount(17);
    await expect(first.locator('tr.wn-sub .p-rating')).toHaveCount(17);
    await expect(first.locator('tr.wn-sub').first().getByRole('link', { name: '1. painos' })).toHaveAttribute('href', /\/editions\/\d+/);
    // Each opened printing shows its own cover; the merged row keeps the gallery of all 17 (owner, 2026-11-26).
    const subs = first.locator('tr.wn-sub');
    for (let i = 0; i < 17; i++) await expect(subs.nth(i).locator('td.c-th img')).toHaveCount(1);
    // its own printing's file: the 17 share four covers (1p, 3p, 10p, 22p in the data)
    for (const [label, file] of [['1. painos', '_1p'], ['3. painos', '_3p'], ['6. painos', '_10p'], ['22. painos', '_22p']]) {
        const sub = subs.filter({ has: page.getByRole('link', { name: label, exact: true }) });
        await expect(sub.locator('td.c-th img')).toHaveAttribute('src', new RegExp(`${file}\\.`));
    }
    // the merged row's gallery holds every printing's covers: one each, or the count on a printing with several
    const coverCounts = await subs.locator('td.c-th').evaluateAll(cells => cells.map(c => Number(c.querySelector('.wn-th-n')?.textContent ?? 1)));
    await expect(first.locator('tbody tr:not(.wn-sub) td.c-th .wn-th-n')).toHaveText(String(coverCounts.reduce((a, b) => a + b, 0)));
    // Cover artists and illustrators are links, as on the old rows.
    // The 2. laitos is a merged row, which names only translators; its printings' rows name the cover artist.
    const v2 = page.locator('.wn-version').nth(1);
    await expect(v2.locator('tbody tr:not(.wn-sub) td.c-pub')).not.toContainText('Sami Saramäki');
    await v2.locator('button.wn-exp').click();
    await expect(v2.locator('tr.wn-sub .wn-note').getByRole('link', { name: 'Sami Saramäki' }).first()).toHaveAttribute('href', /\/people\/5457$/);
    const v3 = page.locator('.wn-version').nth(2);
    await expect(v3.locator('.wn-note').getByRole('link', { name: 'J. R. R. Tolkien' })).toHaveAttribute('href', /\/people\/1011$/);
    await page.waitForLoadState('networkidle');
    expect(perWork).toHaveLength(1);
    expect(perPrinting).toHaveLength(0);
});

test('the header cover shows whole, in its own proportions (#92)', async ({ adminPage: page }) => {
    // it was forced into 2:3 with object-fit: cover, which cut covers of other proportions at the top and bottom
    // 1498, Tolkien's Herra Bliss: a landscape cover (1.43:1), which the 2:3 box cut to a strip
    for (const id of [LE_GUIN, TOLKIEN, TUULEN, 1498]) {
        await openNew(page, `/works/${id}`);
        const img = page.locator('.wn-cover img').first();
        await expect(img).toBeVisible();
        await expect.poll(() => img.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
        const [shown, natural, fit] = await img.evaluate(el => {
            const i = el as HTMLImageElement;
            const r = i.getBoundingClientRect();
            return [r.width / r.height, i.naturalWidth / i.naturalHeight, getComputedStyle(i).objectFit];
        });
        expect(Math.abs((shown as number) - (natural as number))).toBeLessThan(0.02);
        expect(fit).not.toBe('cover');
    }
});

// #91: the old page's cover menu and a per-printing cover dialog. Uploads and deletes are intercepted: other specs read
// the same test database's covers in parallel.
type Img = { id: number; image_src: string };
type Ed = { id: number; editionnum: number; version: number | null; images: Img[] };
// a 1×1 PNG: prepareCoverUpload turns it into a JPEG like a real cover
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

async function coverSetup(page: Page) {
    await page.addInitScript(() => {
        Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t: string) => { (window as unknown as { copied: string }).copied = t; } } });
    });
    const calls: { method: string; url: string }[] = [];
    await page.route(/\/api\/editions\/\d+\/images(\/\d+)?$/, async route => {
        calls.push({ method: route.request().method(), url: new URL(route.request().url()).pathname });
        await route.fulfill({ status: 200, json: { response: 'ok' } });
    });
    return calls;
}
const workData = (page: Page) => page.waitForResponse(r => new URL(r.url()).pathname.endsWith('/api/works/3984') && r.status() === 200);

test('right-clicking the header cover gives the old page\'s menu: Lisää kuva, Poista kuva, Kopioi osoite (#91)', async ({ adminPage: page }) => {
    const calls = await coverSetup(page);
    const response = workData(page);
    await openNew(page, `/works/${LE_GUIN}`);
    const editions: Ed[] = (await (await response).json()).editions;
    const first = editions.find(e => e.editionnum === 1 && (e.version ?? 1) === 1)!;
    const cover = page.locator('.wn-coverbox .wn-cover').first();
    await cover.click({ button: 'right' });
    const menu = page.locator('.wn-covermenu');
    await expect(menu.getByRole('menuitem')).toHaveText(['Lisää kuva', 'Poista kuva', 'Kopioi osoite']);
    await menu.getByRole('menuitem', { name: 'Kopioi osoite' }).click();
    await expect.poll(() => page.evaluate(() => (window as unknown as { copied?: string }).copied)).toContain(first.images[0].image_src);
    await cover.click({ button: 'right' });
    await menu.getByRole('menuitem', { name: 'Poista kuva' }).click();
    await page.locator('.p-confirm-dialog').getByRole('button', { name: 'Poista' }).click();
    await expect.poll(() => calls.find(c => c.method === 'DELETE')?.url).toBe(`/api/editions/${first.id}/images/${first.images[0].id}`);
    await cover.click({ button: 'right' });
    const chooser = page.waitForEvent('filechooser');
    await menu.getByRole('menuitem', { name: 'Lisää kuva' }).click();
    await (await chooser).setFiles({ name: 'kansi.png', mimeType: 'image/png', buffer: PNG });
    await expect.poll(() => calls.find(c => c.method === 'POST')?.url).toBe(`/api/editions/${first.id}/images`);
    await expect(page.getByText('Kuva lisätty')).toBeVisible();
});

test('a merged row\'s thumbnail menu has no Lisää kuva; the gallery\'s cover has the menu above it (#91)', async ({ adminPage: page }) => {
    await coverSetup(page);
    await openNew(page, `/works/${TOLKIEN}`);
    const merged = page.locator('.wn-version').first().locator('tbody tr:not(.wn-sub)').first();
    await merged.locator('td.c-th button').click({ button: 'right' });
    const menu = page.locator('.wn-covermenu');
    await expect(menu.getByRole('menuitem')).toHaveText(['Poista kuva', 'Kopioi osoite']);
    await page.keyboard.press('Escape');
    await merged.locator('td.c-th button').click();
    const shown = page.locator('.wn-gallery-img').first();
    await expect(shown).toBeVisible();
    await shown.click({ button: 'right' });
    await expect(menu).toBeVisible();
    // above the full-screen gallery, not behind it
    const [menuZ, galleryZ] = await page.evaluate(() => [
        Number(getComputedStyle(document.querySelector('.wn-covermenu')!).zIndex),
        Number(getComputedStyle(document.querySelector('.p-galleria-mask')!).zIndex),
    ]);
    expect(menuZ).toBeGreaterThan(galleryZ);
    await expect(menu.getByRole('menuitem', { name: 'Lisää kuva' })).toBeVisible();
});

test('Kansikuvat on a printing row adds a cover to a printing without one, and lists and deletes covers (#91)', async ({ adminPage: page }) => {
    const calls = await coverSetup(page);
    const response = workData(page);
    // every printing on its own row ("Kaikki"): Le Guin's three are one laitos row by default
    await openNew(page, `/works/${LE_GUIN}?ryhmittely=kaikki`);
    const editions: Ed[] = (await (await response).json()).editions;
    const bare = editions.find(e => e.images.length === 0)!;
    const withCover = editions.find(e => e.images.length > 0)!;
    const row = page.locator(`#painos-${bare.id}`);
    // admin icons at full width, the ⋯ menu when narrow: either way an action with the printing's label
    const action = row.getByRole('button', { name: /^Kansikuvat: / });
    if (await action.isVisible()) await action.click();
    else {
        await row.locator('.wn-kebab').click();
        await page.getByRole('menuitem', { name: 'Kansikuvat' }).click();
    }
    const dialog = page.getByRole('dialog', { name: /^Kansikuvat/ });
    await expect(dialog).toContainText('Painoksella ei ole kansikuvaa.');
    const chooser = page.waitForEvent('filechooser');
    await dialog.getByRole('button', { name: 'Lisää kuva' }).click();
    await (await chooser).setFiles([{ name: 'a.png', mimeType: 'image/png', buffer: PNG }, { name: 'b.png', mimeType: 'image/png', buffer: PNG }]);
    // several at once
    await expect.poll(() => calls.filter(c => c.method === 'POST' && c.url === `/api/editions/${bare.id}/images`).length).toBe(2);
    await dialog.getByRole('button', { name: /close|sulje/i }).first().click();
    const other = page.locator(`#painos-${withCover.id}`);
    const otherAction = other.getByRole('button', { name: /^Kansikuvat: / });
    if (await otherAction.isVisible()) await otherAction.click();
    else {
        await other.locator('.wn-kebab').click();
        await page.getByRole('menuitem', { name: 'Kansikuvat' }).click();
    }
    await expect(dialog.locator('li')).toHaveCount(withCover.images.length);
    await dialog.getByRole('button', { name: 'Poista' }).first().click();
    await page.locator('.p-confirm-dialog').getByRole('button', { name: 'Poista' }).click();
    await expect.poll(() => calls.find(c => c.method === 'DELETE')?.url).toBe(`/api/editions/${withCover.id}/images/${withCover.images[0].id}`);
});

/** Height of the JPEG inside a multipart body, from its SOF segment. */
function jpegHeight(body: Buffer): number {
    let pos = body.indexOf(Buffer.from([0xff, 0xd8])) + 2;
    while (pos > 1 && pos < body.length) {
        const marker = body[pos + 1];
        if (marker === 0xc0 || marker === 0xc2) return body.readUInt16BE(pos + 5);
        pos += 2 + body.readUInt16BE(pos + 2);
    }
    throw new Error('no JPEG SOF segment in the upload');
}

test('a cover upload sends the image at its own size as JPEG: the server makes the 500 px cover', async ({ adminPage: page }) => {
    // the E2E backend saves into the dev image folder and never deletes the file, so the upload is intercepted
    const bodies: Buffer[] = [];
    await page.route(/\/api\/editions\/\d+\/images$/, async route => {
        bodies.push(route.request().postDataBuffer() ?? Buffer.alloc(0));
        await route.fulfill({ status: 200, json: { response: 'ok' } });
    });
    const response = page.waitForResponse(r => new URL(r.url()).pathname.endsWith(`/api/works/${SPARSE}`) && r.status() === 200);
    await openNew(page, `/works/${SPARSE}`);
    const edition: Ed = (await (await response).json()).editions[0];
    // a 600 × 1200 PNG drawn in the page: big enough that the old code would have shrunk it to 500
    const png = Buffer.from(await page.evaluate(() => {
        const c = document.createElement('canvas');
        c.width = 600; c.height = 1200;
        const ctx = c.getContext('2d')!;
        ctx.fillStyle = '#2a5'; ctx.fillRect(0, 0, 600, 1200);
        ctx.fillStyle = '#fff'; ctx.font = '80px serif'; ctx.fillText('Kansi', 150, 600);
        return c.toDataURL('image/png').split(',')[1];
    }), 'base64');
    const row = page.locator(`#painos-${edition.id}`);
    const action = row.getByRole('button', { name: /^Kansikuvat: / });
    if (await action.isVisible()) await action.click();
    else {
        await row.locator('.wn-kebab').click();
        await page.getByRole('menuitem', { name: 'Kansikuvat' }).click();
    }
    const dialog = page.getByRole('dialog', { name: /^Kansikuvat/ });
    const chooser = page.waitForEvent('filechooser');
    await dialog.getByRole('button', { name: 'Lisää kuva' }).click();
    await (await chooser).setFiles([{ name: 'kansi.png', mimeType: 'image/png', buffer: png }]);
    await expect.poll(() => bodies.length).toBe(1);
    expect(bodies[0].toString('latin1')).toContain('filename="kansi.jpg"');
    expect(jpegHeight(bodies[0])).toBe(1200);
});

test('a merged row says only what its printings share: other title in bold, publisher, translators, binding and jackets (Hobitti)', async ({ adminPage: page }) => {
    await openNew(page, '/works/1505');
    const merged = page.locator('.wn-version').nth(1).locator('tbody tr:not(.wn-sub)').first();
    await expect(merged.locator('td.c-ed')).toContainText('1.–24. painos');
    const pub = merged.locator('td.c-pub');
    await expect(pub.locator('b.wn-etitle')).toHaveText('Hobitti eli sinne ja takaisin');
    await expect(pub).not.toContainText('Nimellä');
    // the printings' notes, printing places and other credits stay on their own rows (owner, 2026-11-26)
    await expect(pub).not.toContainText('Kuvitettu');
    await expect(pub).not.toContainText(/Kansi |Kuvitus /);
    await expect(pub).not.toContainText('(');
    await expect(pub.locator('.wn-tr-in')).toHaveText('Suom. Kersti Juva');
    await expect(merged.locator('td.c-book')).toHaveText(/^[^\d]*Kansipaperi, Ylivetokannet/);
    await expect(merged.locator('td.c-book')).not.toContainText(/ s\.| cm/);
    await expect(merged.locator('td.c-pages')).toHaveText('');
    // its first printing's row still has them all
    await merged.getByRole('button', { name: '1.–24. painos', exact: true }).click();
    const firstPrinting = page.locator('.wn-version').nth(1).locator('tr.wn-sub').first();
    // a printing's row in the owner's order (2026-11-26): other title in bold, publisher, translators, other credits, notes
    await expect(firstPrinting.locator('td.c-pub b.wn-etitle')).toHaveText('Hobitti eli sinne ja takaisin');
    await expect(firstPrinting.locator('td.c-pub')).not.toContainText('Nimellä');
    const order = await firstPrinting.locator('td.c-pub > *').evaluateAll(els => els.map(el => el.textContent ?? ''));
    expect(order.map(t => t.startsWith('Hobitti') ? 'title' : t.startsWith('WSOY') ? 'publisher' : t.startsWith('Suom.') ? 'translators'
        : /^(Kansi|Kuvitus) /.test(t) ? 'credits' : 'notes')).toEqual(['title', 'publisher', 'translators', 'credits', 'notes']);
    expect(order[4]).toContain('Kuvitettu');
    await expect(firstPrinting.locator('td.c-pub').getByRole('link', { name: 'J. R. R. Tolkien' }).first()).toHaveAttribute('href', /\/people\/1011$/);
    await expect(firstPrinting.locator('td.c-pub')).toContainText('Kuvitettu');
    // Kansipaperi goes with the binding on a printing's row too, not in its notes
    await expect(firstPrinting.locator('td.c-book')).toContainText('Kansipaperi');
    await expect(firstPrinting.locator('td.c-bind')).toContainText('Kansipaperi');
    await expect(firstPrinting.locator('td.c-pub')).not.toContainText('Kansipaperi');
    // a merged row names its publisher once, then the series under it: "WSOY", "Bon", not "WSOY, Bon"
    const v4 = page.locator('.wn-version').filter({ has: page.getByRole('heading', { name: '4. laitos' }) });
    const v4pub = v4.locator('tbody tr:not(.wn-sub)').first().locator('td.c-pub > div');
    await expect(v4pub).toHaveText(['WSOY', 'Bon']);
});

test('grouping lives in the URL, survives reload and back, and the next work opens with it', async ({ adminPage: page }) => {
    await openNew(page, `/works/${TOLKIEN}`);
    await page.getByRole('group', { name: 'Ryhmittely' }).getByRole('button', { name: 'Kaikki' }).click();
    await expect(page).toHaveURL(/ryhmittely=kaikki/);
    await expect(page.locator('.wn-version tbody tr')).toHaveCount(20);
    await page.reload();
    await expect(page.locator('.wn-version tbody tr')).toHaveCount(20, { timeout: 20000 });
    // Away and back: the URL brings the grouping with it.
    await page.goto(`/works/${LE_GUIN}?ryhmittely=samanlaiset`);
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
    await page.goBack();
    await expect(page).toHaveURL(/ryhmittely=kaikki/);
    await expect(page.locator('.wn-version tbody tr')).toHaveCount(20, { timeout: 20000 });
    await page.getByRole('group', { name: 'Ryhmittely' }).getByRole('button', { name: 'Laitoksittain' }).click();
    // Another work without the parameter: the last choice on this device.
    await page.goto(`/works/${LE_GUIN}`);
    await expect(newPage(page)).toBeVisible({ timeout: 20000 });
    await expect(page.getByRole('group', { name: 'Ryhmittely' }).getByRole('button', { name: 'Laitoksittain' })).toHaveAttribute('aria-pressed', 'true');
});

test('/editions/:id opens the new page with that printing picked and its cover in the header', async ({ adminPage: page }) => {
    await openNew(page, `/editions/${TOLKIEN_4TH}`);
    await expect(page.locator('.wn-cover-note')).toHaveText(/^4\. painoksen kansi, 1988 · \d+ kantta$/);
    const row = page.locator(`#painos-${TOLKIEN_4TH}`);
    await expect(row).toHaveClass(/wn-hl/);
    await expect(row).toBeInViewport();
});

// Issue #98: the stories are behind a closed button, which names their number.
test('the contents start closed behind "Näytä sisältö (N)" and open on a click', async ({ adminPage: page }) => {
    const reply = page.waitForResponse(r => new URL(r.url()).pathname === `/api/works/${COLLECTION}`);
    await openNew(page, `/works/${COLLECTION}`);
    const n = ((await (await reply).json()).stories as unknown[]).length;
    const contents = page.locator('.wn-contents');
    await expect(contents.getByRole('heading', { name: 'Sisältö' })).toBeVisible();
    const toggle = contents.getByRole('button', { name: `Näytä sisältö (${n})` });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(contents.locator('a[href^="/shorts/"]')).toHaveCount(0);
    await toggle.click();
    const hide = contents.getByRole('button', { name: 'Piilota sisältö' });
    await expect(hide).toHaveAttribute('aria-expanded', 'true');
    await expect(contents.locator('a[href^="/shorts/"]').first()).toBeVisible();
    await hide.click();
    await expect(contents.locator('a[href^="/shorts/"]')).toHaveCount(0);
});

test('in the site\'s content column an admin gets the Kirja column and the ⋯ menu; a collection\'s menu has its stories', async ({ adminPage: page }) => {
    await openNew(page, `/works/${COLLECTION}`);
    await expect(page.getByRole('heading', { name: 'Sisältö' })).toBeVisible();
    const table = page.locator('table.wn-et').first();
    await expect(table.getByRole('columnheader', { name: 'Kirja' })).toBeVisible();
    await expect(table.getByRole('columnheader', { name: 'ISBN' })).toBeHidden();
    await table.getByRole('button', { name: /^Ylläpitotoiminnot/ }).first().click();
    const menu = page.locator('.p-menu-overlay');
    await expect(menu.getByText('Novellit ja artikkelit')).toBeVisible();
    await expect(menu.getByText('Kopioi painos')).toBeVisible();
});

test('a work with little data: no button, no grouping, no laitos heading', async ({ adminPage: page }) => {
    // Production may add subjects or a description to any work: take them away from the reply so the work stays sparse.
    await page.route(`**/api/works/${SPARSE}`, async route => {
        const response = await route.fetch();
        const body = await response.json();
        await route.fulfill({ response, json: { ...body, tags: [], description: null } });
    });
    await openNew(page, `/works/${SPARSE}`);
    await expect(page.locator('.wn-orig')).toHaveCount(0);
    await expect(fact(page, 'Julkaistu')).toHaveText(/^\d{4}$/);
    // Nothing to open: no buttons and no empty subject section.
    await expect(page.getByRole('button', { name: 'Asiasanat ja kuvaus' })).toHaveCount(0);
    await expect(page.locator('.wn-cover')).toHaveCount(0);
    await expect(page.getByRole('group', { name: 'Painokset hyllyssä' })).toHaveCount(0);
    await expect(page.getByRole('group', { name: 'Ryhmittely' })).toHaveCount(0);
    await expect(page.locator('.wn-v-head')).toHaveCount(0);
    await expect(page.locator('table.wn-et tbody tr')).toHaveCount(1);
});

test('admin tools: the history opens in a dialog and the Kirjasampo box is in the sidebar', async ({ adminPage: page }) => {
    await openNew(page, `/works/${LE_GUIN}`);
    await expect(page.getByRole('complementary', { name: 'Lisätiedot' }).getByRole('heading', { name: 'Ylläpitäjille' })).toBeVisible();
    await page.getByRole('complementary', { name: 'Lisätiedot' }).getByRole('button', { name: 'Muutoshistoria' }).click();
    await expect(page.getByRole('dialog', { name: 'Muutoshistoria' })).toBeVisible();
});

test('on a phone the page fits, the printings are cards and the view toggle is gone', async ({ adminPage: page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openNew(page, `/works/${TOLKIEN}`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await expect(page.locator('table.wn-et thead').first()).toBeHidden();
    await expect(page.getByRole('group', { name: 'Näkymä' })).toBeHidden();
    // The reading mark comes right after the record.
    await expect(page.locator('.wn-narrow').first().getByRole('heading', { name: 'Oma lukumerkintä' })).toBeVisible();
    // Record, the subject headings and description button, then the printings.
    const order = await page.evaluate(() => [...document.querySelectorAll('h1, .wn-disc, #wn-printings-h')]
        .filter(el => (el as HTMLElement).offsetParent !== null).map(el => el.id || el.textContent!.trim() || el.tagName));
    expect(order).toEqual(['Taru sormusten herrasta', 'Asiasanat ja kuvaus', 'wn-printings-h']);
    await openAbout(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);

    // Le Guin: a long word in the series row once widened the page, the facts were squeezed beside the cover,
    // and the translator cell kept its desktop width in the cards (one letter a line).
    await openNew(page, `/works/${LE_GUIN}`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    const cover = (await page.locator('.wn-cover').boundingBox())!;
    const facts = (await page.locator('.wn-facts').boundingBox())!;
    expect(facts.y).toBeGreaterThanOrEqual(cover.y + cover.height - 1);
    expect(Math.abs(facts.x - cover.x)).toBeLessThanOrEqual(1);
    // The title follows the author closely, not spread over the cover's height.
    const byline = (await page.locator('.wn-byline').boundingBox())!;
    const title = (await page.locator('h1.wn-title').boundingBox())!;
    expect(title.y - (byline.y + byline.height)).toBeLessThan(16);
    // In the cards the translators are in the publisher cell, right after publisher and series (owner, 2026-11-26).
    await expect(page.locator('table.wn-et td.c-tr').first()).toBeHidden();
    const inPub = page.locator('table.wn-et td.c-pub .wn-tr-in').first();
    await expect(inPub).toBeVisible();
    expect((await inPub.boundingBox())!.width).toBeGreaterThan(200);
});

test('on a phone the binding, Kansipaperi and Ylivetokannet are whole words on the card (Hobitti)', async ({ adminPage: page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openNew(page, '/works/1505');
    const v2 = page.locator('.wn-version').nth(1);
    await v2.locator('button.wn-exp').click();
    // Sidonta kept its 84 px desktop width in the cards, so "Kansipaperi" broke mid-word (owner, 2026-11-26).
    for (const cell of [v2.locator('tbody tr:not(.wn-sub) td.c-bind'), v2.locator('tr.wn-sub').first().locator('td.c-bind')]) {
        await expect(cell).toContainText('Kansipaperi');
        expect((await cell.boundingBox())!.width).toBeGreaterThan(200);
        // the list may wrap between words, but no word breaks: each one's text box is on one line
        const broken = await cell.evaluate(el => {
            const text = el.firstChild as Text;
            return ['Sidottu', 'Nidottu', 'Kansipaperi', 'Ylivetokannet'].filter(w => {
                const at = text.data.indexOf(w);
                if (at < 0) return false;
                const range = document.createRange();
                range.setStart(text, at);
                range.setEnd(text, at + w.length);
                return range.getClientRects().length > 1;
            });
        });
        expect(broken).toEqual([]);
    }
    await expect(v2.locator('tr.wn-sub').first().locator('td.c-isbn')).toBeVisible();
    expect((await v2.locator('tr.wn-sub').first().locator('td.c-isbn').boundingBox())!.width).toBeGreaterThan(200);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});

test('the new work page has the site\'s own background and no accessibility violations', async ({ adminPage: page }) => {
    await openNew(page, `/works/${TOLKIEN}`);
    const [site, work] = await page.evaluate(() => [
        getComputedStyle(document.body).backgroundColor,
        getComputedStyle(document.querySelector('[data-work-page="uusi"]')!).backgroundColor,
    ]);
    expect(work).toBe(site);
    await page.waitForLoadState('networkidle');
    await expectAccessible(page, { include: '[data-work-page="uusi"]' });
    // And with the subject headings and the description open.
    await openAbout(page);
    await expectAccessible(page, { include: '[data-work-page="uusi"]' });
});

// Sovitukset (docs/ui-redesign/pages/sovitukset.md) on the E2E seed: Dyyni (5332) has the 1984 film and the 2000 series.
test('Sovitukset: a facts row that jumps to the section under the printings; nothing without adaptations', async ({ adminPage: page }) => {
    await openNew(page, '/works/5332');
    const fact = page.locator('.wn-facts dt', { hasText: 'Sovitukset' }).locator('xpath=following-sibling::dd[1]');
    await expect(fact.getByRole('link', { name: '2 sovitusta ↓' })).toHaveAttribute('href', '#sovitukset');
    const section = page.locator('section#sovitukset');
    await expect(section.getByRole('heading', { level: 2, name: 'Sovitukset' })).toBeVisible();
    await expect(section.locator('.sv-line')).toHaveText([/Dyyni \(Dune\)\s*·\s*David Lynch\s*·\s*1984/, /Frank Herbertin Dyyni \(Frank Herbert's Dune\)\s*·\s*Syfy\s*·\s*2000/]);
    await expect(section.locator('.sv-credit')).toBeVisible();
    // after the printings
    const order = await page.evaluate(() => {
        const p = document.querySelector('.wn-printings')!, s = document.querySelector('#sovitukset')!;
        return p.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING;
    });
    expect(order).toBeTruthy();
    await fact.getByRole('link', { name: '2 sovitusta ↓' }).click();
    await expect(page).toHaveURL(/#sovitukset$/);
    await openNew(page, '/works/4470');
    await expect(page.locator('.wn-facts dt', { hasText: 'Tyyppi' })).toBeVisible();
    await expect(page.locator('.wn-facts dt', { hasText: 'Sovitukset' })).toHaveCount(0);
    await expect(page.locator('section#sovitukset')).toHaveCount(0);
});

test('a Kokoomateos shows its parts\' tags with its own, each once (issue #111), on both work pages', async ({ adminPage: page }) => {
    // Tarinoita muumilaaksosta: "kalastus" is on its parts only
    await openNew(page, '/works/6876');
    await openAbout(page);
    const links = page.locator('.wn-subjects a');
    await expect(links.filter({ hasText: /^kalastus$/ })).toHaveCount(1);
    const names = await links.allInnerTexts();
    expect(new Set(names).size).toBe(names.length);
    await page.evaluate(() => localStorage.setItem('suomisf.workPageVersion', 'vanha'));
    await page.goto('/works/6876');
    const tags = page.locator('div').filter({ has: page.getByRole('heading', { name: 'Asiasanat', exact: true }) }).last();
    await expect(tags).toBeVisible({ timeout: 20000 });
    // five shown, the rest behind "+"
    await tags.getByRole('button', { name: /^\+/ }).click();
    await expect(tags.getByText('kalastus', { exact: true })).toHaveCount(1);
});

test('an anthology names its editor where others name the author, with no Toimittanut row; a work with an author keeps the row', async ({ adminPage: page }) => {
    await openNew(page, '/works/391'); // Kauhujen kirja: edited by Douglas E. Winter, no author
    await expect(page.locator('.wn-byline')).toHaveText('Douglas E. Winter (toim.)');
    await expect(page.locator('.wn-byline').getByRole('link', { name: 'Douglas E. Winter' })).toHaveAttribute('href', /^\/people\/\d+$/);
    await expect(page.locator('.wn-facts dt', { hasText: 'Toimittanut' })).toHaveCount(0);

    await openNew(page, '/works/50'); // Ihmisen paluu: Jack Vance, edited by Markku Sadelehto
    await expect(page.locator('.wn-byline')).toHaveText('Jack Vance');
    await expect(fact(page, 'Toimittanut')).toHaveText('Markku Sadelehto');
});
