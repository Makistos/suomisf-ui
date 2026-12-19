import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';
import { expectAccessible } from '../fixtures/axe';

// The new profile, user list and admin page (docs/ui-redesign/pages/users-admin.md, identity style) under trial. The profile's
// lists come from GET /api/users/:id/books, paged on the server. User 2 has a large collection in the test data.
const rows = (page: Page) => page.locator('.usr-table tbody tr');

async function open(page: Page, key: 'profile' | 'users' | 'admin', url: string) {
    await page.goto('/faq');
    await page.evaluate(k => localStorage.setItem(`suomisf.${k}PageVersion`, 'uusi'), key);
    await page.goto(url);
}

test('the profile: facts and tab counts from the API; the collection 25 a page with written-out printings and prices in words', async ({ adminPage: page }) => {
    const response = page.waitForResponse(r => r.url().includes('/api/users/2/books?')).then(r => r.json());
    await open(page, 'profile', '/users/2');
    const data = await response;
    await expect(page.locator('.usr-facts')).toContainText(`${data.counts.owned.toLocaleString('fi-FI').replace(/\s/g, ' ')} painosta kokoelmassa`);
    await expect(page.getByRole('tab', { name: /^Kokoelma/ })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tab', { name: /^Muistilista/ }).locator('small')).toHaveText(String(data.counts.wishlist));
    await expect(rows(page)).toHaveCount(25);
    await expect(page.locator('.usr-paging')).toContainText('Näytetään 1–25');
    const header = await page.locator('.usr-table th').allInnerTexts();
    expect(header).toEqual(['Kirja', 'Kustantaja ja vuosi', 'Painos', 'Kunto', 'Hinta', 'Huomautus']);
    await expect(rows(page).first().locator('.usr-book a')).toHaveAttribute('href', /\/works\/\d+$/);
    await expect(page.locator('.usr-price small').first()).toHaveText(/vastine|sama painos/);
    // another user's profile: no owner note, no export
    await expect(page.locator('.usr-note')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Lataa CSV' })).toHaveCount(0);
});

test('tabs by name in the URL; search, condition chips and sort; paging', async ({ adminPage: page }) => {
    await open(page, 'profile', '/users/2');
    await expect(rows(page).first()).toBeVisible({ timeout: 20000 });
    await page.getByRole('group', { name: 'Kunto' }).getByRole('button', { name: 'K3' }).click();
    await expect(page).toHaveURL(/kunto=3/);
    await expect.poll(async () => (await page.locator('tbody .usr-cond').allInnerTexts()).every(t => t.endsWith('K3'))).toBe(true);
    await page.getByLabel('Järjestys').selectOption({ label: 'Uusimmat ensin' });
    await expect(page).toHaveURL(/jarjestys=uusin/);
    await page.getByLabel('Hae').fill('asimov');
    await page.getByLabel('Hae').press('Enter');
    await expect(page).toHaveURL(/haku=asimov/);
    await expect(rows(page).first().locator('.usr-book small')).toContainText('Asimov');
    await page.reload();
    await expect(page.getByLabel('Hae')).toHaveValue('asimov', { timeout: 20000 });
    await page.getByRole('tab', { name: /^Muistilista/ }).click();
    await expect(page).toHaveURL(/nakyma=muistilista$/);
    await expect(page.locator('.usr-table th')).not.toContainText(['Kunto']);
    await page.getByRole('tab', { name: /^Luetut/ }).click();
    await expect(page).toHaveURL(/nakyma=luetut/);
    await expect(page.getByRole('group', { name: 'Mielipide' })).toBeVisible();
    await page.goto('/users/2');
    await page.getByRole('button', { name: 'Seuraava ›' }).click();
    await expect(page).toHaveURL(/sivu=2/);
    await expect(page.locator('.usr-paging')).toContainText('Näytetään 26–50');
});

test('statistics of the collection: numbers, the value, every bar opening its works, the controls and the years', async ({ adminPage: page }) => {
    await open(page, 'profile', '/users/2?nakyma=tilastot');
    // editions, value, pages, shelf space, short stories in the books
    await expect(page.locator('.usr-numbers > div')).toHaveCount(5, { timeout: 20000 });
    await expect(page.locator('.usr-numbers')).toContainText('novellia kirjoissa');
    await expect(page.locator('.usr-bars h3')).toContainText(['Genret', 'Kustantajat', 'Alkukieli', 'Teostyypit', 'Kunto', 'Kirjoittajat',
        'Kirjoittajien kansallisuus', 'Kirjasarjat', 'Kustantajasarjat']);
    await expect(page.getByRole('tab', { name: 'Kokoelma', selected: true }).last()).toBeVisible();
    const block = (title: string) => page.locator('.usr-bars > div').filter({ has: page.getByRole('heading', { name: title, exact: true }) });
    const dialog = page.getByRole('dialog');

    // a genre's label opens its owned works
    await block('Genret').locator('.usr-bar-pick').first().click();
    await expect(dialog).toBeVisible({ timeout: 20000 });
    await expect(dialog.getByRole('link').first()).toBeVisible({ timeout: 20000 });
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    for (const title of ['Kustantajat', 'Alkukieli', 'Teostyypit', 'Kirjoittajien kansallisuus']) {
        await block(title).locator('.usr-bar-pick').first().click();
        await expect(dialog.getByRole('link').first()).toBeVisible({ timeout: 20000 });
        await page.keyboard.press('Escape');
        await expect(dialog).toBeHidden();
    }
    await expect(block('Kirjoittajat').getByRole('link').first()).toHaveAttribute('href', /^\/people\/\d+$/);
    await expect(block('Kirjasarjat').getByRole('link').first()).toHaveAttribute('href', /^\/bookseries\/\d+$/);
    await expect(block('Kirjasarjat').locator('.usr-bar b').first()).toHaveText(/^\d+\/\d+$/);
    await expect(block('Kustantajasarjat').getByRole('link').first()).toHaveAttribute('href', /^\/pubseries\/\d+$/);
    await expect(block('Kustantajasarjat').locator('.usr-bar b').first()).toHaveText(/^\d+\/\d+$/);
    await expect(block('Kustantajasarjat').locator('.usr-snote')).toContainText(/sarjaa, joista vähintään kaksi kirjaa/);

    // the publishers: one genre's, then all of them
    const publishers = block('Kustantajat');
    const shown = await publishers.locator('.usr-bar').count();
    expect(shown).toBe(10);
    await publishers.getByLabel('Genre').selectOption({ label: 'Fantasia' });
    await expect(publishers.locator('.usr-snote').first()).toContainText('genressä Fantasia');
    await publishers.getByLabel('Genre').selectOption('');
    await publishers.getByLabel('Näytä').selectOption('kaikki');
    await expect.poll(() => publishers.locator('.usr-bar').count()).toBeGreaterThan(10);

    // Palkitut teokset lists the owned award winners
    await expect(page.locator('.usr-value').filter({ hasText: 'on palkittu' })).toContainText(/\d+ \/ [\d ]+ teoksesta on palkittu/);
    await page.getByRole('button', { name: 'Näytä palkitut teokset' }).click();
    await expect(dialog.getByRole('link').first()).toBeVisible({ timeout: 20000 });
    await page.keyboard.press('Escape');

    // the years: Finnish editions or original years
    await expect(page.getByText('Julkaisut vuosittain')).toBeVisible();
    await page.getByRole('radio', { name: 'Alkuperäinen julkaisuvuosi' }).or(page.getByRole('button', { name: 'Alkuperäinen julkaisuvuosi' })).first().click();
    await expect(page.getByText('Teoksia alkuperäisen julkaisuvuoden ja kielen mukaan.')).toBeVisible();

    await page.getByRole('button', { name: 'Kokoelman arvon erittely' }).click();
    await expect(dialog).toBeVisible({ timeout: 20000 });
});

test('the statistics tab has no accessibility violations and fits a phone', async ({ adminPage: page }) => {
    await open(page, 'profile', '/users/2?nakyma=tilastot');
    await expect(page.locator('.usr-bars h3').first()).toBeVisible({ timeout: 20000 });
    await page.waitForLoadState('networkidle');
    await expectAccessible(page, { include: '[data-profile-page="uusi"]' });
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});

test('statistics of the read works: a tab of their own in the URL; empty says so', async ({ adminPage: page }) => {
    await open(page, 'profile', '/users/2?nakyma=tilastot');
    await page.getByRole('tab', { name: 'Luetut' }).last().click();
    await expect(page).toHaveURL(/nakyma=tilastot&tilasto=luetut/);
    // the test data has no read marks
    await expect(page.getByText('Ei luettuja teoksia.')).toBeVisible({ timeout: 20000 });
    await page.getByRole('tab', { name: 'Kokoelma' }).last().click();
    await expect(page).not.toHaveURL(/tilasto=/);
});

test('statistics of the read works show works, not editions, and no condition or value', async ({ adminPage: page }) => {
    const json = (body: unknown) => ({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    await page.route('**/api/user/2/read/stats', r => r.fulfill(json({
        total_read: 3, total_pages: 900, shelf_width_meters: 0.1, short_story_count: 4,
        publisher_distribution: [{ id: 1, name: 'WSOY', count: 3, genres: { SF: 3 } }],
        language_distribution: [{ id: 1, name: 'englanti', count: 3 }], worktype_distribution: [{ id: 1, name: 'Romaani', count: 3 }],
        editions_by_year: [], origworks_by_year: [],
    })));
    await page.route('**/api/users/2/stats/read-genres', r => r.fulfill(json([{ id: 5, abbr: 'SF', name: 'Science Fiction', count: 3 }])));
    await page.route('**/api/users/2/stats/more?list=read', r => r.fulfill(json({
        conditions: [], authors: [{ id: 3112, name: 'Philip K. Dick', count: 2 }], nationalities: [{ id: 3, name: 'Yhdysvallat', count: 3 }],
        works: 3, awarded_works: 1, series: [], series_count: 0, series_complete: 0,
        pubseries: [{ id: 107, name: 'LIKE Scifi', have: 2, total: 69 }], pubseries_count: 1, pubseries_complete: 0,
    })));
    await open(page, 'profile', '/users/2?nakyma=tilastot&tilasto=luetut');
    await expect(page.locator('.usr-numbers')).toContainText('3luettua teosta', { timeout: 20000 });
    await expect(page.locator('.usr-numbers > div')).toHaveCount(3);
    await expect(page.locator('.usr-bars h3')).toHaveText(['Genret', 'Kustantajat', 'Alkukieli', 'Teostyypit', 'Kirjoittajat',
        'Kirjoittajien kansallisuus', 'Kustantajasarjat']);
    await expect(page.getByText('1 sarjaa, joista vähintään kaksi teosta; 0 kokonaan.', { exact: false })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Kokoelman arvon erittely' })).toHaveCount(0);
    await expect(page.getByText('1 / 3 teoksesta on palkittu.')).toBeVisible();
});

test('the user list: sorted by collection size, search and chips in the URL, "–" for empty counts', async ({ adminPage: page }) => {
    await open(page, 'users', '/users');
    await expect(rows(page).first()).toBeVisible({ timeout: 20000 });
    const owned = (await page.locator('tbody tr td:nth-child(2)').allInnerTexts()).map(t => Number(t.replace(/\D/g, '')) || 0);
    expect(owned).toEqual([...owned].sort((a, b) => b - a));
    await expect(page.locator('tbody .usr-dim').first()).toHaveText('–');
    await page.getByRole('group', { name: 'Rajaus' }).getByRole('button', { name: 'Ylläpitäjät' }).click();
    await expect(page).toHaveURL(/rajaus=yllapitajat/);
    await expect(rows(page).filter({ hasNot: page.locator('.usr-role') })).toHaveCount(0);
    await expect(rows(page).first().locator('.usr-role')).toHaveText('Ylläpitäjä');
    await page.getByRole('searchbox', { name: 'Nimi' }).fill('test');
    await expect(page).toHaveURL(/haku=test/);
    await expect(rows(page).first().getByRole('link')).toHaveAttribute('href', /\/users\/\d+$/);
});

test('the admin page: the tool buttons on top, one tool at a time in the URL, quick actions', async ({ adminPage: page }) => {
    await open(page, 'admin', '/admin');
    const tools = page.getByRole('navigation', { name: 'Työkalut' }).getByRole('button');
    await expect(tools).toHaveCount(7, { timeout: 20000 });
    // Palaute first, and the tool the page opens with (feedback.md 3)
    await expect(page.getByRole('region', { name: 'Palaute' })).toBeVisible();
    // the buttons come before the tool, and the tool has no heading of its own
    await expect(page.locator('.usr-tool h2')).toHaveCount(0);
    await tools.filter({ hasText: 'Samankaltaiset asiasanat' }).click();
    await expect(page).toHaveURL(/tyokalu=asiasanaparit/);
    await expect(page.getByRole('region', { name: 'Samankaltaiset asiasanat' })).toBeVisible();
    await tools.filter({ hasText: 'Sovitukset: linkit puuttuvat' }).click();
    await expect(page).toHaveURL(/tyokalu=sovituslinkit/);
    await expect(page.getByRole('region', { name: 'Sovitukset: linkit puuttuvat' }).getByRole('button', { name: 'Hae teoksia' })).toBeVisible();
    // Kirjasampo: puuttuvat; start is not pressed: it would call kirjasampo.fi
    await tools.filter({ hasText: 'Kirjasampo: puuttuvat' }).click();
    await expect(page).toHaveURL(/tyokalu=kirjasampo-puuttuvat/);
    const check = page.getByRole('region', { name: 'Kirjasampo: puuttuvat' });
    await expect(check.getByRole('button', { name: 'Aloita tarkistus' })).toBeEnabled({ timeout: 20000 });
    await expect(check.getByText(/Tarkistusta ei ole vielä tehty|Edellinen tarkistus/)).toBeVisible();
    await expect(check.getByText(/Tarkistettavana [1-9]\d* teosta ja [1-9]\d* tekijää\./)).toBeVisible();
    await page.goto('/admin?tyokalu=linkkilahteet');
    await expect(page.getByRole('region', { name: 'Teosten linkkien lähteet' })).toBeVisible({ timeout: 20000 });
    await expect(tools.filter({ hasText: 'Teosten linkkien lähteet' })).toHaveAttribute('aria-current', 'true');
    await page.getByRole('button', { name: 'Uusi henkilö' }).click();
    await expect(page.getByRole('dialog', { name: 'Uusi henkilö' })).toBeVisible({ timeout: 20000 });
    await page.keyboard.press('Escape');
    await expect(page.getByRole('link', { name: 'Muutokset' })).toHaveAttribute('href', '/changes');
});

test('an unknown user says so; on a phone the pages fit; no accessibility violations', async ({ adminPage: page }) => {
    await open(page, 'profile', '/users/2');
    await expect(rows(page).first()).toBeVisible({ timeout: 20000 });
    const [site, own] = await page.evaluate(() => [
        getComputedStyle(document.body).backgroundColor,
        getComputedStyle(document.querySelector('[data-profile-page="uusi"]')!).backgroundColor,
    ]);
    expect(own).toBe(site);
    await page.waitForLoadState('networkidle');
    await expectAccessible(page, { include: '[data-profile-page="uusi"]' });
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await open(page, 'users', '/users');
    await expect(rows(page).first()).toBeVisible({ timeout: 20000 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.waitForLoadState('networkidle');
    await expectAccessible(page, { include: '[data-users-page="uusi"]' });
    await page.goto('/users/99999999');
    await expect(page.getByText('Käyttäjää ei löytynyt')).toBeVisible({ timeout: 20000 });
});

test('statistics: pages per person from the owned printings or the read works, every control', async ({ adminPage: page }) => {
    test.setTimeout(90000);
    await open(page, 'profile', '/users/2?nakyma=tilastot');
    const card = page.locator('div').filter({ has: page.getByRole('heading', { name: 'Sivumäärät henkilöittäin' }) }).last();
    await expect(card.getByText(/omistamistasi painoksista/)).toBeVisible({ timeout: 20000 });
    const people = card.getByText(/^[\d\s ]+ henkilöä$/);
    const count = async () => Number((await people.innerText()).replace(/\D/g, ''));
    const column = async (n: number) => card.locator('tbody tr').evaluateAll(
        (trs, i) => trs.map(tr => Number((tr.children[i] as HTMLElement).innerText.replace(/\D/g, ''))), n);

    // a collection starts from one work; most pages first
    await expect(card.getByLabel('Vähintään teoksia:')).toHaveValue('1');
    const all = await count();
    expect(all).toBeGreaterThan(0);
    const pages = await column(3);
    expect(pages).toEqual([...pages].sort((a, b) => b - a));
    await expect(card.locator('tbody a').first()).toHaveAttribute('href', /^\/people\/\d+$/);

    const min = card.getByLabel('Vähintään teoksia:');
    await card.locator('.p-inputnumber-button-up').click();
    await expect(min).toHaveValue('2');
    await expect.poll(count).toBeLessThanOrEqual(all);
    await card.locator('.p-inputnumber-button-down').click();
    await expect(min).toHaveValue('1');
    await card.getByRole('columnheader', { name: 'Keskimäärin' }).click();
    const avg = await column(4);
    expect(avg).toEqual([...avg].sort((a, b) => a - b));

    for (const [role, header, note] of [['Suomentajat', 'Suomentaja', /vain hänen suomentamansa painokset/], ['Toimittajat', 'Toimittaja', null],
        ['Kirjoittajat', 'Kirjoittaja', null]] as const) {
        await card.getByRole('button', { name: role }).click();
        await expect(card.getByRole('columnheader', { name: header })).toBeVisible();
        if (note) await expect(card.getByText(note)).toBeVisible();
    }

    // the read works: their own source and note
    const asked: string[] = [];
    await page.route('**/api/users/2/stats/pages?*list=read*', r => {
        asked.push(r.request().url());
        return r.fulfill({ status: 200, contentType: 'application/json',
            body: JSON.stringify([{ id: 3112, name: 'Dick, Philip K.', alt_name: 'Philip K. Dick', works: 2, pages: 500 }]) });
    });
    await page.route('**/api/user/2/read/stats', r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
        total_read: 2, total_pages: 500, shelf_width_meters: 0, short_story_count: 0, publisher_distribution: [],
        language_distribution: [], worktype_distribution: [], editions_by_year: [], origworks_by_year: [],
    }) }));
    await page.getByRole('tab', { name: 'Luetut' }).last().click();
    const readCard = page.locator('div').filter({ has: page.getByRole('heading', { name: 'Sivumäärät henkilöittäin' }) }).last();
    await expect(readCard.getByText(/luetuista teoksista/)).toBeVisible({ timeout: 20000 });
    await expect(readCard.locator('tbody tr')).toHaveCount(1);
    await expect(readCard.locator('tbody tr')).toContainText(['Philip K. Dick', '2', '500', '250'].join(''));
    expect(asked.some(u => u.includes('role=1'))).toBe(true);
});
