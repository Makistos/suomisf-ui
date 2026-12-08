// Every page with two versions (PageVersionSwitch): its localStorage key, an address and the new page's marker.
// The new pages are the default for everyone since 2026-12-08; admins can switch to the old ones with Shift+U.
export const NEW_UI_PAGES: { key: string; url: string; marker: string }[] = [
    { key: 'front', url: '/', marker: 'front' },
    { key: 'faq', url: '/faq', marker: 'faq' },
    { key: 'search', url: '/search?q=asimov&titles=1', marker: 'search' },
    { key: 'person', url: '/people/2435', marker: 'person' },
    { key: 'people', url: '/people', marker: 'people' },
    { key: 'work', url: '/works/3984', marker: 'work' },
    { key: 'bookindex', url: '/bookindex', marker: 'bookindex' },
    { key: 'nonfiction', url: '/nonfiction', marker: 'bookindex' },
    { key: 'short', url: '/shorts/714', marker: 'short' },
    { key: 'shortindex', url: '/shortstoryindex', marker: 'shortindex' },
    { key: 'publishers', url: '/publishers', marker: 'publishers' },
    { key: 'publisher', url: '/publishers/387', marker: 'publisher' },
    { key: 'pubseriesList', url: '/pubseries', marker: 'pubseries-list' },
    { key: 'pubseries', url: '/pubseries/180', marker: 'pubseries' },
    { key: 'bookseriesList', url: '/bookseries', marker: 'bookseries-list' },
    { key: 'bookseries', url: '/bookseries/488', marker: 'bookseries' },
    { key: 'tags', url: '/tags', marker: 'tags' },
    { key: 'tag', url: '/tags/303', marker: 'tag' },
    { key: 'magazines', url: '/magazines', marker: 'magazines' },
    { key: 'magazine', url: '/magazines/47', marker: 'magazine' },
    { key: 'issue', url: '/issues/767', marker: 'issue' },
    { key: 'awards', url: '/awards', marker: 'awards' },
    { key: 'award', url: '/awards/2', marker: 'award' },
    { key: 'latest', url: '/latest', marker: 'latest' },
    { key: 'changes', url: '/changes', marker: 'changes' },
    { key: 'stats', url: '/stats', marker: 'stats' },
    { key: 'suggestion', url: '/suggestions', marker: 'suggestion' },
];

/** The storage key: 'suomisf.workPageVersion', but 'suomisf.pubseriesListVersion' for the two lists. */
export const storageKey = (key: string) => key.endsWith('List') ? `suomisf.${key}Version` : `suomisf.${key}PageVersion`;
/** The new page's marker: [data-work-page="uusi"], [data-pubseries-list="uusi"]. */
export const newPage = (marker: string) => marker.endsWith('-list') ? `[data-${marker}="uusi"]` : `[data-${marker}-page="uusi"]`;

/**
 * Tests of an old page: store "vanha" for these page types before the page loads (an admin's Shift+U choice), unless
 * the test stores a choice itself. Only admins get old pages, so the page must be the adminPage.
 */
export const oldPages = (page: { addInitScript: (fn: (keys: string[]) => void, arg: string[]) => Promise<unknown> }, ...keys: string[]) =>
    page.addInitScript(ks => { for (const k of ks) if (localStorage.getItem(k) === null) localStorage.setItem(k, 'vanha'); },
        keys.map(storageKey));
