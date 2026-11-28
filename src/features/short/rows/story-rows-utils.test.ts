import { describe, expect, it } from "vitest";

import { byRole, matchesPerson, publishedIn, StoryRowData } from "./story-rows-utils";

const story = (extra: Partial<StoryRowData> = {}): StoryRowData => ({ id: 1, title: "Peikko", orig_title: null, pubyear: 2000, ...extra });

describe("publishedIn", () => {
    it("lists each book once, then the magazine issues", () => {
        const s = story({
            editions: [{ id: 1, work: { id: 10, title: "Kokoelma", pubyear: 2001 } }, { id: 2, work: { id: 10, title: "Kokoelma", pubyear: 2001 } }],
            issues: [{ id: 5, cover_number: "2 / 2000", magazine: { name: "Spin" } }],
        });
        expect(publishedIn(s).shown.map(p => [p.to, p.label])).toEqual([["/works/10", "Kokoelma (2001)"], ["/issues/5", "Spin 2 / 2000"]]);
    });

    it("stops after max and says how many more", () => {
        const s = story({ issues: [1, 2, 3, 4, 5].map(id => ({ id, cover_number: String(id), magazine: { name: "Tähtivaeltaja" } })) });
        const p = publishedIn(s, 3);
        expect(p.shown).toHaveLength(3);
        expect(p.more).toBe(2);
        expect(publishedIn(s).more).toBe(0);
    });
});

describe("matchesPerson and byRole", () => {
    it("matches from the start of the name or a word of it", () => {
        expect(matchesPerson({ id: 1, name: "Sinisalo, Johanna", alt_name: "Johanna Sinisalo" }, "sinisalo")).toBe(true);
        expect(matchesPerson({ id: 1, name: "Sinisalo, Johanna", alt_name: "Johanna Sinisalo" }, "joh")).toBe(true);
        expect(matchesPerson({ id: 2, name: "Supinen, Pekka" }, "sinisalo")).toBe(false);
        expect(matchesPerson({ id: 2, name: "Supinen, Pekka" }, "")).toBe(false);
    });

    it("gives a role's people once each", () => {
        const p = { id: 1, name: "A, B" };
        const s = story({ contributors: [{ person: p, role: { id: 1 } }, { person: p, role: { id: 1 } }, { person: { id: 2, name: "C, D" }, role: { id: 2 } }] });
        expect(byRole(s, 1).map(x => x.id)).toEqual([1]);
        expect(byRole(s, 2).map(x => x.id)).toEqual([2]);
    });
});
