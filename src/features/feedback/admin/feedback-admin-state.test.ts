import { describe, expect, it } from "vitest";
import { mailtoHref, parseAdminState, withAdminState } from "./feedback-admin-state";

describe("the admin tool's URL state", () => {
    it("reads the defaults and the words", () => {
        expect(parseAdminState(new URLSearchParams(""))).toEqual({ status: "open", kind: "", open: null, page: 1 });
        expect(parseAdminState(new URLSearchParams("tila=valmis&aihe=bugit&viesti=12&sivu=3")))
            .toEqual({ status: "done", kind: "bug", open: 12, page: 3 });
    });
    it("keeps tyokalu, leaves defaults out and starts a new filter from page 1", () => {
        const p = withAdminState(new URLSearchParams("tyokalu=palaute&sivu=3"), { status: "unread" });
        expect(p.toString()).toBe("tyokalu=palaute&tila=lukematta");
        expect(withAdminState(new URLSearchParams("tyokalu=palaute&tila=valmis"), { status: "open" }).toString()).toBe("tyokalu=palaute");
    });
    it("builds a mailto link with the address encoded", () => {
        expect(mailtoHref("vieras@example.fi")).toBe("mailto:vieras%40example.fi?subject=Re%3A%20palautteesi%20SF-Bibliografiaan");
    });
});
