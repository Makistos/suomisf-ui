// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { button, byText, cleanup, click, render, waitFor } from "../../../test-utils/render";

// Loose signature: the mocks answer with only the fields the component reads.
type ApiCall = (url: string, ...rest: any[]) => Promise<any>;
const api = vi.hoisted(() => ({
    getApiContent: vi.fn<ApiCall>(),
    postApiContent: vi.fn<ApiCall>(),
}));
vi.mock("@services/user-service", () => api);
vi.mock("@services/auth-service", () => ({ getCurrenUser: () => ({ id: 1, name: "admin", role: "admin" }) }));

import { KirjasampoMissingCheck } from "./kirjasampo-missing-check";

const FINDING = {
    id: 11,
    work: { id: 7270, title: "Kadotuksen aika", author_str: "Laulumaa, Jarkko" },
    url: "https://www.kirjasampo.fi/fi/kulsa/abstractWork_7605259",
    kirjasampo_title: "Kadotuksen aika",
    title_only: false,
    linked: false,
    tagged: true,
};
const LINKED_FINDING = {
    id: 12,
    work: { id: 6286, title: "Salaperäisiä tarinoita", author_str: null },
    url: "https://www.kirjasampo.fi/fi/kulsa/x_1",
    kirjasampo_title: "Salaperäisiä tarinoita",
    title_only: true,
    linked: true,
    tagged: false,
};
const FINISHED = {
    id: 2, status: "done", started_at: "2026-12-18T14:02:00", finished_at: "2026-12-18T17:10:00",
    started_by: { id: 1, name: "Matti" }, total: 151, done: 151, current: null, error: null,
    findings: [FINDING, LINKED_FINDING], people_linked: [{ id: 8075, name: "Laulumaa, Jarkko" }],
};
const TO_CHECK = { works: 206, authors: 126, without_author: 25 };
const IDLE = {
    running: false,
    to_check: TO_CHECK,
    latest: FINISHED,
    last_finished: { id: 2, status: "done", started_at: FINISHED.started_at, finished_at: FINISHED.finished_at, total: 151, done: 151, findings: 2 },
};
const RUNNING = {
    running: true,
    to_check: TO_CHECK,
    latest: {
        ...FINISHED, id: 3, status: "running", finished_at: null, done: 57, current: "Rinneoja, Jasu",
        started_at: "2026-12-19T09:30:00", findings: [], people_linked: [],
    },
    last_finished: IDLE.last_finished,
};

let status: unknown = IDLE;

beforeEach(() => {
    status = IDLE;
    api.getApiContent.mockImplementation(async (url: string) => {
        if (url === "kirjasampo/check") return { data: status };
        throw new Error(`unexpected GET ${url}`);
    });
    api.postApiContent.mockImplementation(async (url: string) => {
        if (url === "kirjasampo/check") {
            status = RUNNING;
            return { response: { id: 3 }, status: 201 };
        }
        if (url === "kirjasampo/check/stop") {
            const stopped = { ...RUNNING.latest, status: "stopped", finished_at: "2026-12-19T10:00:00" };
            status = {
                running: false, latest: stopped, to_check: TO_CHECK,
                last_finished: { id: 3, status: "stopped", started_at: stopped.started_at, finished_at: stopped.finished_at, total: 151, done: 57, findings: 0 },
            };
            return { response: { id: 3 }, status: 200 };
        }
        if (url === "kirjasampo/check/findings/11/apply") {
            status = { ...IDLE, latest: { ...FINISHED, findings: [{ ...FINDING, linked: true, tagged: false }, LINKED_FINDING] } };
            return { response: { linked: true, untagged: true }, status: 200 };
        }
        throw new Error(`unexpected POST ${url}`);
    });
});

afterEach(() => {
    cleanup();
    vi.clearAllMocks();
});

const text = () => document.body.textContent ?? "";

