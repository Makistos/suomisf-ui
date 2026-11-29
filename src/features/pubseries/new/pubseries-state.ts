// The new publisher series pages' URL state (pubseries.md).
// /pubseries/180?jarjestys=kirjoittaja&kannet=1&sivu=2     /pubseries?nimi=sci&kustantaja=wsoy&jarjestys=kirjoja

export type SeriesSort = "sarja" | "kirjoittaja" | "nimi";
export const SERIES_SORTS: { value: SeriesSort; label: string; api: string }[] = [
    { value: "sarja", label: "Sarjan järjestys", api: "series" },
    { value: "kirjoittaja", label: "Kirjoittaja", api: "author" },
    { value: "nimi", label: "Nimi", api: "title" },
];
export const ROWS = [50, 100, 200] as const;
/** genre: one genre's abbreviation, picked in Genret (#99); "" for all. */
export interface SeriesState { jarjestys: SeriesSort; kannet: boolean; sivu: number; riveja: number; genre: string }
const SERIES_DEFAULTS: SeriesState = { jarjestys: "sarja", kannet: false, sivu: 1, riveja: 100, genre: "" };

const positive = (v: string | null) => (v && /^\d+$/.test(v) && Number(v) > 0 ? Number(v) : null);

export const parseSeriesState = (p: URLSearchParams): SeriesState => {
    const sort = p.get("jarjestys");
    const rows = Number(p.get("riveja"));
    return {
        jarjestys: SERIES_SORTS.some(s => s.value === sort) ? (sort as SeriesSort) : "sarja",
        kannet: p.get("kannet") === "1",
        sivu: positive(p.get("sivu")) ?? 1,
        riveja: (ROWS as readonly number[]).includes(rows) ? rows : SERIES_DEFAULTS.riveja,
        genre: p.get("genre")?.trim() ?? "",
    };
};

export const withSeriesState = (params: URLSearchParams, changes: Partial<SeriesState>) => {
    const s = { ...parseSeriesState(params), ...changes };
    if (("jarjestys" in changes || "riveja" in changes || "genre" in changes) && !("sivu" in changes)) s.sivu = 1;
    const p = new URLSearchParams();
    if (s.jarjestys !== "sarja") p.set("jarjestys", s.jarjestys);
    if (s.kannet) p.set("kannet", "1");
    if (s.sivu > 1) p.set("sivu", String(s.sivu));
    if (s.riveja !== SERIES_DEFAULTS.riveja) p.set("riveja", String(s.riveja));
    if (s.genre) p.set("genre", s.genre);
    return p;
};

export const editionsQuery = (s: SeriesState) =>
    `sort=${SERIES_SORTS.find(x => x.value === s.jarjestys)!.api}&page=${s.sivu}&rows=${s.riveja}${s.genre ? `&genre=${encodeURIComponent(s.genre)}` : ""}`;

export type ListSort = "nimi" | "kustantaja" | "kirjoja" | "vuodet";
export type Direction = "nouseva" | "laskeva";
export const DEFAULT_DIRECTION: Record<ListSort, Direction> = { nimi: "nouseva", kustantaja: "nouseva", kirjoja: "laskeva", vuodet: "nouseva" };
const LIST_SORTS = Object.keys(DEFAULT_DIRECTION) as ListSort[];
export interface ListState { nimi: string; kustantaja: string; jarjestys: ListSort; suunta: Direction }

export const parseListState = (p: URLSearchParams): ListState => {
    const sort = p.get("jarjestys");
    const jarjestys = LIST_SORTS.includes(sort as ListSort) ? (sort as ListSort) : "nimi";
    const dir = p.get("suunta");
    return {
        nimi: p.get("nimi") ?? "", kustantaja: p.get("kustantaja") ?? "", jarjestys,
        suunta: dir === "nouseva" || dir === "laskeva" ? dir : DEFAULT_DIRECTION[jarjestys],
    };
};

export const withListState = (params: URLSearchParams, changes: Partial<ListState>) => {
    const s = { ...parseListState(params), ...changes };
    const p = new URLSearchParams();
    if (s.nimi) p.set("nimi", s.nimi);
    if (s.kustantaja) p.set("kustantaja", s.kustantaja);
    if (s.jarjestys !== "nimi") p.set("jarjestys", s.jarjestys);
    if (s.suunta !== DEFAULT_DIRECTION[s.jarjestys]) p.set("suunta", s.suunta);
    return p;
};

interface IndexSeries { id: number; name: string; publisher: { id: number; name: string }; editions: number; first_year: number | null; last_year: number | null }
export interface ListRow { id: number; name: string; publisher: { id: number; name: string }; editions: number; first: number | null; last: number | null }

export const listRows = (series: IndexSeries[]): ListRow[] =>
    series.map(s => ({ id: s.id, name: s.name, publisher: s.publisher, editions: s.editions, first: s.first_year, last: s.last_year }));

const byName = (a: ListRow, b: ListRow) => a.name.localeCompare(b.name, "fi") || a.id - b.id;

/** Filtered and sorted; a series without books has no count or years, so it goes last in those sorts. */
export const sortListRows = (rows: ListRow[], s: ListState) => {
    const name = s.nimi.trim().toLocaleLowerCase("fi");
    const pub = s.kustantaja.trim().toLocaleLowerCase("fi");
    const shown = rows.filter(r => (!name || r.name.toLocaleLowerCase("fi").includes(name))
        && (!pub || r.publisher.name.toLocaleLowerCase("fi").includes(pub)));
    const sign = s.suunta === "nouseva" ? 1 : -1;
    return [...shown].sort((a, b) => {
        if (s.jarjestys === "nimi") return sign * byName(a, b);
        if (s.jarjestys === "kustantaja") return sign * a.publisher.name.localeCompare(b.publisher.name, "fi") || byName(a, b);
        const ka = s.jarjestys === "kirjoja" ? (a.editions || null) : a.first;
        const kb = s.jarjestys === "kirjoja" ? (b.editions || null) : b.first;
        if (ka === null || kb === null) return ka === kb ? byName(a, b) : ka === null ? 1 : -1;
        return sign * (ka - kb) || byName(a, b);
    });
};
