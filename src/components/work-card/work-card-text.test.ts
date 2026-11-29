import { describe, expect, it } from "vitest";
import type { Work } from "@features/work";
import type { Edition } from "@features/edition";
import type { Awarded } from "@features/award";
import type { User } from "@features/user";
import { addedText, authorsLine, awardsText, printingsText, showOriginal, userMark } from "./work-card-text";

const person = (id: number, name: string, alt_name = "") => ({ id, name, alt_name, fullname: "" });
const contribution = (id: number, name: string, role: number) => ({ person: person(id, name), role: { id: role, name: "" } });
const work = (fields: Partial<Work>) => ({ id: 1, title: "Teos", orig_title: "", contributions: [], ...fields }) as unknown as Work;
const edition = (fields: Partial<Edition> & { publisherName?: string }) => {
    const { publisherName, ...rest } = fields;
    return { id: 1, version: 1, editionnum: 1, pubyear: 2000, owners: [], wishlisted: [],
        publisher: publisherName ? { id: 1, name: publisherName } : null, ...rest } as unknown as Edition;
};
const award = (name: string, year: number) => ({ year, award: { name } }) as unknown as Awarded;
const user = { id: 7 } as unknown as User;

describe("awardsText", () => {
    it("is null without awards", () => {
        expect(awardsText(undefined)).toBeNull();
        expect(awardsText([])).toBeNull();
    });
    it("lists up to three, then counts the rest", () => {
        expect(awardsText([award("Hugo", 1970), award("Nebula", 1970)])).toBe("Hugo 1970, Nebula 1970");
        expect(awardsText([award("Nebula", 1993), award("Hugo", 1993), award("Locus", 1993), award("Kurd Lasswitz Preis", 1994),
            award("Premio Ignotus", 1995)])).toBe("Nebula 1993, Hugo 1993, Locus 1993 ja 2 muuta");
    });
});

describe("printingsText", () => {
    it("is null without printings", () => expect(printingsText([])).toBeNull());
    it("names the one printing", () =>
        expect(printingsText([edition({ publisherName: "Varjo kustannus", pubyear: 2019 })])).toBe("1 painos, Varjo kustannus 2019"));
    it("gives one publisher's year span", () =>
        expect(printingsText([1976, 1986, 1992].map(pubyear => edition({ publisherName: "WSOY", pubyear }))))
            .toBe("3 painosta, WSOY 1976–1992"));
    it("gives only years for several publishers", () =>
        expect(printingsText([edition({ publisherName: "Otava", pubyear: 1977 }), edition({ publisherName: "Like", pubyear: 2025 })]))
            .toBe("2 painosta, 1977–2025"));
    it("gives one year when all are from the same year", () =>
        expect(printingsText([edition({ publisherName: "Otava", pubyear: 2000 }), edition({ publisherName: "Otava", pubyear: 2000 })]))
            .toBe("2 painosta, Otava 2000"));
    it("uses only the year of a printing without publisher", () =>
        expect(printingsText([edition({ pubyear: 1952 })])).toBe("1 painos, 1952"));
});

describe("addedText", () => {
    it("names the added printing", () => {
        expect(addedText(edition({ publisherName: "Otava", pubyear: 2000, editionnum: 2 }))).toBe("Julkaistu: Otava 2000, 2. painos");
        expect(addedText(edition({ publisherName: "Otava", pubyear: 2010, version: 2, editionnum: 4 }))).toBe("Julkaistu: Otava 2010, 2. laitos, 4. painos");
        expect(addedText(edition({ publisherName: "WSOY", pubyear: 1976 }))).toBe("Julkaistu: WSOY 1976");
    });
});

describe("showOriginal", () => {
    it("shows an original title that differs", () =>
        expect(showOriginal(work({ title: "Pimeyden vasen käsi", orig_title: "The Left Hand of Darkness" }))).toBe(true));
    it("hides an equal or empty original title", () => {
        expect(showOriginal(work({ title: "Satujen maan taistelu", orig_title: "Satujen maan taistelu" }))).toBe(false);
        expect(showOriginal(work({ title: "Teos", orig_title: "" }))).toBe(false);
    });
});

describe("authorsLine", () => {
    it("lists the writers once each", () => {
        const w = work({ contributions: [contribution(1, "Le Guin, Ursula K.", 1), contribution(1, "Le Guin, Ursula K.", 1),
            contribution(2, "Nyytäjä, Kalevi", 2)] as never });
        expect(authorsLine(w)).toEqual({ prefix: "", people: [person(1, "Le Guin, Ursula K.")] });
    });
    it("falls back to editors with Toim.", () => {
        const w = work({ contributions: [contribution(3, "Halme, Jukka", 3)] as never });
        expect(authorsLine(w)).toEqual({ prefix: "Toim. ", people: [person(3, "Halme, Jukka")] });
    });
});

describe("userMark", () => {
    it("is null for a visitor and for someone else's printing", () => {
        expect(userMark([edition({ owners: [user] })], null)).toBeNull();
        expect(userMark([edition({ owners: [{ id: 8 } as User] })], user)).toBeNull();
    });
    it("prefers owned over wishlisted", () => {
        expect(userMark([edition({ wishlisted: [user] })], user)).toBe("wishlisted");
        expect(userMark([edition({ wishlisted: [user] }), edition({ owners: [user] })], user)).toBe("owned");
    });
});