describe("KirjasampoMissingCheck", () => {
    it("shows when the last check ran and what it found", async () => {
        render(<KirjasampoMissingCheck />);
        await waitFor(() => expect(text()).toContain("Edellinen tarkistus"));
        expect(text()).toMatch(/151 \/ 151 tarkistettu, 2 löytyi/);
        expect(button("Aloita tarkistus")?.disabled).toBe(false);
        expect(text()).toContain("Tarkistettavana 206 teosta ja 126 tekijää.");
        expect(text()).toContain("Tekijättömiä teoksia 25; ne haetaan nimellä.");

        const work = byText("Kadotuksen aika").find(el => el.closest("a")?.getAttribute("href") === "/works/7270");
        expect(work).toBeTruthy();
        const ks = [...document.querySelectorAll<HTMLAnchorElement>("a")].find(a => a.href === FINDING.url);
        expect(ks?.target).toBe("_blank");
        expect(text()).toContain("vain nimi");
        // A finding whose work has been linked and untagged since is struck through, without a button.
        expect(byText("Salaperäisiä tarinoita").some(el => el.closest("del"))).toBe(true);
        expect(text()).toContain("(käsitelty)");
        expect(button("Lisää linkki ja poista asiasana: Salaperäisiä tarinoita")).toBeFalsy();
        const person = [...document.querySelectorAll("a")].find(a => a.getAttribute("href") === "/people/8075");
        expect(person?.textContent).toBe("Laulumaa, Jarkko");
    });

    it("shows a running check to every admin, without a start button", async () => {
        status = RUNNING;
        render(<KirjasampoMissingCheck />);
        await waitFor(() => expect(text()).toContain("Tarkistus käynnissä"));
        expect(text()).toContain("57 / 151");
        expect(text()).toContain("Rinneoja, Jasu");
        expect(text()).toContain("Aloittanut Matti");
        expect(button("Aloita tarkistus")).toBeFalsy();
        expect(button("Keskeytä")).toBeTruthy();
        // The previous run's time is still shown.
        expect(text()).toContain("Edellinen tarkistus");
    });

    it("starts a check and then shows it running", async () => {
        render(<KirjasampoMissingCheck />);
        await waitFor(() => expect(button("Aloita tarkistus")).toBeTruthy());
        click(button("Aloita tarkistus")!);
        await waitFor(() => expect(text()).toContain("Tarkistus käynnissä"));
        expect(api.postApiContent).toHaveBeenCalledWith("kirjasampo/check", {}, expect.anything());
    });

    it("stops a running check", async () => {
        status = RUNNING;
        render(<KirjasampoMissingCheck />);
        await waitFor(() => expect(button("Keskeytä")).toBeTruthy());
        click(button("Keskeytä")!);
        await waitFor(() => expect(button("Aloita tarkistus")).toBeTruthy());
        expect(api.postApiContent).toHaveBeenCalledWith("kirjasampo/check/stop", {}, expect.anything());
        expect(text()).toContain("keskeytetty");
    });

    it("links a found work and removes its tag from the finding's button", async () => {
        render(<KirjasampoMissingCheck />);
        await waitFor(() => expect(button("Lisää linkki ja poista asiasana: Kadotuksen aika")).toBeTruthy());
        click(button("Lisää linkki ja poista asiasana: Kadotuksen aika")!);
        await waitFor(() => expect(byText("Kadotuksen aika").some(el => el.closest("del"))).toBe(true));
        expect(api.postApiContent).toHaveBeenCalledWith("kirjasampo/check/findings/11/apply", {}, expect.anything());
        expect(button("Lisää linkki ja poista asiasana: Kadotuksen aika")).toBeFalsy();
    });

    it("a failed apply shows an alert and keeps the button", async () => {
        api.postApiContent.mockImplementationOnce(async () => {
            throw { status: 500, response: "Tietokantavirhe." };
        });
        render(<KirjasampoMissingCheck />);
        await waitFor(() => expect(button("Lisää linkki ja poista asiasana: Kadotuksen aika")).toBeTruthy());
        click(button("Lisää linkki ja poista asiasana: Kadotuksen aika")!);
        await waitFor(() => expect(document.querySelector("[role=alert]")).toBeTruthy());
        expect(button("Lisää linkki ja poista asiasana: Kadotuksen aika")?.disabled).toBe(false);
    });

    it("says when no check has been run", async () => {
        status = { running: false, latest: null, last_finished: null, to_check: { works: 3, authors: 2, without_author: 0 } };
        render(<KirjasampoMissingCheck />);
        await waitFor(() => expect(text()).toContain("Tarkistusta ei ole vielä tehty."));
        expect(text()).toContain("Tarkistettavana 3 teosta ja 2 tekijää.");
        expect(text()).not.toContain("Tekijättömiä");
    });

    it("an already running check (409) just reloads the status", async () => {
        api.postApiContent.mockImplementationOnce(async () => {
            status = RUNNING;
            throw { status: 409, response: "" };
        });
        render(<KirjasampoMissingCheck />);
        await waitFor(() => expect(button("Aloita tarkistus")).toBeTruthy());
        click(button("Aloita tarkistus")!);
        await waitFor(() => expect(text()).toContain("Tarkistus käynnissä"));
    });
});
