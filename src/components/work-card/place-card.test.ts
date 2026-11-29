import { describe, expect, it } from "vitest";
import { placeBelow, placeCard } from "./place-card";

const rect = (left: number, top: number, width = 120, height = 180) =>
    ({ left, top, right: left + width, bottom: top + height, width, height, x: left, y: top, toJSON: () => ({}) }) as DOMRect;
const card = { width: 360, height: 300 };
const viewport = { width: 1280, height: 900 };

describe("placeCard", () => {
    it("opens to the right of the cover when it fits", () => {
        expect(placeCard(rect(100, 200), card, viewport)).toEqual({ left: 232, top: 180, side: "right" });
    });
    it("opens to the left near the right edge", () => {
        const placed = placeCard(rect(1000, 200), card, viewport);
        expect(placed.side).toBe("left");
        expect(placed.left).toBe(1000 - 12 - 360);
    });
    it("shifts up to stay in view near the bottom, and down near the top", () => {
        expect(placeCard(rect(100, 800), card, viewport).top).toBe(900 - 300 - 8);
        expect(placeCard(rect(100, 10), card, viewport).top).toBe(8);
    });
});

describe("placeBelow (touch screens)", () => {
    const phone = { width: 400, height: 800 };
    it("puts the card under the cover, across the window", () => {
        expect(placeBelow(rect(20, 100), 300, phone)).toEqual({ left: 8, top: 288, width: 384 });
    });
    it("moves it up near the bottom but never above the window's top", () => {
        expect(placeBelow(rect(20, 600), 300, phone).top).toBe(800 - 300 - 8);
        expect(placeBelow(rect(20, 300), 900, { width: 800, height: 400 }).top).toBe(8);
    });
});
