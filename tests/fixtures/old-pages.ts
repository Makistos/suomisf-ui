import { test as auth, expect } from './auth';
import { NEW_UI_PAGES, storageKey } from './new-ui-pages';

// The old pages, kept behind the admins' Shift+U since the new ones became the default (2026-12-08). Their tests run
// as the test admin with the old version stored for every page type, so `page` here is an admin page.
const KEYS = [...NEW_UI_PAGES.map(p => p.key), 'profile', 'users', 'admin'].map(storageKey);

export const test = auth.extend({
    page: async ({ adminPage }, use) => {
        await adminPage.addInitScript(ks => { for (const k of ks) localStorage.setItem(k, 'vanha'); }, KEYS);
        await use(adminPage);
    },
});

export { expect };
export type { Page } from '@playwright/test';
