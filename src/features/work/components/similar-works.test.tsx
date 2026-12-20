import { describe, expect, it } from "vitest";

import { formatValue, partsText, reasonText, scoreText, shownReasons, SimilarWork, tagTypesText } from "./similar-works";

const WORKS: SimilarWork[] = [
    {
        id: 2390, title: "Ennustusten aika", author_str: "Eddings, David", pubyear: 1982,
        image: { image_src: "/images/a.jpg", thumb_src: "/images/thumbs/a.webp" },
        reasons: [
            { type: 2, type_name: "Alagenre", tags: [{ id: 1, name: "korkea fantasia" }] },
            { type: "description", type_name: "Kuvaus", tags: [] },
            { type: 1, type_name: "Aihe", tags: [{ id: 3, name: "magia" }] },
        ],
        score: 0.6337,
        signals: { S: 0.65, T: 0.9118, T_raw: 0.5124, D: 0.39, G: 0.5, Y: 0.74, coverage: 0.94,
            types: { "1": 0.46, "2": 1, "3": 0 }, same_series: false, multiplier: 1,
            parts: { T: 0.42, D: 0.16, G: 0.06, Y: 0.01 }, type_parts: { "1": 0.12, "2": 0.3, "3": 0 } },
    },
    {
        id: 1514, title: "Taru sormusten herrasta", author_str: "Tolkien, J. R. R.", pubyear: null,
        image: null,
        reasons: [
            { type: 2, type_name: "Alagenre", tags: [{ id: 7, name: "x" }] },
            { type: "description", type_name: "Kuvaus", tags: [] },
            { type: 1, type_name: "Aihe", tags: [
                { id: 4, name: "a" }, { id: 5, name: "b" }, { id: 6, name: "c" },
                { id: 8, name: "d" }, { id: 9, name: "e" }] },
        ],
    },
];

describe("reasonText", () => {
    it("names the tag type and its tags (four themes, two of others), or the description", () => {
        expect(reasonText(WORKS[0].reasons[0])).toBe("Yhteinen alagenre: korkea fantasia");
        expect(reasonText(WORKS[0].reasons[1])).toBe("Samankaltainen kuvaus");
        expect(reasonText(WORKS[1].reasons[2])).toBe("Yhteinen aihe: a, b, c, d");
    });
});

describe("shownReasons", () => {
    it("adds shared themes when there are two or more, even below the first two", () => {
        expect(shownReasons(WORKS[1].reasons).map(r => r.type)).toEqual([2, "description", 1]);
        // A single shared theme stays out.
        expect(shownReasons(WORKS[0].reasons).map(r => r.type)).toEqual([2, "description"]);
    });
});

describe("values", () => {
    it("formats numbers with decimal commas", () => {
        expect(formatValue(0.5)).toBe("0,50");
        expect(formatValue(null)).toBe("–");
    });

    it("shows each signal's weighted share with its own value, adding up to S", () => {
        expect(partsText(WORKS[0].signals)).toBe(
            "Asiasanat 0,42 (0,91) · Kuvaus 0,16 (0,39) · Genre 0,06 (0,50) · Vuosi 0,01 (0,74) = 0,65");
        // Lists computed before shares were stored: the values only.
        expect(partsText({ T: 0.5, D: 0.2 })).toBe("Asiasanat 0,50 · Kuvaus 0,20");
    });

    it("splits the tags' share by type, naming the types with nothing shared last", () => {
        expect(tagTypesText(WORKS[0].signals)).toBe("Aihe 0,12 (0,46) · Alagenre 0,30 (1,00) · ei yhteisiä: Tyyli");
        expect(tagTypesText({ types: { "1": 0.4, "5": 0, "6": 0 } })).toBe("Aihe 0,40 · ei yhteisiä: Aika, Paikka");
        expect(tagTypesText({ types: { "1": 0.4 } })).toBe("Aihe 0,40");
    });

    it("shows how the score comes from S", () => {
        expect(scoreText(WORKS[0])).toBe("Pisteet 0,63 = 0,65 × kattavuus 0,97");
        expect(scoreText({ ...WORKS[0], score: 0.12,
            signals: { S: 0.5, coverage: 0.94, multiplier: 0.25, same_series: true } }))
            .toBe("Pisteet 0,12 = 0,50 × kattavuus 0,97 × 0,25 sama sarja");
        expect(scoreText({ ...WORKS[0], score: 0.3,
            signals: { S: 0.62, coverage: 0.94, multiplier: 0.5, same_series: false } }))
            .toBe("Pisteet 0,30 = 0,62 × kattavuus 0,97 × 0,50 ikäryhmä");
    });
});
