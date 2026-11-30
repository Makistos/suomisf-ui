import { describe, expect, it } from "vitest";
import { feedbackPage, PAGE_KIND_LABEL } from "./feedback-page";

describe("feedbackPage", () => {
    it("knows every data page by its address", () => {
        const cases: [string, string][] = [
            ["/works/3984", "work"], ["/editions/12", "edition"], ["/people/2435", "person"], ["/shorts/5", "short"],
            ["/magazines/47", "magazine"], ["/issues/92", "issue"], ["/publishers/387", "publisher"],
            ["/bookseries/410", "bookseries"], ["/pubseries/180", "pubseries"], ["/awards/3", "award"], ["/tags/303", "tag"],
        ];
        for (const [path, kind] of cases) expect(feedbackPage(path, "", "Otsikko")?.kind).toBe(kind);
    });

    it("takes the title from the tab and keeps the query in the address", () => {
        expect(feedbackPage("/works/3984", "?x=1", "SF-Bibliografia - Pimeyden vasen käsi"))
            .toEqual({ kind: "work", id: 3984, title: "Pimeyden vasen käsi", url: "/works/3984?x=1" });
        expect(feedbackPage("/people/2435", "", "Ursula K. Le Guin")?.title).toBe("Ursula K. Le Guin");
    });

    it("is null elsewhere", () => {
        for (const path of ["/", "/bookindex", "/works/abc", "/works/1/extra", "/omat-viestit"]) {
            expect(feedbackPage(path, "", "x")).toBeNull();
        }
    });

    it("has a Finnish label for each kind", () => {
        expect(PAGE_KIND_LABEL.work).toBe("teos");
        expect(PAGE_KIND_LABEL.pubseries).toBe("kustantajan sarja");
    });
});
