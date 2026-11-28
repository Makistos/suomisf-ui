import { describe, expect, it } from "vitest";

import { apiQuery, countColumns, lifeYears, parsePeopleState, roleNames, withPeopleState } from "./people-list-state";

const parse = (q: string) => parsePeopleState(new URLSearchParams(q));

describe("parsePeopleState", () => {
    it("reads readable values; defaults to every person by name, 50 a page", () => {
        expect(parse("")).toEqual({ haku: "", kirjain: null, rooli: null, kansallisuus: null, syntynyt: null, jarjestys: "nimi", laskeva: false, sivu: 1, riveja: 50 });
        expect(parse("haku=king&kirjain=%C3%A4&rooli=kaantajat&kansallisuus=3&syntynyt=1940-1950&jarjestys=-syntynyt&sivu=2&riveja=100")).toEqual({
            haku: "king", kirjain: "Ä", rooli: "kaantajat", kansallisuus: 3, syntynyt: { from: 1940, to: 1950 },
            jarjestys: "syntynyt", laskeva: true, sivu: 2, riveja: 100,
        });
    });

    it("drops what it can't use", () => {
        expect(parse("rooli=x&kirjain=AB&jarjestys=y&sivu=0&riveja=7&syntynyt=abc&kansallisuus=x")).toMatchObject({
            rooli: null, kirjain: null, jarjestys: "nimi", sivu: 1, riveja: 50, syntynyt: null, kansallisuus: null,
        });
    });
});

describe("withPeopleState", () => {
    it("writes only what differs from the defaults; a filter change goes back to page 1", () => {
        const p = withPeopleState(new URLSearchParams("sivu=3"), { rooli: "kaantajat" });
        expect(p.toString()).toBe("rooli=kaantajat");
        expect(withPeopleState(new URLSearchParams("rooli=kaantajat"), { jarjestys: "kaannoksia", laskeva: true }).toString())
            .toBe("rooli=kaantajat&jarjestys=-kaannoksia");
        expect(withPeopleState(new URLSearchParams("jarjestys=-kaannoksia"), { sivu: 2 }).toString()).toBe("jarjestys=-kaannoksia&sivu=2");
        expect(withPeopleState(new URLSearchParams(), { syntynyt: { from: null, to: 1950 } }).toString()).toBe("syntynyt=-1950");
    });

    it("round-trips", () => {
        for (const q of ["", "haku=king", "rooli=kansitaiteilijat&jarjestys=-kansia", "kirjain=A&sivu=2&riveja=200", "syntynyt=1940-"]) {
            expect(withPeopleState(new URLSearchParams(), parse(q)).toString()).toBe(q);
        }
    });
});

describe("apiQuery", () => {
    it("maps the URL state to the API's parameters", () => {
        expect(Object.fromEntries(new URLSearchParams(apiQuery(parse("haku=king&rooli=kaantajat&syntynyt=1940-&jarjestys=-kaannoksia&sivu=2"), false))))
            .toEqual({ q: "king", role: "2", born_min: "1940", sort: "translations", dir: "desc", page: "2", rows: "50" });
        expect(new URLSearchParams(apiQuery(parse(""), true)).get("unnamed")).toBe("1");
    });
});

describe("countColumns", () => {
    it("follows the role filter (owner, 2026-11-22)", () => {
        expect(countColumns(null).map(c => c.label)).toEqual(["Teoksia", "Novelleja"]);
        expect(countColumns("kirjoittajat").map(c => c.label)).toEqual(["Teoksia", "Novelleja"]);
        expect(countColumns("kaantajat").map(c => c.label)).toEqual(["Käännöksiä"]);
        expect(countColumns("kansitaiteilijat").map(c => [c.label, c.sort, c.key])).toEqual([["Kansia", "kansia", "covers"]]);
    });
});

describe("lifeYears and roleNames", () => {
    it("writes life years together", () => {
        expect(lifeYears(1922, 1995)).toBe("1922–1995");
        expect(lifeYears(1990, null)).toBe("1990–");
        expect(lifeYears(null, 1950)).toBe("?–1950");
        expect(lifeYears(null, null)).toBe("");
    });

    it("names the roles in the role order, lower case after the first", () => {
        expect(roleNames([4, 1, 2])).toBe("Kirjoittaja, kääntäjä, kansitaiteilija");
        expect(roleNames([])).toBe("");
    });
});
