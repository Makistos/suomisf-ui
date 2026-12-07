import { describe, expect, it } from "vitest";

import { ownerPath, ownerQueryKey, OWNER_WORDS, VIA_WORDS } from "./owner";

describe("owner helpers", () => {
    it("give every kind its API path and page query key", () => {
        expect(ownerPath({ kind: "work", id: 2949 })).toBe("works/2949");
        expect(ownerPath({ kind: "bookseries", id: 375 })).toBe("bookseries/375");
        expect(ownerPath({ kind: "story", id: "935" })).toBe("shorts/935");
        expect(ownerPath({ kind: "story", id: 935, name: "Rita" })).toBe("shorts/935");
        expect(ownerQueryKey({ kind: "story", id: "935" })).toEqual(["short", "935"]);
        expect(ownerQueryKey({ kind: "bookseries", id: "375" })).toEqual(["bookseries", "375"]);
    });

    it("have words for every kind", () => {
        expect(Object.keys(OWNER_WORDS).sort()).toEqual(["bookseries", "story", "work"]);
        expect(VIA_WORDS.story.note).toBe("Novellista:");
        expect(VIA_WORDS.story.editThere).toBe("Muokkaa novellin sivulla");
    });
});
