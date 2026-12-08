import { describe, expect, it } from "vitest";
import { showsOriginal } from "./original-title";

describe("showsOriginal", () => {
    it("shows a different original title", () => expect(showsOriginal("Foundation", "Säätiö", 1)).toBe(true));
    it("shows a translation's original title that equals the Finnish one", () =>
        expect(showsOriginal("Solaris", "Solaris", 13)).toBe(true));
    it("hides a Finnish original's own name", () => expect(showsOriginal("Kuutar", "Kuutar", 7)).toBe(false));
    it("hides a matching title when the language is unknown", () =>
        expect(showsOriginal("Kuutar", "Kuutar", null)).toBe(false));
    it("shows nothing without an original title", () => expect(showsOriginal(null, "Säätiö", 1)).toBe(false));
});
