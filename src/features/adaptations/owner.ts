import type { AdaptationOwner, AdaptationVia } from "./types";

/**
 * Everything that differs by who holds an adaptation's links (a work, a book series or a short story): paths, query keys and
 * the words the section and dialogs use. One place, so a new owner kind is one entry per map.
 */

const OWNER_PATHS = { work: "works", bookseries: "bookseries", story: "shorts" } as const;

/** "works/2949", "bookseries/375", "shorts/935": the owner's API path (and its page's, under /). */
export const ownerPath = (o: AdaptationOwner | AdaptationVia) => `${OWNER_PATHS[o.kind]}/${o.id}`;

/** The query key prefix of the owner's page: the page's invalidation after a save refreshes its adaptations too. */
const PAGE_KEYS = { work: "work", bookseries: "bookseries", story: "short" } as const;
export const ownerQueryKey = (owner: AdaptationOwner) => [PAGE_KEYS[owner.kind], owner.id];

/** The owner in the dialogs' sentences: "teoksella", "kirjasarjalle", "tältä novellilta"; `removed`: who else a removal changes. */
export const OWNER_WORDS = {
    work: { on: "teoksella", to: "teokselle", from: "teokselta", removed: "Muut teokset eivät muutu." },
    bookseries: {
        on: "kirjasarjalla", to: "kirjasarjalle", from: "kirjasarjalta",
        removed: "Sarjan teokset eivät enää näytä sitä, ellei teoksella ole omaa linkkiä siihen.",
    },
    story: {
        on: "novellilla", to: "novellille", from: "novellilta",
        removed: "Kokoelmat eivät enää näytä sitä, ellei kokoelmalla ole omaa linkkiä siihen.",
    },
} as const;

/** A work's line that comes from its series or a story (`via`), in the section, the edit dialog and Lisää sovitus. */
export const VIA_WORDS = {
    bookseries: {
        note: "Kirjasarjan sovitus:", editThere: "Muokkaa kirjasarjan sivulla", link: "Kirjasarjan",
        shown: "Sovitus näkyy jo kirjasarjan kautta. Muokkaa sitä kirjasarjan sivulla.",
    },
    story: {
        note: "Novellista:", editThere: "Muokkaa novellin sivulla", link: "Novellin",
        shown: "Sovitus näkyy jo novellin kautta. Muokkaa sitä novellin sivulla.",
    },
} as const;

export const capital = (s: string) => s[0].toUpperCase() + s.slice(1);
