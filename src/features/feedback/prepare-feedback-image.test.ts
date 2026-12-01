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

import { shrinkToLimit, UPLOAD_LIMIT, type Attempt } from "./prepare-feedback-image";

describe("shrinkToLimit (production's web front takes 1 MB per request)", () => {
    const blob = (size: number) => new Blob([new Uint8Array(size)]);
    const sizes = (table: (a: Attempt) => number) => async (a: Attempt) => blob(table(a));

    it("keeps a small PNG as PNG", async () => {
        const { attempt } = await shrinkToLimit(sizes(() => 200_000), true);
        expect(attempt).toEqual({ type: "image/png", quality: 1, scale: 1 });
    });

    it("turns a big screenshot into JPEG, then lowers quality and size until it fits", async () => {
        const table = (a: Attempt) => a.type === "image/png" ? 2_500_000 : a.scale === 1 ? (a.quality > 0.8 ? 1_200_000 : 950_000) : 600_000;
        const { attempt, blob: out } = await shrinkToLimit(sizes(table), true);
        expect(attempt).toEqual({ type: "image/jpeg", quality: 0.7, scale: 0.75 });
        expect(out.size).toBeLessThanOrEqual(UPLOAD_LIMIT);
    });

    it("gives the smallest try when nothing fits (the server then says why)", async () => {
        const { attempt } = await shrinkToLimit(sizes(() => 5_000_000), false);
        expect(attempt.scale).toBeLessThan(0.5);
    });

    it("stays under 900 kB", () => {
        expect(UPLOAD_LIMIT).toBe(900 * 1024);
    });
});
