import { describe, expect, it } from "vitest";

import { apiQuery, hasFilters, otherRole, parseShortState, withShortState } from "./short-index-state";

const parse = (q: string) => parseShortState(new URLSearchParams(q));

describe("parseShortState", () => {
    it("reads readable values; defaults to every story by title, 50 a page", () => {
        expect(parse("")).toEqual({ henkilo: "", rooli: null, nimi: "", alkunimi: "", vuodet: null, lehti: null, tyyppi: [], palkitut: false,
            jarjestys: "nimi", ryhmittely: false, sivu: 1, riveja: 50 });
        expect(parse("henkilo=sinisalo&rooli=kirjoittaja&tyyppi=novelli,artikkeli&vuodet=1990-1999&lehti=47&palkitut=1&jarjestys=kirjoittaja&ryhmittely=1&sivu=2&riveja=25"))
            .toEqual({ henkilo: "sinisalo", rooli: "kirjoittaja", nimi: "", alkunimi: "", vuodet: { from: 1990, to: 1999 }, lehti: 47,
                tyyppi: ["novelli", "artikkeli"], palkitut: true, jarjestys: "kirjoittaja", ryhmittely: true, sivu: 2, riveja: 25 });
    });

    it("drops what it can't use", () => {
        expect(parse("rooli=x&tyyppi=novelli,x&riveja=7&sivu=0&lehti=x&jarjestys=y")).toMatchObject({
            rooli: null, tyyppi: ["novelli"], riveja: 50, sivu: 1, lehti: null, jarjestys: "nimi" });
    });
});

describe("withShortState", () => {
    it("writes only what differs; a filter change goes back to page 1; round-trips", () => {
        expect(withShortState(new URLSearchParams("sivu=3"), { tyyppi: ["runo"] }).toString()).toBe("tyyppi=runo");
        for (const q of ["", "henkilo=sinisalo&rooli=esiintyy", "vuodet=-1950&palkitut=1", "jarjestys=uusin&sivu=2&riveja=25"]) {
            expect(withShortState(new URLSearchParams(), parse(q)).toString()).toBe(q);
        }
        expect(hasFilters(parse("jarjestys=uusin"))).toBe(false);
        expect(hasFilters(parse("palkitut=1"))).toBe(true);
    });
});

describe("apiQuery", () => {
    it("maps the URL state to the API's parameters", () => {
        expect(Object.fromEntries(new URLSearchParams(apiQuery(parse("henkilo=sinisalo&rooli=kirjoittaja&tyyppi=novelli,artikkeli&vuodet=1990-&lehti=47&palkitut=1")))))
            .toEqual({ person: "sinisalo", role: "1", type: "1,7", year_min: "1990", magazine: "47", awarded: "1", sort: "title", page: "1", rows: "50" });
    });
});

describe("otherRole", () => {
    it("says why a story is in the results when the searched person didn't write it", () => {
        expect(otherRole([1], "Sinisalo")).toBeNull();
        expect(otherRole([1, 2], "Sinisalo")).toBeNull();
        expect(otherRole([2], "Sinisalo")).toBe("Sinisalo: suomentaja");
        expect(otherRole([6], "Sinisalo")).toBe("Sinisalo: esiintyy");
        expect(otherRole([3], "Sinisalo")).toBe("Sinisalo: muu rooli");
        expect(otherRole([], "Sinisalo")).toBeNull();
    });
});
