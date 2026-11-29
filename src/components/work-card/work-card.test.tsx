// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import type { Work } from "@features/work/types";
import type { Edition } from "@features/edition/types";
import type { User } from "@features/user/types";
import { byText, cleanup, render } from "../../test-utils/render";
import { WorkCard } from "./work-card";

const me = { id: 7 } as unknown as User;
const printing = (id: number, pubyear: number, owners: User[] = []) =>
    ({ id, pubyear, version: 1, editionnum: 1, publisher: { id: 1, name: "WSOY" }, owners, wishlisted: [] }) as unknown as Edition;
const leGuin = {
    id: 3984, title: "Pimeyden vasen käsi", orig_title: "The Left Hand of Darkness", pubyear: 1969,
    contributions: [{ person: { id: 2435, name: "Le Guin, Ursula K.", alt_name: "Ursula K. Le Guin" }, role: { id: 1, name: "Kirjoittaja" } }],
    genres: [{ id: 1, abbr: "SF", name: "Science Fiction" }], bookseries: { id: 61, name: "Hain-sarja" }, bookseriesnum: "",
    awards: [{ year: 1970, award: { name: "Hugo" } }, { year: 1970, award: { name: "Nebula" } }],
    description: "<p>Genly Ai, Maan lähettiläs, on saapunut Talvi-planeetalle.</p>",
    editions: [printing(1, 1976), printing(2, 1986, [me]), printing(3, 1992)],
} as unknown as Work;
const sparse = {
    id: 3407, title: "Satujen maan taistelu", orig_title: "Satujen maan taistelu", pubyear: 2001,
    contributions: [{ person: { id: 9, name: "Julma, Unelma", alt_name: "Unelma Julma" }, role: { id: 1, name: "Kirjoittaja" } }],
    genres: [{ id: 2, abbr: "nF", name: "Nuorten fantasia" }], bookseries: null, awards: [], description: null,
    editions: [printing(4, 2001)],
} as unknown as Work;
const fallback = { id: 3984, title: "Pimeyden vasen käsi", author: "Ursula K. Le Guin" };

afterEach(cleanup);

describe("WorkCard", () => {
    it("shows the work's facts, its printings and the link to the work page", () => {
        const root = render(<WorkCard work={leGuin} loading={false} error={false} fallback={fallback} user={null} />);
        expect(root.querySelector(".wc-orig")?.textContent).toBe("The Left Hand of Darkness, 1969");
        expect(byText("Palkittu: Hugo 1970, Nebula 1970", root)).toHaveLength(1);
        expect(root.querySelector('a[href="/bookseries/61"]')?.textContent).toBe("Hain-sarja");
        expect(root.querySelector('a[href="/people/2435"]')?.textContent).toBe("Ursula K. Le Guin");
        expect(root.querySelector(".wc-foot")?.textContent).toContain("3 painosta, WSOY 1976–1992");
        expect(root.querySelector('a[href="/works/3984"]')?.textContent).toBe("Avaa teossivu →");
        expect(root.querySelector(".wc-desc")?.textContent).toContain("Genly Ai");
        expect(root.querySelector(".wc-foot")?.textContent).not.toContain("Omistat");
    });

    it("leaves out what a sparse work doesn't have; the year moves to the genre line", () => {
        const root = render(<WorkCard work={sparse} loading={false} error={false} fallback={{ id: 3407, title: "Satujen maan taistelu" }} user={null} />);
        expect(root.querySelector(".wc-desc")).toBeNull();
        expect(root.querySelector(".wc-orig")).toBeNull();
        expect(root.textContent).not.toContain("Palkittu");
        expect(root.querySelector(".wc-meta")?.textContent).toContain("Nuorten fantasia · 2001");
    });

    it("names the added printing instead of the printings in the latest additions", () => {
        const root = render(<WorkCard work={leGuin} loading={false} error={false} fallback={fallback} added={printing(2, 1986)} user={null} />);
        expect(root.querySelector(".wc-foot")?.textContent).toContain("Julkaistu: WSOY 1986");
        expect(root.querySelector(".wc-foot")?.textContent).not.toContain("painosta");
    });

    it("takes the added printing's publisher from the work, since the latest additions list leaves it out", () => {
        // /api/frontpage/latest gives id, year and numbers but no publisher: "Julkaistu: 1986" read as the date it was added
        const fromShelf = { id: 2, pubyear: 1986, version: 1, editionnum: 2 } as unknown as Edition;
        const work = { ...leGuin, editions: [printing(1, 1976), { ...printing(2, 1986), editionnum: 2 }, printing(3, 1992)] } as unknown as Work;
        const root = render(<WorkCard work={work} loading={false} error={false} fallback={fallback} added={fromShelf} user={null} />);
        expect(root.querySelector(".wc-foot")?.textContent).toContain("Julkaistu: WSOY 1986, 2. painos");
    });

    it("marks a printing the user owns", () => {
        const root = render(<WorkCard work={leGuin} loading={false} error={false} fallback={fallback} user={me} />);
        expect(root.querySelector(".wc-foot")?.textContent).toContain("Omistat");
    });

    it("shows the fallback while loading and says when the request failed", () => {
        let root = render(<WorkCard work={undefined} loading error={false} fallback={fallback} user={null} />);
        expect(root.textContent).toContain("Pimeyden vasen käsi");
        expect(root.textContent).toContain("Haetaan…");
        cleanup();
        root = render(<WorkCard work={undefined} loading={false} error fallback={fallback} user={null} />);
        expect(root.textContent).toContain("Tietoja ei saatu haettua.");
        expect(root.querySelector('a[href="/works/3984"]')).toBeTruthy();
    });

    it("has a close button only when asked", () => {
        expect(render(<WorkCard work={leGuin} loading={false} error={false} fallback={fallback} user={null} />)
            .querySelector('button[aria-label="Sulje"]')).toBeNull();
        expect(render(<WorkCard work={leGuin} loading={false} error={false} fallback={fallback} user={null} onClose={() => undefined} />)
            .querySelector('button[aria-label="Sulje"]')).toBeTruthy();
    });
});
