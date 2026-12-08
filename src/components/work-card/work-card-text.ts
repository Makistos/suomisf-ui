// The work card's text (docs/ui-redesign/pages/work-popup.md): pure, so every rule has a unit test.
import type { Work } from "@features/work/types";
import type { Edition } from "@features/edition/types";
import type { Awarded } from "@features/award/types";
import type { User } from "@features/user/types";
import type { PersonBrief } from "@features/person/types";
import { editionIsOwned } from "@features/edition/utils/edition-is-owned";
import { editionIsWishlisted } from "@features/edition/utils/edition-is-wishlisted";
import { showsOriginal } from "@utils/original-title";

const AWARDS_SHOWN = 3;

/** The writers, once each; without writers the editors, after "Toim. ". */
export const authorsLine = (work: Work): { prefix: "" | "Toim. "; people: PersonBrief[] } => {
    const inRole = (role: number) => {
        const seen = new Map<number, PersonBrief>();
        for (const c of work.contributions ?? []) if (c.role.id === role && !seen.has(c.person.id)) seen.set(c.person.id, c.person);
        return [...seen.values()];
    };
    const writers = inRole(1);
    return writers.length > 0 ? { prefix: "", people: writers } : { prefix: "Toim. ", people: inRole(3) };
};

export const showOriginal = (work: Work): boolean => showsOriginal(work.orig_title, work.title, work.language_name?.id);

/** "Hugo 1970, Nebula 1970"; beyond three, "… ja 2 muuta". */
export const awardsText = (awards: Awarded[] | undefined): string | null => {
    if (!awards || awards.length === 0) return null;
    const shown = awards.slice(0, AWARDS_SHOWN).map(a => `${a.award.name} ${a.year}`).join(", ");
    return awards.length > AWARDS_SHOWN ? `${shown} ja ${awards.length - AWARDS_SHOWN} muuta` : shown;
};

/** "3 painosta, WSOY 1976–1992"; several publishers give only the years. */
export const printingsText = (editions: Edition[]): string | null => {
    if (editions.length === 0) return null;
    const years = editions.map(e => Number(e.pubyear)).filter(y => y > 0);
    const publishers = new Set(editions.map(e => e.publisher?.name).filter(Boolean));
    const span = years.length === 0 ? "" : Math.min(...years) === Math.max(...years) ? String(years[0]) : `${Math.min(...years)}–${Math.max(...years)}`;
    const where = [publishers.size === 1 ? [...publishers][0] : null, span].filter(Boolean).join(" ");
    return `${editions.length === 1 ? "1 painos" : `${editions.length} painosta`}${where ? `, ${where}` : ""}`;
};

/** "Julkaistu: Otava 2000, 2. painos": the printing a latest-additions cover stands for (its publication, not when it was added). */
export const addedText = (edition: Edition): string => {
    const parts = [[edition.publisher?.name, edition.pubyear].filter(Boolean).join(" ")];
    if (Number(edition.version) > 1) parts.push(`${edition.version}. laitos`);
    if (Number(edition.editionnum) > 1) parts.push(`${edition.editionnum}. painos`);
    return `Julkaistu: ${parts.join(", ")}`;
};

/** The signed-in user's mark: an owned printing wins over a wishlisted one. */
export const userMark = (editions: Edition[], user: User | null): "owned" | "wishlisted" | null => {
    if (editions.some(e => editionIsOwned(e, user))) return "owned";
    if (editions.some(e => editionIsWishlisted(e, user))) return "wishlisted";
    return null;
};
