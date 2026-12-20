import { test, expect } from '../fixtures/auth';
import { Page } from '@playwright/test';

// The admin SpeedDial on every identity page looks and sits as it did on the old pages (compared with them until they
// were removed, 2026-12-20): fixed in the bottom right corner, white icons on its buttons, the same size.
const PAGES = [
    { name: 'person', url: '/people/2435', size: 48 },
    { name: 'work', url: '/works/3984', size: 48 },
    { name: 'short story', url: '/shorts/1028', size: 48 },
    { name: 'publisher', url: '/publishers/387', size: 64 },
    { name: 'tag', url: '/tags/303', size: 64 },
    { name: 'magazine', url: '/magazines/47', size: 48 },
    { name: 'issue', url: '/issues/767', size: 48 },
    { name: 'award', url: '/awards/2', size: 64 },
    { name: 'publisher series', url: '/pubseries/180', size: 64 },
    { name: 'book series', url: '/bookseries/488', size: 64 },
];
// Every new page with an admin SpeedDial goes here (2026-11-27: the publisher page's icons came out link-blue again).
// src/components/identity-css.test.ts checks the stylesheets of all identity pages for the same mistake.

async function dialStyle(page: Page, url: string) {
    await page.goto(url);
    const dial = page.locator('.fixed-dial');
    await expect(dial.locator('button.p-speeddial-button')).toBeVisible({ timeout: 20000 });
    await page.waitForLoadState('networkidle');
    // the closed button's own colours, read before the click, away from the mouse (the previous page's click leaves it
    // over the button) and after transitions: a page's button reset once turned its white icon page ink (2026-12-07)
    await page.mouse.move(0, 0);
    await page.evaluate(() => Promise.all(document.getAnimations().map(a => a.finished)));
    const main = await page.evaluate(() => {
        const b = document.querySelector('.fixed-dial button.p-speeddial-button')!;
        return [getComputedStyle(b).backgroundColor, getComputedStyle(b.querySelector('.p-speeddial-button-icon, .pi')!).color];
    });
    await dial.locator('button.p-speeddial-button').click();
    const action = dial.locator('.p-speeddial-action').first();
    await expect(action).toBeVisible();
    const opened = await page.evaluate(() => {
        const d = document.querySelector('.fixed-dial')!;
        const button = d.querySelector('button.p-speeddial-button')!.getBoundingClientRect();
        const a = d.querySelector('.p-speeddial-action')!;
        return {
            position: getComputedStyle(d).position,
            right: Math.round(window.innerWidth - d.getBoundingClientRect().right),
            bottom: Math.round(window.innerHeight - button.bottom),
            button: [Math.round(button.width), Math.round(button.height)],
            action: [getComputedStyle(a).backgroundColor, getComputedStyle(a).color, getComputedStyle(a.querySelector('.p-speeddial-action-icon')!).color],
        };
    });
    return { ...opened, main };
}

// The old pages' dial, at 1400 × 900 in the light scheme: primary indigo with a white icon, its actions pink with white
// icons, 32 px from the corner. Its size was the old page's: 48 px where that page set it, PrimeReact's 64 px elsewhere.
const expected = (size: number) => ({
    position: 'fixed', right: 32, bottom: 32, button: [size, size],
    main: ['rgb(63, 81, 181)', 'rgb(255, 255, 255)'],
    action: ['rgb(255, 64, 129)', 'rgb(255, 255, 255)', 'rgb(255, 255, 255)'],
});

for (const p of PAGES) {
    test(`the ${p.name} page's admin button looks and sits as before`, async ({ adminPage: page }) => {
        await page.setViewportSize({ width: 1400, height: 900 });
        expect(await dialStyle(page, p.url)).toEqual(expected(p.size));
    });
}
