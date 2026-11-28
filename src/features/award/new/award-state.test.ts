import { describe, expect, it } from "vitest";

import { awardRows, categorySlug, naturalAuthors, naturalName, parseListState, sortAwardRows, winnerGroups, withListState } from "./award-state";

describe("naturalName", () => {
    it("turns 'Surname, Given' around and keeps a suffix after the surname", () => {
        expect(naturalName("Bester, Alfred")).toBe("Alfred Bester");
        expect(naturalName("Le Guin, Ursula K.")).toBe("Ursula K. Le Guin");
        expect(naturalName("Miller, Walter M., Jr.")).toBe("Walter M. Miller, Jr.");
        expect(naturalName("Doe, John, III")).toBe("John Doe, III");
        expect(naturalName("Strugatski, Arkadi")).toBe("Arkadi Strugatski");
    });

    it("leaves names without a comma as they are", () => {
        expect(naturalName("Moebius")).toBe("Moebius");
        expect(naturalName("")).toBe("");
    });

    it("handles several authors and editors", () => {
        expect(naturalAuthors("Strugatski, Arkadi & Strugatski, Boris")).toBe("Arkadi Strugatski & Boris Strugatski");
        expect(naturalAuthors("Dozois, Gardner (toim.)")).toBe("Gardner Dozois (toim.)");
        expect(naturalAuthors(null)).toBe("");
    });
});

describe("categorySlug", () => {
    it("makes a readable URL value", () => {
        expect(categorySlug("Paras romaani")).toBe("paras-romaani");
        expect(categorySlug("Paras pitkä novelli")).toBe("paras-pitkä-novelli");
        expect(categorySlug("  Muu  ")).toBe("muu");
    });
});

describe("winnerGroups", () => {
    const w = (id: number, year: number, cat: { id: number; name: string; type: number } | null) => ({ id, year, category: cat });
    const novel = { id: 1, name: "Paras romaani", type: 1 };
    const story = { id: 9, name: "Paras novelli", type: 2 };
    const novella = { id: 10, name: "Paras pienoisromaani", type: 1 };

    it("groups by category in the current page's order (type, then id), each oldest first; no category is Muu, last", () => {
        const groups = winnerGroups([w(1, 1960, story), w(2, 1955, novel), w(3, 1953, novel), w(4, 1970, null), w(5, 1980, novella)]);
        expect(groups.map(g => [g.name, g.slug, g.winners.map(x => x.id)])).toEqual([
            ["Paras romaani", "paras-romaani", [3, 2]], ["Paras pienoisromaani", "paras-pienoisromaani", [5]],
            ["Paras novelli", "paras-novelli", [1]], ["Muu", "muu", [4]],
        ]);
    });

    it("can put the newest first", () => {
        expect(winnerGroups([w(1, 1953, novel), w(2, 1960, novel)], true)[0].winners.map(x => x.id)).toEqual([2, 1]);
    });
});

describe("the award list", () => {
    const awards = [
        { id: 1, name: "Hugo", domestic: false, categories: [{ id: 1 }, { id: 9 }], winner_count: 62, first_year: 1953, last_year: 2022 },
        { id: 2, name: "Atorox", domestic: true, categories: [{ id: 3 }], winner_count: 30, first_year: 1983, last_year: 2026 },
        { id: 3, name: "Tyhjä", domestic: true, categories: [], winner_count: 0, first_year: null, last_year: null },
    ];

    it("reads and writes its state, leaving defaults out", () => {
        expect(parseListState(new URLSearchParams(""))).toEqual({ haku: "", alkupera: null, jarjestys: "nimi", suunta: "nouseva" });
        expect(parseListState(new URLSearchParams("alkupera=kotimaiset&jarjestys=voittajia"))).toMatchObject({ alkupera: "kotimaiset", suunta: "laskeva" });
        expect(withListState(new URLSearchParams(), { jarjestys: "voittajia", suunta: "laskeva" }).toString()).toBe("jarjestys=voittajia");
        expect(withListState(new URLSearchParams("haku=a"), { haku: "", alkupera: "ulkomaiset" }).toString()).toBe("alkupera=ulkomaiset");
    });

    it("filters by name and origin; sorts with awards without winners last", () => {
        const rows = awardRows(awards);
        const st = (q: string) => parseListState(new URLSearchParams(q));
        expect(sortAwardRows(rows, st("haku=hu")).map(r => r.id)).toEqual([1]);
        expect(sortAwardRows(rows, st("alkupera=kotimaiset")).map(r => r.id)).toEqual([2, 3]);
        expect(sortAwardRows(rows, st("jarjestys=voittajia")).map(r => r.id)).toEqual([1, 2, 3]);
        expect(sortAwardRows(rows, st("jarjestys=vuodet")).map(r => r.id)).toEqual([1, 2, 3]);
        expect(rows[0]).toMatchObject({ categories: 2, winners: 62 });
    });
});
