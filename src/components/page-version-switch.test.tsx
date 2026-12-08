// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { actAsync, cleanup, render } from "../test-utils/render";

const auth = vi.hoisted(() => ({ getCurrenUser: vi.fn<() => unknown>() }));
vi.mock("@services/auth-service", () => auth);

import { PageVersionSwitch } from "./page-version-switch";

const KEY = "suomisf.testPageVersion";
const page = () => render(<PageVersionSwitch storageKey={KEY} current={<p>vanha sivu</p>} next={<p>uusi sivu</p>} />);
const text = () => document.body.textContent ?? "";
const shiftU = () => actAsync(() => window.dispatchEvent(new KeyboardEvent("keydown", { shiftKey: true, code: "KeyU", key: "U" })));

// The new pages are the default for everyone (2026-12-08); the old ones stay behind Shift+U for admins, with no button.
describe("PageVersionSwitch", () => {
    beforeEach(() => localStorage.clear());
    afterEach(cleanup);

    it("shows a visitor the new page, with no button, and Shift+U does nothing", async () => {
        auth.getCurrenUser.mockReturnValue(null);
        page();
        await actAsync();
        expect(text()).toBe("uusi sivu");
        expect(document.querySelector("button")).toBeNull();
        await shiftU();
        expect(text()).toBe("uusi sivu");
        expect(localStorage.getItem(KEY)).toBeNull();
    });

    it("shows a user the new page even with an old choice stored", async () => {
        auth.getCurrenUser.mockReturnValue({ id: 2, name: "user", role: "user" });
        localStorage.setItem(KEY, "vanha");
        page();
        await actAsync();
        expect(text()).toBe("uusi sivu");
    });

    it("shows an admin the new page by default; Shift+U switches to the old one and back, remembered, with no button", async () => {
        auth.getCurrenUser.mockReturnValue({ id: 1, name: "admin", role: "admin" });
        page();
        await actAsync();
        expect(text()).toBe("uusi sivu");
        expect(document.querySelector("button")).toBeNull();
        await shiftU();
        expect(text()).toBe("vanha sivu");
        expect(localStorage.getItem(KEY)).toBe("vanha");
        await shiftU();
        expect(text()).toBe("uusi sivu");
        expect(localStorage.getItem(KEY)).toBe("uusi");
    });
});
