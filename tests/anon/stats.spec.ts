import { test, expect } from '../fixtures/guard';
import { test as oldTest } from '../fixtures/old-pages';

// the old page (admins' Shift+U)
oldTest('Stats page renders every tab without errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.goto('/stats');
    await expect(page.getByRole('heading', { name: 'Tilastoja' })).toBeVisible();
    // Overview: headline tiles, no chart.
    await expect(page.getByText('Teoksia', { exact: true })).toBeVisible({ timeout: 20000 });

    for (const tabName of ['Julkaisut ajallisesti', 'Sisältö', 'Henkilöt', 'Kustantajat', 'Novellit', 'Lehdet', 'Kirjat esineinä', 'Palkinnot']) {
        await page.getByRole('tab', { name: tabName }).click();
        await expect(page.locator('.p-tabview-panel canvas').first()).toBeVisible({ timeout: 20000 });
    }

    expect(errors).toEqual([]);
});

test('the open tab is kept in the URL', async ({ page }) => {
    await page.goto('/stats?tab=lehdet');
    await expect(page.getByRole('tab', { name: 'Lehdet', selected: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Lehdet vuosittain' })).toBeVisible({ timeout: 20000 });

    await page.getByRole('tab', { name: 'Kustantajat' }).click();
    await expect(page).toHaveURL(/tab=kustantajat/);
});

test('admin-only tabs are hidden from visitors', async ({ page }) => {
    await page.goto('/stats');
    await expect(page.getByRole('tab', { name: 'Yleistä' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Kävijät' })).toHaveCount(0);
    await expect(page.getByRole('tab', { name: 'Käynnit' })).toHaveCount(0);
});

test('edition and work statistics show up in their tabs', async ({ page }) => {
    await page.goto('/stats?tab=julkaisut');
    for (const heading of ['Painokset vuosittain', 'Suomennosviive', 'Suomennosviive vuosikymmenittäin', 'Kotimaisten osuus']) {
        await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible({ timeout: 20000 });
    }

    await page.goto('/stats?tab=sisalto');
    for (const heading of ['Painoksia teosta kohden', 'Eniten painetut', 'Uudelleensuomennokset', 'Uudelleen suomennetut teokset']) {
        await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible({ timeout: 20000 });
    }

    await page.goto('/stats?tab=kirjat');
    for (const heading of ['Sivumäärät', 'Korkeus', 'Sivumäärä vuosittain', 'Sidosasu', 'Paksuimmat']) {
        await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible({ timeout: 20000 });
    }
    // Decades switch the page-count card to decades.
    await page.getByRole('group', { name: 'Suodattimet' }).getByText('Vuosikymmenittäin').click();
    await expect(page.getByRole('heading', { name: 'Sivumäärä vuosikymmenittäin' })).toBeVisible();
});

test('people and content statistics show up in their tabs', async ({ page }) => {
    await page.goto('/stats?tab=henkilot');
    for (const heading of ['Kansallisuudet', 'Tuotteliaimmat henkilöt (10)', 'Kansallisuudet vuosikymmenittäin', 'Syntymävuosikymmenet', 'Kääntäjät lähdekielittäin']) {
        await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible({ timeout: 20000 });
    }

    await page.goto('/stats?tab=sisalto');
    for (const heading of ['Teostyypit', 'Genret vuosikymmenittäin', 'Yleisimmät asiasanat', 'Pisimmät kirjasarjat', 'Asiasanat vuosikymmenittäin', 'Sarjaan kuuluvien osuus']) {
        await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible({ timeout: 20000 });
    }
});

test('publisher, story, magazine and award statistics show up in their tabs', async ({ page }) => {
    const tabs: [string, string[]][] = [
        ['kustantajat', ['Aktiiviset kustantajat', 'Keskittyminen', 'Kustantajien toiminta-ajat', 'Kustantajasarjat']],
        ['novellit', ['Julkaisukanavat', 'Tekstityypit']],
        ['lehdet', ['Lehtien sisältö vuosittain', 'Lehtien ilmestymisajat', 'Tekstit lehdittäin']],
        ['palkinnot', ['Palkitut palkinnoittain', 'Palkituimmat kirjailijat', 'Palkinnosta suomennokseen', 'Viive palkinnoittain']],
    ];
    for (const [tab, headings] of tabs) {
        await page.goto(`/stats?tab=${tab}`);
        for (const heading of headings) {
            await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible({ timeout: 20000 });
        }
    }
});

test('coverage tab shows a meter for each recorded detail', async ({ page }) => {
    await page.goto('/stats?tab=kattavuus');
    for (const heading of ['Painokset', 'Teokset', 'Henkilöt', 'Novellit']) {
        await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible({ timeout: 20000 });
    }
    await expect(page.getByRole('meter', { name: 'Kansikuva' })).toBeVisible();
    await expect(page.getByRole('meter', { name: 'Syntymävuosi' })).toBeVisible();
});

test('pages per person: role, minimum works, sorting, genre and material', async ({ page }) => {
    test.setTimeout(90000); // many steps, each waiting for the table
    await page.goto('/stats?tab=henkilot');
    const card = page.locator('.p-card, div').filter({ has: page.getByRole('heading', { name: 'Sivumäärät henkilöittäin' }) }).last();
    await expect(card.getByRole('heading', { name: 'Sivumäärät henkilöittäin' })).toBeVisible({ timeout: 20000 });
    const people = card.getByText(/^[\d\s ]+ henkilöä$/);
    const count = async () => Number((await people.innerText()).replace(/\D/g, ''));
    const column = async (n: number) => (await card.locator('tbody tr').evaluateAll(
        (trs, i) => trs.map(tr => Number((tr.children[i] as HTMLElement).innerText.replace(/\D/g, ''))), n));
    const isDescending = (xs: number[]) => xs.every((x, i) => i === 0 || xs[i - 1] >= x);

    // default: authors with at least 5 works, most pages first; 20 to a page
    await expect(card.getByRole('columnheader', { name: 'Kirjoittaja' })).toBeVisible();
    const authors = await count();
    expect(authors).toBeGreaterThan(20);
    await expect(card.locator('tbody tr')).toHaveCount(20);
    expect(isDescending(await column(3))).toBe(true);
    expect(Math.min(...await column(2))).toBeGreaterThanOrEqual(5);

    // the minimum, typed and with its buttons
    const min = card.getByLabel('Vähintään teoksia:');
    await min.fill('1');
    await min.blur();
    await expect.poll(count).toBeGreaterThan(authors);
    await card.locator('.p-inputnumber-button-up').click();
    await expect(min).toHaveValue('2');
    await min.fill('20');
    await min.blur();
    await expect.poll(count).toBeLessThan(authors);
    expect(Math.min(...await column(2))).toBeGreaterThanOrEqual(20);

    // sorting by pages per work, both ways; the average is total / works
    await card.getByRole('columnheader', { name: 'Keskimäärin' }).click();
    const avgUp = await column(4);
    expect(isDescending([...avgUp].reverse())).toBe(true);
    await card.getByRole('columnheader', { name: 'Keskimäärin' }).click();
    expect(isDescending(await column(4))).toBe(true);
    const [works, pages, avg] = [await column(2), await column(3), await column(4)];
    expect(avg[0]).toBe(Math.round(pages[0] / works[0]));
    await card.getByRole('columnheader', { name: 'Teoksia' }).click();
    expect(isDescending([...await column(2)].reverse())).toBe(true);

    // the next page
    const firstPage = await card.locator('tbody tr td:nth-child(2)').allInnerTexts();
    await card.locator('.p-paginator-next').click();
    await expect(card.locator('tbody tr td:nth-child(1)').first()).toHaveText('21');
    expect(await card.locator('tbody tr td:nth-child(2)').allInnerTexts()).not.toEqual(firstPage);

    // the other roles
    for (const [role, header] of [['Suomentajat', 'Suomentaja'], ['Toimittajat', 'Toimittaja'], ['Kirjoittajat', 'Kirjoittaja']]) {
        await card.getByRole('button', { name: role }).click();
        await expect(card.getByRole('columnheader', { name: header })).toBeVisible();
    }
    await min.fill('1');
    await min.blur();
    const allAuthors = await count();

    // the tab's genre narrows it; stories hide it
    await page.getByRole('button', { name: 'Genre', exact: true }).click();
    await page.getByRole('option', { name: 'Science fiction' }).click();
    await expect.poll(count).toBeLessThan(allAuthors);
    await page.getByRole('group', { name: 'Aineisto' }).getByRole('button', { name: 'Novellit' }).click();
    await expect(page.getByRole('heading', { name: 'Sivumäärät henkilöittäin' })).toHaveCount(0);
});
