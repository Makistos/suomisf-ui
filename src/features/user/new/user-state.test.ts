import { describe, expect, it } from "vitest";

import { booksQuery, decadeBars, parseProfileState, printing, sortUsers, userRows, withProfileState } from "./user-state";

const parse = (q: string) => parseProfileState(new URLSearchParams(q));

describe("the profile's state", () => {
    it("opens on the collection, by author, 25 a page; the tab by name in the URL", () => {
        expect(parse("")).toEqual({ nakyma: "kokoelma", haku: "", jarjestys: "kirjoittaja", kunto: [], mielipide: null, sivu: 1, riveja: 25 });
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

describe("decadeBars", () => {
    it("adds the years up by decade, oldest first", () => {
        expect(decadeBars([{ year: 1974, count: 2 }, { year: 1979, count: 1 }, { year: 1982, count: 4 }])).toEqual([
            { label: "1970-luku", count: 3 }, { label: "1980-luku", count: 4 }]);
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
