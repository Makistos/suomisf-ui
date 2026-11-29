// @vitest-environment jsdom
import { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "../../test-utils/render";

type ApiCall = (url: string, ...rest: any[]) => Promise<any>;
const api = vi.hoisted(() => ({ getApiContent: vi.fn<ApiCall>() }));
vi.mock("@services/user-service", () => api);

import { HoverCard } from "./hover-card";

const work = (id: number, title: string) => ({ id, title, orig_title: "", contributions: [], genres: [], awards: [], editions: [] });

// React's onPointerEnter/Leave come from pointerover/pointerout with a relatedTarget outside the element.
const enter = (el: Element) => act(() => { el.dispatchEvent(new PointerEvent("pointerover", { bubbles: true, pointerType: "mouse", relatedTarget: document.body })); });
const leave = (el: Element) => act(() => { el.dispatchEvent(new PointerEvent("pointerout", { bubbles: true, pointerType: "mouse", relatedTarget: document.body })); });
const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
const flush = () => act(async () => { await vi.runOnlyPendingTimersAsync(); });
const card = () => document.querySelector(".wc");

const two = () => render(
    <>
        <HoverCard workId={1} fallback={{ title: "Ensimmäinen" }}><a href="/works/1" className="cover-a">A</a></HoverCard>
        <HoverCard workId={2} fallback={{ title: "Toinen" }}><a href="/works/2" className="cover-b">B</a></HoverCard>
    </>,
);

beforeEach(() => {
    vi.useFakeTimers();
    api.getApiContent.mockImplementation(async (url: string) => ({ data: work(Number(url.split("/")[1]), url.endsWith("1") ? "Ensimmäinen" : "Toinen") }));
});
afterEach(() => {
    cleanup();
    vi.useRealTimers();
    api.getApiContent.mockReset();
});

describe("HoverCard", () => {
    it("opens after 300 ms on the cover, not before", () => {
        const root = two();
        enter(root.querySelector(".cover-a")!);
        wait(299);
        expect(card()).toBeNull();
        wait(1);
        expect(card()?.getAttribute("aria-label")).toBe("Ensimmäinen");
    });

    it("stays while the pointer is on the card and closes 200 ms after it leaves both", () => {
        const root = two();
        const cover = root.querySelector(".cover-a")!;
        enter(cover);
        wait(300);
        leave(cover);
        enter(card()!);
        wait(500);
        expect(card()).not.toBeNull();
        leave(card()!);
        wait(199);
        expect(card()).not.toBeNull();
        wait(1);
        expect(card()).toBeNull();
    });

    it("closes on Esc", () => {
        const root = two();
        enter(root.querySelector(".cover-a")!);
        wait(300);
        act(() => { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })); });
        expect(card()).toBeNull();
    });

    const scrollTo = (y: number) => act(() => {
        Object.defineProperty(window, "scrollY", { value: y, configurable: true });
        window.dispatchEvent(new Event("scroll"));
    });

    it("closes on scroll", () => {
        scrollTo(0);
        const root = two();
        enter(root.querySelector(".cover-a")!);
        wait(300);
        scrollTo(100);
        expect(card()).toBeNull();
    });

    it("stays open for a scroll event that barely moved the page (e.g. one queued before it opened)", () => {
        scrollTo(0);
        const root = two();
        enter(root.querySelector(".cover-a")!);
        wait(300);
        scrollTo(5);
        expect(card()).not.toBeNull();
    });

    it("opening a second card closes the first", () => {
        const root = two();
        enter(root.querySelector(".cover-a")!);
        wait(300);
        leave(root.querySelector(".cover-a")!);
        enter(root.querySelector(".cover-b")!);
        wait(300);
        expect(document.querySelectorAll(".wc")).toHaveLength(1);
        expect(card()?.getAttribute("aria-label")).toBe("Toinen");
    });

    it("shows the newest work after a quick move", async () => {
        let answerA: (v: unknown) => void = () => undefined;
        api.getApiContent.mockImplementation((url: string) => url.endsWith("/1")
            ? new Promise(r => { answerA = r; })
            : Promise.resolve({ data: work(2, "Toinen") }));
        const root = two();
        enter(root.querySelector(".cover-a")!);
        wait(300);
        leave(root.querySelector(".cover-a")!);
        enter(root.querySelector(".cover-b")!);
        wait(300);
        await act(async () => { answerA({ data: work(1, "Ensimmäinen") }); });
        await flush();
        expect(document.querySelectorAll(".wc")).toHaveLength(1);
        expect(card()?.querySelector(".wc-t")?.textContent).toBe("Toinen");
    });

    const touch = (type: string, el: Element, x: number) => {
        const e = new TouchEvent(type, { bubbles: true, cancelable: true });
        Object.defineProperty(e, "changedTouches", { value: [{ clientX: x, clientY: 0 }] });
        act(() => { el.dispatchEvent(e); });
        return e;
    };

    it("a swipe that ends on a cover opens nothing and doesn't cancel the browser's action", () => {
        const root = two();
        const cover = root.querySelector(".cover-a")!;
        touch("touchstart", cover, 0);
        touch("touchmove", cover, 40);
        const end = touch("touchend", cover, 40);
        expect(card()).toBeNull();
        expect(end.defaultPrevented).toBe(false);
    });

    it("scrolling an element (the phone shelf) closes the card", () => {
        const root = two();
        enter(root.querySelector(".cover-a")!);
        wait(300);
        act(() => { root.dispatchEvent(new Event("scroll")); });
        expect(card()).toBeNull();
    });

    it("opens on the first touch tap instead of following the link", () => {
        const root = two();
        const cover = root.querySelector(".cover-a")!;
        // the tap's end opens the card and cancels the click that would follow it (Firefox sends no click to cancel)
        act(() => { cover.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerType: "touch" })); });
        touch("touchstart", cover, 10);
        const end = touch("touchend", cover, 12);
        expect(end.defaultPrevented).toBe(true);
        expect(card()).not.toBeNull();
        expect(card()?.querySelector('button[aria-label="Sulje"]')).not.toBeNull();
    });
});
