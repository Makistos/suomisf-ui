import { expect, Page } from '@playwright/test';

/** An address of each page type and the page's marker. Sovitukset and the account pages have only specs of their own. */
export const PAGES: { url: string; marker: string }[] = [
    { url: '/', marker: 'front' },
    { url: '/faq', marker: 'faq' },
    { url: '/search?q=asimov&titles=1', marker: 'search' },
    { url: '/people/2435', marker: 'person' },
    { url: '/people', marker: 'people' },
    { url: '/works/3984', marker: 'work' },
    { url: '/bookindex', marker: 'bookindex' },
    { url: '/nonfiction', marker: 'bookindex' },
    { url: '/shorts/714', marker: 'short' },
    { url: '/shortstoryindex', marker: 'shortindex' },
    { url: '/publishers', marker: 'publishers' },
    { url: '/publishers/387', marker: 'publisher' },
    { url: '/pubseries', marker: 'pubseries-list' },
    { url: '/pubseries/180', marker: 'pubseries' },
    { url: '/bookseries', marker: 'bookseries-list' },
    { url: '/bookseries/488', marker: 'bookseries' },
    { url: '/tags', marker: 'tags' },
    { url: '/tags/303', marker: 'tag' },
    { url: '/magazines', marker: 'magazines' },
    { url: '/magazines/47', marker: 'magazine' },
    { url: '/issues/767', marker: 'issue' },
    { url: '/awards', marker: 'awards' },
    { url: '/awards/2', marker: 'award' },
    { url: '/latest', marker: 'latest' },
    { url: '/changes', marker: 'changes' },
    { url: '/stats', marker: 'stats' },
    { url: '/suggestions', marker: 'suggestion' },
];

/** The page's outer element: [data-work-page="uusi"], [data-pubseries-list="uusi"]. */
export const pageMarker = (marker: string) => marker.endsWith('-list') ? `[data-${marker}="uusi"]` : `[data-${marker}-page="uusi"]`;

/**
 * Collects the API requests that fail; the returned function expects none. Most pages show their outer element and
 * heading even without data, so seeing those is not enough.
 */
export function watchApi(page: Page): () => void {
    const failed: string[] = [];
    page.on('response', r => {
        if (r.url().includes('/api/') && r.status() >= 400) failed.push(`${r.status()} ${r.request().method()} ${r.url()}`);
    });
    page.on('requestfailed', r => {
        const reason = r.failure()?.errorText ?? '';
        // aborted: the page itself dropped the request
        if (r.url().includes('/api/') && !reason.includes('ABORTED')) failed.push(`${reason} ${r.method()} ${r.url()}`);
    });
    return () => expect(failed, 'failed API requests').toEqual([]);
}
