// The new magazine pages' helpers and the list's URL state (magazines.md).
// /magazines?haku=tähti&tyyppi=1&luetteloidut=1&jarjestys=numerot

export type Sort = "nimi" | "tyyppi" | "vuodet" | "numerot";
export type Direction = "nouseva" | "laskeva";
export const DEFAULT_DIRECTION: Record<Sort, Direction> = { nimi: "nouseva", tyyppi: "nouseva", vuodet: "nouseva", numerot: "laskeva" };
const SORTS = Object.keys(DEFAULT_DIRECTION) as Sort[];

export interface ListState {
    haku: string;
    tyyppi: number | null;
    /** only magazines whose issues are catalogued */
    luetteloidut: boolean;
    jarjestys: Sort;
    suunta: Direction;
}

export const parseListState = (p: URLSearchParams): ListState => {
    const sort = p.get("jarjestys");
    const jarjestys = SORTS.includes(sort as Sort) ? (sort as Sort) : "nimi";
    const dir = p.get("suunta");
    const type = p.get("tyyppi");
    return {
        haku: p.get("haku") ?? "",
        tyyppi: type && /^\d+$/.test(type) ? Number(type) : null,
        luetteloidut: p.get("luetteloidut") === "1",
        jarjestys,
        suunta: dir === "nouseva" || dir === "laskeva" ? dir : DEFAULT_DIRECTION[jarjestys],
    };
};

export const withListState = (params: URLSearchParams, changes: Partial<ListState>) => {
    const s = { ...parseListState(params), ...changes };
    const p = new URLSearchParams();
    if (s.haku) p.set("haku", s.haku);
    if (s.tyyppi !== null) p.set("tyyppi", String(s.tyyppi));
    if (s.luetteloidut) p.set("luetteloidut", "1");
    if (s.jarjestys !== "nimi") p.set("jarjestys", s.jarjestys);
    if (s.suunta !== DEFAULT_DIRECTION[s.jarjestys]) p.set("suunta", s.suunta);
    return p;
};

export const yearSpan = (years: number[]) => {
    const known = years.filter(y => y > 0);
    return known.length ? { first: Math.min(...known), last: Math.max(...known) } : null;
};

interface ListMagazine { id: number; name: string; type: { id: number; name: string } | null; issues: { id: number; year: number }[] }
export interface ListRow { id: number; name: string; typeId: number | null; typeName: string; issues: number; first: number | null; last: number | null }

export const listRows = (magazines: ListMagazine[]): ListRow[] => magazines.map(m => {
    const span = yearSpan(m.issues.map(i => i.year));
    return {
        id: m.id, name: m.name, typeId: m.type?.id ?? null, typeName: m.type?.name ?? "",
        issues: m.issues.length, first: span?.first ?? null, last: span?.last ?? null,
    };
});

const byName = (a: ListRow, b: ListRow) => a.name.localeCompare(b.name, "fi");

/** Filtered and sorted; a magazine without catalogued issues has no years or count, so it goes last in those sorts. */
export const sortRows = (rows: ListRow[], s: ListState) => {
    const q = s.haku.trim().toLocaleLowerCase("fi");
    const shown = rows.filter(r =>
        (!q || r.name.toLocaleLowerCase("fi").includes(q)) && (s.tyyppi === null || r.typeId === s.tyyppi) && (!s.luetteloidut || r.issues > 0));
    const sign = s.suunta === "nouseva" ? 1 : -1;
    const key = (r: ListRow) => (s.jarjestys === "numerot" ? (r.issues || null) : s.jarjestys === "vuodet" ? r.first : null);
    return [...shown].sort((a, b) => {
        if (s.jarjestys === "nimi") return sign * byName(a, b);
        if (s.jarjestys === "tyyppi") return sign * a.typeName.localeCompare(b.typeName, "fi") || byName(a, b);
        const ka = key(a), kb = key(b);
        if (ka === null || kb === null) return ka === kb ? byName(a, b) : ka === null ? 1 : -1;
        return sign * (ka - kb) || byName(a, b);
    });
};

/** "2 / 1984" → "2" in the 1984 row; anything that doesn't end in that year stays as it is. */
export const shortIssueNumber = (cover: string, year: number) => {
    const m = cover.match(new RegExp(`^(.+?)\\s*/\\s*${year}$`));
    return m ? m[1].trim() : cover;
};

interface YearIssue { id: number; year: number; number: number | null; number_extra: string | null; count: number | null; cover_number: string }

/** Issues by year, oldest first, each year in number order (natural order, as the current page). */
export const issueYears = <I extends YearIssue>(issues: I[]) => {
    const sorted = [...issues].sort((a, b) =>
        a.year - b.year || (a.number ?? 0) - (b.number ?? 0) || (a.number_extra ?? "").localeCompare(b.number_extra ?? "")
        || (a.count ?? 0) - (b.count ?? 0) || a.id - b.id);
    const years: { year: number; issues: I[] }[] = [];
    for (const i of sorted) {
        const last = years[years.length - 1];
        if (last && last.year === i.year) last.issues.push(i); else years.push({ year: i.year, issues: [i] });
    }
    return years;
};

/** Short story types in reading order, with their plural headings; articles last. */
const TYPE_GROUPS: [number, string][] = [
    [1, "Novellit"], [2, "Pitkät novellit"], [3, "Pienoisromaanit"], [5, "Raapaleet"], [4, "Runot"], [6, "Filk-laulut"],
    [7, "Artikkelit"], [8, "Esipuheet"], [9, "Jälkisanat"],
];

/** An issue's contents grouped by type (magazines.md), each group in the issue's own order. */
export const contentGroups = <S extends { id: number; type: { id: number; name: string } | null }>(stories: S[]) => {
    const order = (id: number) => { const i = TYPE_GROUPS.findIndex(([t]) => t === id); return i < 0 ? TYPE_GROUPS.length : i; };
    const groups = new Map<number, { label: string; items: S[] }>();
    for (const s of stories) {
        const id = s.type?.id ?? 0;
        if (!groups.has(id)) groups.set(id, { label: TYPE_GROUPS.find(([t]) => t === id)?.[1] ?? s.type?.name ?? "Muut", items: [] });
        groups.get(id)!.items.push(s);
    }
    return [...groups.entries()].sort(([a], [b]) => order(a) - order(b) || a - b).map(([, g]) => g);
};
