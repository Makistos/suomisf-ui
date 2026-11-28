import { describe, expect, it } from "vitest";

import {
    contentGroups, issueYears, listRows, parseListState, shortIssueNumber, sortRows, withListState, yearSpan,
} from "./magazine-state";

const parse = (q: string) => parseListState(new URLSearchParams(q));

describe("shortIssueNumber", () => {
    it("drops the year the row already names", () => {
        expect(shortIssueNumber("2 / 1984", 1984)).toBe("2");
        expect(shortIssueNumber("3B / 1985", 1985)).toBe("3B");
        expect(shortIssueNumber("1-2/1999", 1999)).toBe("1-2");
    });

    it("leaves odd formats as they are", () => {
        expect(shortIssueNumber("Kesä 1990", 1990)).toBe("Kesä 1990");
        expect(shortIssueNumber("2 / 1984", 1985)).toBe("2 / 1984");
        expect(shortIssueNumber("", 1990)).toBe("");
    });
});

describe("issueYears", () => {
    it("groups issues by year, oldest first, each year in number order", () => {
        const years = issueYears([
            { id: 3, year: 1985, number: 2, number_extra: "", count: 4, cover_number: "2 / 1985" },
            { id: 1, year: 1984, number: 2, number_extra: "", count: 1, cover_number: "2 / 1984" },
            { id: 4, year: 1985, number: 3, number_extra: "B", count: 6, cover_number: "3B / 1985" },
            { id: 5, year: 1985, number: 3, number_extra: "", count: 5, cover_number: "3 / 1985" },
        ]);
        expect(years.map(y => [y.year, y.issues.map(i => i.id)])).toEqual([[1984, [1]], [1985, [3, 5, 4]]]);
    });
});

describe("the magazine list", () => {
    const mags = [
        { id: 1, name: "Tähtivaeltaja", type: { id: 1, name: "Fanzine" }, issues: [{ id: 1, year: 1984 }, { id: 2, year: 2025 }, { id: 3, year: 2000 }] },
        { id: 2, name: "Aikakone", type: { id: 2, name: "SF-lehdet" }, issues: [{ id: 4, year: 1981 }] },
        { id: 3, name: "Blimp Attack", type: { id: 1, name: "Fanzine" }, issues: [] },
    ];

    it("reads and writes its state, leaving defaults out", () => {
        expect(parse("")).toEqual({ haku: "", tyyppi: null, luetteloidut: false, jarjestys: "nimi", suunta: "nouseva" });
        expect(parse("haku=t%C3%A4h&tyyppi=1&luetteloidut=1&jarjestys=numerot")).toMatchObject({
            haku: "täh", tyyppi: 1, luetteloidut: true, jarjestys: "numerot", suunta: "laskeva",
        });
        expect(parse("tyyppi=x&jarjestys=y&suunta=z")).toMatchObject({ tyyppi: null, jarjestys: "nimi", suunta: "nouseva" });
        expect(withListState(new URLSearchParams(), { jarjestys: "numerot", suunta: "laskeva" }).toString()).toBe("jarjestys=numerot");
        expect(withListState(new URLSearchParams("haku=a"), { haku: "", tyyppi: 2 }).toString()).toBe("tyyppi=2");
    });

    it("gives each magazine its years and issue count", () => {
        expect(yearSpan([1984, 2025, 2000])).toEqual({ first: 1984, last: 2025 });
        expect(yearSpan([])).toBeNull();
        const rows = listRows(mags);
        expect(rows[0]).toMatchObject({ issues: 3, first: 1984, last: 2025 });
        expect(rows[2]).toMatchObject({ issues: 0, first: null });
    });

    it("filters by name, type and catalogued; sorts with magazines without issues last", () => {
        const rows = listRows(mags);
        expect(sortRows(rows, parse("haku=aika")).map(r => r.id)).toEqual([2]);
        expect(sortRows(rows, parse("tyyppi=1")).map(r => r.id)).toEqual([3, 1]);
        expect(sortRows(rows, parse("luetteloidut=1")).map(r => r.id)).toEqual([2, 1]);
        expect(sortRows(rows, parse("jarjestys=numerot")).map(r => r.id)).toEqual([1, 2, 3]);
        expect(sortRows(rows, parse("jarjestys=numerot&suunta=nouseva")).map(r => r.id)).toEqual([2, 1, 3]);
        expect(sortRows(rows, parse("jarjestys=vuodet")).map(r => r.id)).toEqual([2, 1, 3]);
        expect(sortRows(rows, parse("jarjestys=tyyppi")).map(r => r.id)).toEqual([3, 1, 2]);
    });
});

describe("contentGroups", () => {
    it("groups an issue's contents by type, stories first, in the issue's own order", () => {
        const s = (id: number, type: number, name: string) => ({ id, type: { id: type, name } });
        const groups = contentGroups([s(1, 7, "Artikkeli"), s(2, 1, "Novelli"), s(3, 4, "Runo"), s(4, 7, "Artikkeli"), s(5, 1, "Novelli")]);
        expect(groups.map(g => [g.label, g.items.map(i => i.id)])).toEqual([["Novellit", [2, 5]], ["Runot", [3]], ["Artikkelit", [1, 4]]]);
        expect(contentGroups([s(1, 9, "Jälkisanat"), s(2, 99, "Uusi tyyppi")]).map(g => g.label)).toEqual(["Jälkisanat", "Uusi tyyppi"]);
    });
});
