import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";

import { listPdf, pdfTable } from "./list-pdf";

const font = readFileSync(new URL("./fonts/NotoSans-pdf.ttf", import.meta.url)).toString("binary");
const book = {
    author_str: "Čapek, Karel", title: "Salamanterisota", publisher_name: "Tammi", pubyear: 1955, version: null,
    editionnum: 2, condition_name: "Hyvä", best_price: 12.5, description: null,
};
const work = (opinion: number | null) => ({ author_str: "Lem, Stanisław", title: "Solaris", pubyear: 1961, opinion, description: "Lainattu" });

describe("the profile's PDF download", () => {
    it("has the CSV's columns in the page's words, empty cells for missing values and prices in euros", () => {
        expect(pdfTable("owned", [book])).toEqual({
            head: ["Tekijä", "Nimi", "Kustantaja", "Vuosi", "Laitos", "Painos", "Kunto", "Hinta", "Huomautus"],
            body: [["Čapek, Karel", "Salamanterisota", "Tammi", "1955", "", "2", "Hyvä", "12,50 €", ""]],
        });
    });

    it("leaves the condition out of the wishlist, like the page", () => {
        expect(pdfTable("wishlist", [book])).toEqual({
            head: ["Tekijä", "Nimi", "Kustantaja", "Vuosi", "Laitos", "Painos", "Hinta", "Huomautus"],
            body: [["Čapek, Karel", "Salamanterisota", "Tammi", "1955", "", "2", "12,50 €", ""]],
        });
    });

    it("writes the read works' opinions in words", () => {
        expect(pdfTable("read", [work(1), work(0), work(-1), work(null)])).toEqual({
            head: ["Tekijä", "Nimi", "Vuosi", "Mielipide", "Huomautus"],
            body: ["Pidin", "Ihan ok", "En pitänyt", ""].map(o => ["Lem, Stanisław", "Solaris", "1961", o, "Lainattu"]),
        });
    });

    it("is a compressed PDF in an embedded font, so letters like Č and ł print instead of garbling the cell", () => {
        const pdf = Buffer.from(listPdf("owned", [book], font));
        const raw = pdf.toString("latin1");
        expect(raw.startsWith("%PDF-")).toBe(true);
        expect(raw).toContain("/FontFile2");
        const streams = [...raw.matchAll(/stream\r?\n([\s\S]*?)\r?\nendstream/g)]
            .map(m => inflateSync(Buffer.from(m[1], "latin1")).toString("latin1"));
        // the text maps back to Unicode: Č (U+010C) is drawn from the embedded font
        expect(streams.join("\n")).toMatch(/<[0-9a-f]+> ?<010c>/i);
    });
});
