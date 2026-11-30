import { describe, expect, it } from "vitest";
import { fitWithin, MAX_SIDE } from "./prepare-feedback-image";

describe("fitWithin", () => {
    it("scales the longer side down to the limit", () => {
        expect(fitWithin(3000, 1500, 2000)).toEqual({ width: 2000, height: 1000 });
        expect(fitWithin(1500, 3000, 2000)).toEqual({ width: 1000, height: 2000 });
    });
    it("never enlarges", () => {
        expect(fitWithin(800, 600, 2000)).toEqual({ width: 800, height: 600 });
    });
    it("uses 2000 px by default", () => {
        expect(MAX_SIDE).toBe(2000);
        expect(fitWithin(4000, 3000)).toEqual({ width: 2000, height: 1500 });
    });
});
