// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "../../test-utils/render";
import { PersonAdaptations } from "./person-adaptations";
import type { AdaptationLine, AdaptationWork } from "./types";

const line: AdaptationLine = {
    key: "tmdb:movie/841", kind: "film", title_fi: "Dyyni", orig_title: "Dune", year_start: 1984, year_end: null,
    running: false, directors: ["David Lynch"], channels: [], links: [{ source: "tmdb", url: "https://www.themoviedb.org/movie/841" }],
    read: true, tmdb_data: true,
};
const work: AdaptationWork = {
    owner_kind: "work", id: 5332, title: "Dyyni", pubyear: 1965, author_str: "Herbert, Frank", genres: [], bookseries: null,
    cover: null, lines: [line],
};

afterEach(cleanup);

describe("PersonAdaptations", () => {
    it("nothing without items", () => {
        expect(render(<PersonAdaptations items={[]} />).innerHTML).toBe("");
    });

    // The TMDb credit is a <p>: a <p> footer around it is invalid HTML (React warns, the browser splits the paragraph).
    it("the footer with the TMDb credit is valid HTML: no paragraph inside a paragraph", () => {
        const c = render(<PersonAdaptations items={[work]} />);
        expect(c.querySelector(".sv-embed-foot .sv-credit")).not.toBeNull();
        expect(c.querySelector("p p")).toBeNull();
        expect(c.querySelector<HTMLAnchorElement>(".sv-embed-foot a[href='/sovitukset']")?.textContent).toBe("Kaikki sovitukset →");
    });
});
