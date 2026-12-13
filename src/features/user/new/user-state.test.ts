import { describe, expect, it } from "vitest";

import { booksQuery, parseProfileState, printing, publisherBars, sortUsers, userRows, withProfileState } from "./user-state";

const parse = (q: string) => parseProfileState(new URLSearchParams(q));

describe("the profile's state", () => {
    it("opens on the collection, by author, 25 a page; the tab by name in the URL", () => {
        expect(parse("")).toEqual({ nakyma: "kokoelma", haku: "", jarjestys: "kirjoittaja", kunto: [], mielipide: null, sivu: 1, riveja: 25, tilasto: "kokoelma" });
        expect(parse("nakyma=luetut&mielipide=pidin&haku=asimov&jarjestys=uusin&sivu=2&riveja=50")).toMatchObject({
            nakyma: "luetut", mielipide: "pidin", haku: "asimov", jarjestys: "uusin", sivu: 2, riveja: 50 });
        expect(parse("nakyma=x&kunto=3,9,5&jarjestys=y")).toMatchObject({ nakyma: "kokoelma", kunto: [3, 5], jarjestys: "kirjoittaja" });
    });

    it("writes only what differs; changing the tab clears the list's filters and page", () => {
        expect(withProfileState(new URLSearchParams("sivu=3"), { kunto: [3] }).toString()).toBe("kunto=3");
        expect(withProfileState(new URLSearchParams("kunto=3&haku=a&sivu=2"), { nakyma: "muistilista" }).toString()).toBe("nakyma=muistilista");
        expect(withProfileState(new URLSearchParams(), { nakyma: "luetut", mielipide: "ei" }).toString()).toBe("nakyma=luetut&mielipide=ei");
    });

    it("asks the API for the tab's list", () => {
        expect(booksQuery(parse(""))).toBe("list=owned&sort=author&page=1&rows=25");
        expect(booksQuery(parse("nakyma=kokoelma&kunto=3,4&haku=dune&jarjestys=kunto"))).toBe("list=owned&sort=condition&page=1&rows=25&q=dune&condition=3%2C4");
        expect(booksQuery(parse("nakyma=luetut&mielipide=ok"))).toBe("list=read&sort=author&page=1&rows=25&opinion=0");
        expect(booksQuery(parse("nakyma=luetut&mielipide=ei"))).toBe("list=read&sort=author&page=1&rows=25&opinion=none");
    });
});

describe("printing", () => {
    it("writes the laitos and printing out", () => {
        expect(printing(1, 1)).toBe("1. painos");
        expect(printing(2, 9)).toBe("2. laitos, 9. painos");
        expect(printing(2, 1)).toBe("2. laitos");
        expect(printing(null, null)).toBe("");
    });
});

describe("publisherBars", () => {
    const pubs: { id: number; name: string; count: number; genres?: Record<string, number> }[] = [
        { id: 1, name: "WSOY", count: 40, genres: { SF: 25, F: 15 } },
        { id: 2, name: "Otava", count: 30, genres: { F: 30 } },
        { id: 3, name: "Karisto", count: 5 },
    ];
    it("lists all publishers biggest first without a genre", () => {
        expect(publisherBars(pubs, null).map(p => [p.name, p.count])).toEqual([["WSOY", 40], ["Otava", 30], ["Karisto", 5]]);
    });
    it("counts the genre's editions only and leaves out publishers without any", () => {
        expect(publisherBars(pubs, "F").map(p => [p.name, p.count])).toEqual([["Otava", 30], ["WSOY", 15]]);
    });
});

describe("the Tilastot list in the URL", () => {
    it("is kept as tilasto=luetut on the Tilastot tab and dropped elsewhere", () => {
        const stats = withProfileState(new URLSearchParams("nakyma=tilastot"), { tilasto: "luetut" });
        expect(stats.toString()).toBe("nakyma=tilastot&tilasto=luetut");
        expect(parseProfileState(stats).tilasto).toBe("luetut");
        expect(withProfileState(stats, { nakyma: "kokoelma" }).toString()).toBe("");
        expect(parseProfileState(new URLSearchParams("tilasto=muu")).tilasto).toBe("kokoelma");
    });
});

describe("the user list", () => {
    const users = [
        { id: 6, name: "?", is_admin: false, owned: 0, wishlist: 0, read: 0 },
        { id: 2, name: "mep", is_admin: true, owned: 984, wishlist: 48, read: 0 },
        { id: 11, name: "Kirjokerttu", is_admin: true, owned: 396, wishlist: 26, read: 3 },
        { id: 7, name: "lukija", is_admin: false, owned: 0, wishlist: 2, read: 5 },
    ];
    it("sorts by collection size, filters by name, admins and catalogued collections", () => {
        const rows = userRows(users);
        expect(sortUsers(rows, "", "kaikki").map(u => u.id)).toEqual([2, 11, 7, 6]);
        expect(sortUsers(rows, "kirjo", "kaikki").map(u => u.id)).toEqual([11]);
        expect(sortUsers(rows, "", "yllapitajat").map(u => u.id)).toEqual([2, 11]);
        expect(sortUsers(rows, "", "kokoelma").map(u => u.id)).toEqual([2, 11]);
    });
});
