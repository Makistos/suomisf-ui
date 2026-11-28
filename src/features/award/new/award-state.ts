// The new award pages' helpers and the list's URL state (awards.md).
// /awards?haku=hugo&alkupera=ulkomaiset&jarjestys=voittajia   /awards/2?luokka=paras-romaani&jarjestys=uusin

/** Only what is in the database is listed: the list page's note, and on foreign awards' pages (awards.md). */
export const CAVEAT = "Kunkin palkinnon kohdalla luetellaan vain teokset ja henkilöt, jotka löytyvät tietokannasta: henkilöpalkinnoista ne, "
    + "joilta on julkaistu suomeksi ainakin yksi teos, ja teospalkinnoista teokset, jotka on suomennettu.";

const SUFFIX = /^(Jr\.?|Sr\.?|II|III|IV)$/i;

/**
 * "Bester, Alfred" → "Alfred Bester"; a suffix stays after the surname: "Miller, Walter M., Jr." → "Walter M. Miller, Jr."
 * (awards.md: a plain reversal gave "Jr. Walter M. Miller").
 */
export const naturalName = (name: string | null | undefined) => {
    if (!name) return "";
    const parts = name.split(",").map(p => p.trim()).filter(Boolean);
    if (parts.length < 2) return name.trim();
    const [surname, given, ...rest] = parts;
    const suffix = rest.filter(p => SUFFIX.test(p));
    return `${given} ${surname}${suffix.length ? `, ${suffix.join(", ")}` : ""}`;
};

/** "Strugatski, Arkadi & Strugatski, Boris" → "Arkadi Strugatski & Boris Strugatski"; "(toim.)" kept at the end. */
export const naturalAuthors = (s: string | null | undefined) => {
    if (!s) return "";
    const editor = /\s*\(toim\.\)$/.test(s);
    return s.replace(/\s*\(toim\.\)$/, "").split(" & ").map(naturalName).join(" & ") + (editor ? " (toim.)" : "");
};

export const categorySlug = (name: string) => name.trim().toLocaleLowerCase("fi").replace(/\s+/g, "-");

type Category = { id: number; name: string; type: number };
// Winners may have no category (imported from a source category not mapped locally): "Muu", last, as on the current page.
const OTHER: Category = { id: 0, name: "Muu", type: 99 };

/** Winners by category in the current page's order (category type, then id), each oldest first or newest first. */
export const winnerGroups = <W extends { id: number; year: number; category: Category | null }>(winners: W[], newestFirst = false) => {
    const groups = new Map<number, { category: Category; winners: W[] }>();
    for (const w of winners) {
        const c = w.category ?? OTHER;
        if (!groups.has(c.id)) groups.set(c.id, { category: c, winners: [] });
        groups.get(c.id)!.winners.push(w);
    }
    const sign = newestFirst ? -1 : 1;
    return [...groups.values()]
        .sort((a, b) => a.category.type - b.category.type || a.category.id - b.category.id)
        .map(g => ({
            id: g.category.id, name: g.category.name, slug: categorySlug(g.category.name),
            winners: [...g.winners].sort((a, b) => sign * (a.year - b.year) || a.id - b.id),
        }));
};

export type Sort = "nimi" | "vuodet" | "voittajia" | "luokkia";
export type Direction = "nouseva" | "laskeva";
export const DEFAULT_DIRECTION: Record<Sort, Direction> = { nimi: "nouseva", vuodet: "nouseva", voittajia: "laskeva", luokkia: "laskeva" };
const SORTS = Object.keys(DEFAULT_DIRECTION) as Sort[];
export type Origin = "kotimaiset" | "ulkomaiset";

export interface ListState { haku: string; alkupera: Origin | null; jarjestys: Sort; suunta: Direction }

export const parseListState = (p: URLSearchParams): ListState => {
    const sort = p.get("jarjestys");
    const jarjestys = SORTS.includes(sort as Sort) ? (sort as Sort) : "nimi";
    const dir = p.get("suunta");
    const origin = p.get("alkupera");
    return {
        haku: p.get("haku") ?? "",
        alkupera: origin === "kotimaiset" || origin === "ulkomaiset" ? origin : null,
        jarjestys,
        suunta: dir === "nouseva" || dir === "laskeva" ? dir : DEFAULT_DIRECTION[jarjestys],
    };
};

export const withListState = (params: URLSearchParams, changes: Partial<ListState>) => {
    const s = { ...parseListState(params), ...changes };
    const p = new URLSearchParams();
    if (s.haku) p.set("haku", s.haku);
    if (s.alkupera) p.set("alkupera", s.alkupera);
    if (s.jarjestys !== "nimi") p.set("jarjestys", s.jarjestys);
    if (s.suunta !== DEFAULT_DIRECTION[s.jarjestys]) p.set("suunta", s.suunta);
    return p;
};

interface ListAward {
    id: number; name: string; domestic: boolean; description?: string | null; categories?: unknown[];
    winner_count?: number; first_year?: number | null; last_year?: number | null;
}
export interface AwardRow { id: number; name: string; domestic: boolean; description: string; categories: number; winners: number; first: number | null; last: number | null }

export const awardRows = (awards: ListAward[]): AwardRow[] => awards.map(a => ({
    id: a.id, name: a.name, domestic: a.domestic, description: a.description ?? "", categories: a.categories?.length ?? 0,
    winners: a.winner_count ?? 0, first: a.first_year ?? null, last: a.last_year ?? null,
}));

const byName = (a: AwardRow, b: AwardRow) => a.name.localeCompare(b.name, "fi");

/** Filtered and sorted; an award without winners has no years or count, so it goes last in those sorts. */
export const sortAwardRows = (rows: AwardRow[], s: ListState) => {
    const q = s.haku.trim().toLocaleLowerCase("fi");
    const shown = rows.filter(r => (!q || r.name.toLocaleLowerCase("fi").includes(q))
        && (s.alkupera === null || r.domestic === (s.alkupera === "kotimaiset")));
    const sign = s.suunta === "nouseva" ? 1 : -1;
    const key = (r: AwardRow) => (s.jarjestys === "voittajia" ? (r.winners || null) : s.jarjestys === "vuodet" ? r.first
        : s.jarjestys === "luokkia" ? (r.categories || null) : null);
    return [...shown].sort((a, b) => {
        if (s.jarjestys === "nimi") return sign * byName(a, b);
        const ka = key(a), kb = key(b);
        if (ka === null || kb === null) return ka === kb ? byName(a, b) : ka === null ? 1 : -1;
        return sign * (ka - kb) || byName(a, b);
    });
};
