import { describe, expect, it } from "vitest";

import { actionLabel, dayBars, feedQuery, objectLink, parseChangesState, parseLatestTab, withChangesState } from "./latest-state";

describe("the latest additions tab", () => {
    it("is read by name from the URL, works by default", () => {
        expect(parseLatestTab(new URLSearchParams(""))).toBe("teokset");
        expect(parseLatestTab(new URLSearchParams("tyyppi=painokset"))).toBe("painokset");
        expect(parseLatestTab(new URLSearchParams("tyyppi=x"))).toBe("teokset");
    });
});

describe("the changes page's state", () => {
    const parse = (q: string) => parseChangesState(new URLSearchParams(q));
    it("reads and writes its filters; defaults left out", () => {
        expect(parse("")).toEqual({ haku: "", tyyppi: [], toiminto: null, kayttaja: null, alkaen: null });
        expect(parse("haku=dune&tyyppi=teokset,muut&toiminto=poistettu&kayttaja=2&alkaen=2026-11-10")).toEqual({
            haku: "dune", tyyppi: ["teokset", "muut"], toiminto: "poistettu", kayttaja: 2, alkaen: "2026-11-10" });
        expect(parse("tyyppi=x&toiminto=y&alkaen=eilen")).toMatchObject({ tyyppi: [], toiminto: null, alkaen: null });
        expect(withChangesState(new URLSearchParams("alkaen=2026-11-10"), { tyyppi: ["asiasanat"] }).toString()).toBe("tyyppi=asiasanat");
    });

    it("asks the feed for the filters, from the chosen day", () => {
        expect(Object.fromEntries(new URLSearchParams(feedQuery(parse("haku=dune&tyyppi=teokset,muut&toiminto=lisatty&kayttaja=2&alkaen=2026-11-10"), null))))
            .toEqual({ q: "dune", type: "Teos,muut", action: "lisatty", userid: "2", before: "2026-11-11" });
        expect(new URLSearchParams(feedQuery(parse(""), "2026-11-05")).get("before")).toBe("2026-11-05");
    });
});

describe("dayBars", () => {
    it("gives every day of the period a bar, newest first, empty days as zero", () => {
        const bars = dayBars([{ date: "2026-11-26", count: 8 }, { date: "2026-11-24", count: 3 }], new Date("2026-11-26T12:00:00"), 3);
        expect(bars).toEqual([{ date: "2026-11-26", count: 8 }, { date: "2026-11-25", count: 0 }, { date: "2026-11-24", count: 3 }]);
    });
});

describe("objectLink and actionLabel", () => {
    it("links each kind of object to its page; nothing for a deleted one", () => {
        expect(objectLink("Teos", 5, "Päivitys")).toBe("/works/5");
        expect(objectLink("Painos", 7, "Uusi")).toBe("/editions/7");
        expect(objectLink("Irtonumero", 9, "Päivitys")).toBe("/issues/9");
        expect(objectLink("Teos", 5, "Poisto")).toBeNull();
        expect(objectLink("Artikkeli", 5, "Päivitys")).toBeNull();
    });

    it("names the action in words", () => {
        expect(actionLabel("Uusi")).toBe("Lisätty");
        expect(actionLabel("Päivitys")).toBe("Muutettu");
        expect(actionLabel("Poisto")).toBe("Poistettu");
        expect(actionLabel("Kansikuva")).toBe("Kansikuva");
    });
});
