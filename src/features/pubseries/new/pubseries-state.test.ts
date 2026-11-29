import { describe, expect, it } from "vitest";

import { editionsQuery, listRows, parseListState, parseSeriesState, sortListRows, withListState, withSeriesState } from "./pubseries-state";

describe("the series page's state", () => {
    const parse = (q: string) => parseSeriesState(new URLSearchParams(q));

    it("opens in series order, as a list, 100 a page (decided: text first)", () => {
        expect(parse("")).toEqual({ jarjestys: "sarja", kannet: false, sivu: 1, riveja: 100, genre: "" });
        expect(parse("jarjestys=kirjoittaja&kannet=1&sivu=2&riveja=50")).toEqual({ jarjestys: "kirjoittaja", kannet: true, sivu: 2, riveja: 50, genre: "" });
        expect(parse("jarjestys=x&riveja=7&sivu=0")).toEqual({ jarjestys: "sarja", kannet: false, sivu: 1, riveja: 100, genre: "" });
    });

    it("keeps a genre picked in Genret in the URL and the query; picking one starts from page 1 (#99)", () => {
        expect(parse("genre=F").genre).toBe("F");
        expect(withSeriesState(new URLSearchParams("sivu=3"), { genre: "F" }).toString()).toBe("genre=F");
        expect(editionsQuery(parse("genre=F&sivu=2"))).toBe("sort=series&page=2&rows=100&genre=F");
    });

    it("writes only what differs; a new order goes back to page 1", () => {
        expect(withSeriesState(new URLSearchParams("sivu=2"), { jarjestys: "nimi" }).toString()).toBe("jarjestys=nimi");
        expect(withSeriesState(new URLSearchParams("jarjestys=nimi"), { kannet: true }).toString()).toBe("jarjestys=nimi&kannet=1");
        expect(withSeriesState(new URLSearchParams("kannet=1"), { kannet: false }).toString()).toBe("");
    });

    it("asks the API for the order and page", () => {
        expect(editionsQuery(parse("jarjestys=kirjoittaja&sivu=2"))).toBe("sort=author&page=2&rows=100");
        expect(editionsQuery(parse(""))).toBe("sort=series&page=1&rows=100");
    });
});

describe("the list", () => {
    const series = [
        { id: 1, name: "Sci-fi -sarja", publisher: { id: 387, name: "WSOY" }, editions: 55, first_year: 1974, last_year: 1996 },
        { id: 2, name: "Aikakone", publisher: { id: 6, name: "Aikakone ry" }, editions: 0, first_year: null, last_year: null },
        { id: 3, name: "Keltainen kirjasto", publisher: { id: 9, name: "Tammi" }, editions: 12, first_year: 1960, last_year: 2001 },
    ];
    const st = (q: string) => parseListState(new URLSearchParams(q));

    it("reads and writes its state", () => {
        expect(st("")).toEqual({ nimi: "", kustantaja: "", jarjestys: "nimi", suunta: "nouseva" });
        expect(st("jarjestys=kirjoja").suunta).toBe("laskeva");
        expect(withListState(new URLSearchParams(), { jarjestys: "kirjoja", suunta: "laskeva" }).toString()).toBe("jarjestys=kirjoja");
        expect(withListState(new URLSearchParams("nimi=a"), { nimi: "", kustantaja: "ws" }).toString()).toBe("kustantaja=ws");
    });

    it("filters by name and publisher; sorts with empty series last", () => {
        const rows = listRows(series);
        expect(sortListRows(rows, st("nimi=sci")).map(r => r.id)).toEqual([1]);
        expect(sortListRows(rows, st("kustantaja=tam")).map(r => r.id)).toEqual([3]);
        expect(sortListRows(rows, st("")).map(r => r.id)).toEqual([2, 3, 1]);
        expect(sortListRows(rows, st("jarjestys=kirjoja")).map(r => r.id)).toEqual([1, 3, 2]);
        expect(sortListRows(rows, st("jarjestys=vuodet")).map(r => r.id)).toEqual([3, 1, 2]);
        expect(sortListRows(rows, st("jarjestys=kustantaja")).map(r => r.id)).toEqual([2, 3, 1]);
    });
});
