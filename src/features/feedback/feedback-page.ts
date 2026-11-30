import type { PageKind } from "./types";

// The data pages a message can be about, by their address (implementation plan's ruling: derived here, not registered by each page).
const ROUTES: [RegExp, PageKind][] = [
    [/^\/works\/(\d+)$/, "work"], [/^\/editions\/(\d+)$/, "edition"], [/^\/people\/(\d+)$/, "person"], [/^\/shorts\/(\d+)$/, "short"],
    [/^\/magazines\/(\d+)$/, "magazine"], [/^\/issues\/(\d+)$/, "issue"], [/^\/publishers\/(\d+)$/, "publisher"],
    [/^\/bookseries\/(\d+)$/, "bookseries"], [/^\/pubseries\/(\d+)$/, "pubseries"], [/^\/awards\/(\d+)$/, "award"],
    [/^\/tags\/(\d+)$/, "tag"],
];

export const PAGE_KIND_LABEL: Record<PageKind, string> = {
    work: "teos", edition: "painos", person: "henkilö", short: "novelli", magazine: "lehti", issue: "lehden numero",
    publisher: "kustantaja", bookseries: "kirjasarja", pubseries: "kustantajan sarja", award: "palkinto", tag: "asiasana",
};

export interface FeedbackPage { kind: PageKind; id: number; title: string; url: string }

/** The data page the browser is on, with the tab's title (every page sets it), or null elsewhere. */
export const feedbackPage = (pathname: string, search: string, title: string): FeedbackPage | null => {
    for (const [pattern, kind] of ROUTES) {
        const m = pathname.match(pattern);
        if (m) return { kind, id: Number(m[1]), title: title.replace(/^SF-Bibliografia - /, "").trim(), url: pathname + search };
    }
    return null;
};
