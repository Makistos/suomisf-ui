import { describe, expect, it } from "vitest";
import { hasSearchCondition } from "./work-search";

describe("hasSearchCondition", () => {
    it("is false for an untouched or cleared form (the server would refuse it)", () => {
        expect(hasSearchCondition({})).toBe(false);
        expect(hasSearchCondition({ author: "", title: undefined, genre: [], type: null })).toBe(false);
    });
    it("is true when one field has a value", () => {
        expect(hasSearchCondition({ author: "", title: "Dyyni" })).toBe(true);
        expect(hasSearchCondition({ genre: [5] })).toBe(true);
    });
});
