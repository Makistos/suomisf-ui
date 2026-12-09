import { describe, expect, it } from "vitest";

import { apiQuery, countText, hasFilters, otherRole, parseShortState, withShortState } from "./short-index-state";

const parse = (q: string) => parseShortState(new URLSearchParams(q));

describe("parseShortState", () => {
    it("reads readable values; defaults to every story by title, 50 a page", () => {
        expect(parse("")).toEqual({ henkilo: "", rooli: null, nimi: "", alkunimi: "", vuodet: null, lehti: null, kansallisuus: null, tyyppi: [], palkitut: false,
            jarjestys: "nimi", ryhmittely: false, sivu: 1, riveja: 50 });
        expect(parse("henkilo=sinisalo&rooli=kirjoittaja&tyyppi=novelli,artikkeli&vuodet=1990-1999&lehti=47&kansallisuus=3&palkitut=1&jarjestys=kirjoittaja&ryhmittely=1&sivu=2&riveja=25"))
            .toEqual({ henkilo: "sinisalo", rooli: "kirjoittaja", nimi: "", alkunimi: "", vuodet: { from: 1990, to: 1999 }, lehti: 47, kansallisuus: 3,
                tyyppi: ["novelli", "artikkeli"], palkitut: true, jarjestys: "kirjoittaja", ryhmittely: true, sivu: 2, riveja: 25 });
    });

    it("drops what it can't use", () => {
        expect(parse("rooli=x&tyyppi=novelli,x&riveja=7&sivu=0&lehti=x&kansallisuus=x&jarjestys=y")).toMatchObject({
            rooli: null, tyyppi: ["novelli"], riveja: 50, sivu: 1, lehti: null, kansallisuus: null, jarjestys: "nimi" });
    });
});

describe("withShortState", () => {
    it("writes only what differs; a filter change goes back to page 1; round-trips", () => {
        expect(withShortState(new URLSearchParams("sivu=3"), { tyyppi: ["runo"] }).toString()).toBe("tyyppi=runo");
        for (const q of ["", "henkilo=sinisalo&rooli=esiintyy", "vuodet=-1950&palkitut=1", "kansallisuus=3", "jarjestys=uusin&sivu=2&riveja=25"]) {
            expect(withShortState(new URLSearchParams(), parse(q)).toString()).toBe(q);
        }
        expect(hasFilters(parse("jarjestys=uusin"))).toBe(false);
        expect(hasFilters(parse("palkitut=1"))).toBe(true);
        expect(hasFilters(parse("kansallisuus=3"))).toBe(true);
    });
});

describe("apiQuery", () => {
    it("maps the URL state to the API's parameters", () => {
        expect(Object.fromEntries(new URLSearchParams(apiQuery(parse("henkilo=sinisalo&rooli=kirjoittaja&tyyppi=novelli,artikkeli&vuodet=1990-&lehti=47&kansallisuus=3&palkitut=1")))))
            .toEqual({ person: "sinisalo", role: "1", type: "1,7", year_min: "1990", magazine: "47", nationality: "3", awarded: "1", sort: "title", page: "1", rows: "50" });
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

describe("countText", () => {
    it("names stories and articles when every type is shown, the type when one is picked, texts when several are", () => {
        expect(countText(12345, [])).toBe("12 345 novellia ja artikkelia");
        expect(countText(1, [])).toBe("1 novelli tai artikkeli");
        expect(countText(57, ["runo"])).toBe("57 runoa");
        expect(countText(1, ["raapale"])).toBe("1 raapale");
        expect(countText(3, ["raapale"])).toBe("3 raapaletta");
        expect(countText(2, ["pitka-novelli"])).toBe("2 pitkää novellia");
        expect(countText(4, ["esipuhe"])).toBe("4 esipuhetta");
        expect(countText(9, ["runo", "raapale"])).toBe("9 tekstiä");
        expect(countText(1, ["runo", "raapale"])).toBe("1 teksti");
    });
});
