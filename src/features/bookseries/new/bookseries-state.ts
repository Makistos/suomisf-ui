// The new book series pages' URL state and helpers (bookseries.md).
// /bookseries/488?jarjestys=suomennos&kannet=1     /bookseries?nimi=kissat&tekija=hunter&paasarjat=1&jarjestys=kirjoja

export type SeriesSort = "sarja" | "suomennos" | "nimi";
export const SERIES_SORTS: { value: SeriesSort; label: string; api: string }[] = [
    { value: "sarja", label: "Sarjan järjestys", api: "series" },
    { value: "suomennos", label: "Suomennosjärjestys", api: "finnish" },
    { value: "nimi", label: "Nimi", api: "title" },
];
/** A series fits on one page almost always; the page still pages beyond this. */
export const SERIES_ROWS = 200;
/** genre: one genre's abbreviation, picked in Genret (#99); "" for all. */
export interface SeriesState { jarjestys: SeriesSort; kannet: boolean; sivu: number; genre: string }

const positive = (v: string | null) => (v && /^\d+$/.test(v) && Number(v) > 0 ? Number(v) : null);

export const parseSeriesState = (p: URLSearchParams): SeriesState => {
    const sort = p.get("jarjestys");
    return {
        jarjestys: SERIES_SORTS.some(s => s.value === sort) ? (sort as SeriesSort) : "sarja",
        kannet: p.get("kannet") === "1",
        sivu: positive(p.get("sivu")) ?? 1,
        genre: p.get("genre")?.trim() ?? "",
    };
};

export const withSeriesState = (params: URLSearchParams, changes: Partial<SeriesState>) => {
    const s = { ...parseSeriesState(params), ...changes };
    if (("jarjestys" in changes || "genre" in changes) && !("sivu" in changes)) s.sivu = 1;
    const p = new URLSearchParams();
    if (s.jarjestys !== "sarja") p.set("jarjestys", s.jarjestys);
    if (s.kannet) p.set("kannet", "1");
    if (s.sivu > 1) p.set("sivu", String(s.sivu));
    if (s.genre) p.set("genre", s.genre);
    return p;
};

/** GET /api/bookindex parameters for the series' own works in the chosen order; covers only for Kannet. */
export const booksQuery = (id: number, s: SeriesState) =>
    `bookseries=${id}&sort=${SERIES_SORTS.find(x => x.value === s.jarjestys)!.api}&page=${s.sivu}&rows=${SERIES_ROWS}${s.kannet ? "&covers=1" : ""}${s.genre ? `&genre=${encodeURIComponent(s.genre)}` : ""}`;

/**
 * The books that came out in Finnish before a lower-numbered one ("ennen aiempia osia", kept by the owner, 2026-11-22):
 * given in reading order, a book is flagged when its first Finnish printing is earlier than that of any book before it.
 */
export const publishedBeforeEarlier = (works: { id: number; first_edition?: { pubyear: number | null } | null }[]) => {
    const flagged = new Set<number>();
    let latest: number | null = null;
    for (const w of works) {
        const year = w.first_edition?.pubyear ?? null;
        if (year === null) continue;
        if (latest !== null && year < latest) flagged.add(w.id);
        latest = latest === null ? year : Math.max(latest, year);
    }
    return flagged;
};

export type ListSort = "nimi" | "kirjoja" | "vuodet";
export type Direction = "nouseva" | "laskeva";
export const DEFAULT_DIRECTION: Record<ListSort, Direction> = { nimi: "nouseva", kirjoja: "laskeva", vuodet: "nouseva" };
const LIST_SORTS = Object.keys(DEFAULT_DIRECTION) as ListSort[];
export interface ListState { nimi: string; tekija: string; paasarjat: boolean; jarjestys: ListSort; suunta: Direction }

export const parseListState = (p: URLSearchParams): ListState => {
    const sort = p.get("jarjestys");
    const jarjestys = LIST_SORTS.includes(sort as ListSort) ? (sort as ListSort) : "nimi";
    const dir = p.get("suunta");
    return {
        nimi: p.get("nimi") ?? "", tekija: p.get("tekija") ?? "", paasarjat: p.get("paasarjat") === "1", jarjestys,
        suunta: dir === "nouseva" || dir === "laskeva" ? dir : DEFAULT_DIRECTION[jarjestys],
    };
};

export const withListState = (params: URLSearchParams, changes: Partial<ListState>) => {
    const s = { ...parseListState(params), ...changes };
    const p = new URLSearchParams();
    if (s.nimi) p.set("nimi", s.nimi);
    if (s.tekija) p.set("tekija", s.tekija);
    if (s.paasarjat) p.set("paasarjat", "1");
    if (s.jarjestys !== "nimi") p.set("jarjestys", s.jarjestys);
    if (s.suunta !== DEFAULT_DIRECTION[s.jarjestys]) p.set("suunta", s.suunta);
    return p;
};

type Person = { id: number; name: string; alt_name: string | null };
interface IndexSeries {
    id: number; name: string; orig_name: string | null; partof: { id: number; name: string } | null; authors: Person[];
    works: number; first_year: number | null; last_year: number | null;
}
export type ListRow = IndexSeries;
export const listRows = (series: IndexSeries[]): ListRow[] => series;
export const personName = (p: Person) => p.alt_name || (p.name.includes(", ") ? p.name.split(", ").reverse().join(" ") : p.name);

const byName = (a: ListRow, b: ListRow) => a.name.localeCompare(b.name, "fi") || a.id - b.id;

/** Filtered and sorted; a series without books has no count or years, so it goes last in those sorts. */
export const sortListRows = (rows: ListRow[], s: ListState) => {
    const name = s.nimi.trim().toLocaleLowerCase("fi");
    const author = s.tekija.trim().toLocaleLowerCase("fi");
    const shown = rows.filter(r =>
        (!name || r.name.toLocaleLowerCase("fi").includes(name) || (r.orig_name ?? "").toLocaleLowerCase("fi").includes(name))
        && (!author || r.authors.some(a => `${a.name} ${a.alt_name ?? ""}`.toLocaleLowerCase("fi").includes(author)))
        && (!s.paasarjat || r.partof === null));
    const sign = s.suunta === "nouseva" ? 1 : -1;
    return [...shown].sort((a, b) => {
        if (s.jarjestys === "nimi") return sign * byName(a, b);
        const ka = s.jarjestys === "kirjoja" ? (a.works || null) : a.first_year;
        const kb = s.jarjestys === "kirjoja" ? (b.works || null) : b.first_year;
        if (ka === null || kb === null) return ka === kb ? byName(a, b) : ka === null ? 1 : -1;
        return sign * (ka - kb) || byName(a, b);
    });
};
