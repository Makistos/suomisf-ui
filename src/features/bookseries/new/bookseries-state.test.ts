import { describe, expect, it } from "vitest";

import { booksQuery, listRows, parseListState, parseSeriesState, publishedBeforeEarlier, sortListRows, withListState, withSeriesState } from "./bookseries-state";

describe("the series page's state", () => {
    const parse = (q: string) => parseSeriesState(new URLSearchParams(q));

    it("opens in reading order, as a list (decided)", () => {
        expect(parse("")).toEqual({ jarjestys: "sarja", kannet: false, sivu: 1, genre: "" });
        expect(parse("jarjestys=suomennos&kannet=1&sivu=2")).toEqual({ jarjestys: "suomennos", kannet: true, sivu: 2, genre: "" });
        expect(parse("jarjestys=x&sivu=0")).toEqual({ jarjestys: "sarja", kannet: false, sivu: 1, genre: "" });
    });

    it("keeps a genre picked in Genret in the URL and the query; picking one starts from page 1 (#99)", () => {
        expect(parse("genre=SF").genre).toBe("SF");
        expect(withSeriesState(new URLSearchParams("sivu=2&kannet=1"), { genre: "SF" }).toString()).toBe("kannet=1&genre=SF");
        expect(withSeriesState(new URLSearchParams("genre=SF"), { genre: "" }).toString()).toBe("");
        expect(booksQuery(410, parse("genre=SF"))).toBe("bookseries=410&sort=series&page=1&rows=200&genre=SF");
    });

    it("writes only what differs; a new order goes back to page 1", () => {
        expect(withSeriesState(new URLSearchParams("sivu=2"), { jarjestys: "nimi" }).toString()).toBe("jarjestys=nimi");
        expect(withSeriesState(new URLSearchParams(), { kannet: true }).toString()).toBe("kannet=1");
    });

    it("asks the book index for the series in that order, with covers for Kannet", () => {
        expect(booksQuery(488, parse(""))).toBe("bookseries=488&sort=series&page=1&rows=200");
        expect(booksQuery(488, parse("jarjestys=suomennos&kannet=1"))).toBe("bookseries=488&sort=finnish&page=1&rows=200&covers=1");
        expect(booksQuery(488, parse("jarjestys=nimi"))).toBe("bookseries=488&sort=title&page=1&rows=200");
    });
});

describe("publishedBeforeEarlier", () => {
    // Discworld: Mort (4) came out in Finnish in 1994 and Noitasiskokset (6) in 1993, no. 1 only in 2000
    const w = (id: number, year: number | null) => ({ id, first_edition: year === null ? null : { pubyear: year } });
    it("flags a book that came out in Finnish before a lower-numbered one", () => {
        const flagged = publishedBeforeEarlier([w(1, 2000), w(2, 2001), w(3, 2001), w(4, 1994), w(5, 2002), w(6, 1993), w(7, 2002), w(8, 1999)]);
        expect([...flagged].sort((a, b) => a - b)).toEqual([4, 6, 8]);
    });

    it("ignores books without a Finnish printing year", () => {
        expect([...publishedBeforeEarlier([w(1, null), w(2, 1990), w(3, null)])]).toEqual([]);
    });
});

describe("the list", () => {
    const series = [
        { id: 1, name: "Kiekkomaailma", orig_name: "Discworld", partof: null, authors: [{ id: 9, name: "Pratchett, Terry", alt_name: "Terry Pratchett" }], works: 34, first_year: 1983, last_year: 2015 },
        { id: 2, name: "Soturikissat", orig_name: "Warriors", partof: null, authors: [{ id: 8, name: "Hunter, Erin", alt_name: "Erin Hunter" }], works: 6, first_year: 2003, last_year: 2004 },
        { id: 3, name: "Soturikissat, Tähtien enne", orig_name: null, partof: { id: 2, name: "Soturikissat" }, authors: [], works: 0, first_year: null, last_year: null },
    ];
    const st = (q: string) => parseListState(new URLSearchParams(q));

    it("reads and writes its state", () => {
        expect(st("")).toEqual({ nimi: "", tekija: "", paasarjat: false, jarjestys: "nimi", suunta: "nouseva" });
        expect(withListState(new URLSearchParams(), { paasarjat: true, jarjestys: "kirjoja", suunta: "laskeva" }).toString()).toBe("paasarjat=1&jarjestys=kirjoja");
    });

    it("filters by name or original name, author and main series only; sorts with empty series last", () => {
        const rows = listRows(series);
        expect(sortListRows(rows, st("nimi=disc")).map(r => r.id)).toEqual([1]);
        expect(sortListRows(rows, st("tekija=hunter")).map(r => r.id)).toEqual([2]);
        expect(sortListRows(rows, st("paasarjat=1")).map(r => r.id)).toEqual([1, 2]);
        expect(sortListRows(rows, st("jarjestys=kirjoja")).map(r => r.id)).toEqual([1, 2, 3]);
        expect(sortListRows(rows, st("jarjestys=vuodet&suunta=laskeva")).map(r => r.id)).toEqual([2, 1, 3]);
    });
});
