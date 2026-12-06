import type { YearRange } from "@features/person/utils/list-state";
import { naturalName } from "@features/person/new/person-lists";
import type { AdaptationLine, AdaptationWork } from "../types";

/** "Dyyni: Osa kaksi (Dune: Part Two)": the Finnish title with the original in brackets, as works are shown. */
export const adaptationTitle = (line: AdaptationLine) => {
    const { title_fi: fi, orig_title: orig } = line;
    if (fi && orig && fi !== orig) return `${fi} (${orig})`;
    return fi ?? orig ?? "";
};

/** "1984", "2011–2019", "2022–" while running. */
export const adaptationYears = (line: AdaptationLine) => {
    const { year_start: start, year_end: end } = line;
    if (!start) return "";
    if (line.running) return `${start}–`;
    return end && end !== start ? `${start}–${end}` : String(start);
};

/**
 * "Dyyni (Dune) · David Lynch · 1984" (a series: its channels and years). An IMDb link matching nothing and a link not read yet
 * say so, unless an admin typed details for it (then `read` is true).
 */
export const adaptationLineText = (line: AdaptationLine) => {
    if (!line.read) return line.key.startsWith("imdb:") ? "IMDb-linkki, ei tietoja" : "Tietoja ei ole vielä haettu";
    const who = (line.kind === "tv" ? line.channels : line.directors).join(", ");
    return [adaptationTitle(line), who, adaptationYears(line)].filter(Boolean).join(" · ");
};

export type AdaptationFilters = {
    tyyppi: "elokuvat" | "tv" | null;
    kirjailija: string;
    ohjaaja: string;
    genre: string | null;
    teosvuosi: YearRange | null;
    sovitusvuosi: YearRange | null;
};

export const emptyFilters = (): AdaptationFilters =>
    ({ tyyppi: null, kirjailija: "", ohjaaja: "", genre: null, teosvuosi: null, sovitusvuosi: null });

const readRange = (value: string | null): YearRange | null => {
    const m = value?.match(/^(\d{1,4})-(\d{1,4})$/);
    return m ? { from: Number(m[1]), to: Number(m[2]) } : null;
};

export const readFilters = (params: URLSearchParams): AdaptationFilters => {
    const tyyppi = params.get("tyyppi");
    return {
        tyyppi: tyyppi === "elokuvat" || tyyppi === "tv" ? tyyppi : null,
        kirjailija: params.get("kirjailija") ?? "",
        ohjaaja: params.get("ohjaaja") ?? "",
        genre: params.get("genre") || null,
        teosvuosi: readRange(params.get("teosvuosi")),
        sovitusvuosi: readRange(params.get("sovitusvuosi")),
    };
};

export const writeFilters = (f: AdaptationFilters): URLSearchParams => {
    const params = new URLSearchParams();
    if (f.tyyppi) params.set("tyyppi", f.tyyppi);
    if (f.kirjailija) params.set("kirjailija", f.kirjailija);
    if (f.ohjaaja) params.set("ohjaaja", f.ohjaaja);
    if (f.genre) params.set("genre", f.genre);
    if (f.teosvuosi) params.set("teosvuosi", `${f.teosvuosi.from}-${f.teosvuosi.to}`);
    if (f.sovitusvuosi) params.set("sovitusvuosi", `${f.sovitusvuosi.from}-${f.sovitusvuosi.to}`);
    return params;
};

const has = (text: string | null | undefined, q: string) => (text ?? "").toLocaleLowerCase("fi").includes(q);
const inRange = (y: number | null, r: YearRange) => y !== null && y >= r.from && y <= r.to;

/** A series' years: start to end, or to now while running; a film its year. */
const lineInYears = (line: AdaptationLine, r: YearRange) => {
    if (!line.year_start) return false;
    const end = line.running ? Infinity : line.year_end ?? line.year_start;
    return line.year_start <= r.to && end >= r.from;
};

const lineMatches = (line: AdaptationLine, f: AdaptationFilters) =>
    (!f.tyyppi || line.kind === (f.tyyppi === "tv" ? "tv" : "film"))
    && (!f.ohjaaja || line.directors.some(d => has(d, f.ohjaaja.toLocaleLowerCase("fi"))))
    && (!f.sovitusvuosi || lineInYears(line, f.sovitusvuosi));

/** The works matching the work filters, each cut to its lines matching the line filters; works left with none drop out. */
export const filterWorks = (works: AdaptationWork[], f: AdaptationFilters): AdaptationWork[] => {
    const author = f.kirjailija.trim().toLocaleLowerCase("fi");
    return works.flatMap(w => {
        if (author && !has(w.author_str, author) && !has(naturalName(w.author_str), author)) return [];
        if (f.genre && !w.genres.some(g => g.abbr === f.genre)) return [];
        if (f.teosvuosi && !inRange(w.pubyear, f.teosvuosi)) return [];
        const lines = w.lines.filter(l => lineMatches(l, f));
        return lines.length ? [{ ...w, lines }] : [];
    });
};

export type WorkBlock = { kind: "work"; work: AdaptationWork; lines: AdaptationLine[] };
export type SeriesBlock = { kind: "series"; series: { id: number; name: string }; line: AdaptationLine; works: AdaptationWork[] };
export type AuthorGroup = { sortKey: string; label: string; blocks: (WorkBlock | SeriesBlock)[] };

const fi = (a: string, b: string) => a.localeCompare(b, "fi");
const blockName = (b: WorkBlock | SeriesBlock) => (b.kind === "work" ? b.work.title : b.series.name);

/**
 * Authors (as stored, "Herbert, Frank"), then works and series blocks in Finnish order. An adaptation shared by two or
 * more works of the same book series becomes one series block listing them, and leaves those works' own rows; a work
 * left with no lines of its own has no row.
 */
export const groupByAuthor = (works: AdaptationWork[]): AuthorGroup[] => {
    const byAuthor = new Map<string, AdaptationWork[]>();
    for (const w of works) {
        const key = w.author_str ?? "";
        byAuthor.set(key, [...(byAuthor.get(key) ?? []), w]);
    }
    return [...byAuthor.entries()].sort(([a], [b]) => fi(a, b)).map(([sortKey, ws]) => {
        // works of a series sharing an adaptation, by "series id|line key"
        const shared = new Map<string, AdaptationWork[]>();
        for (const w of ws) {
            if (!w.bookseries) continue;
            for (const l of w.lines) {
                const k = `${w.bookseries.id}|${l.key}`;
                shared.set(k, [...(shared.get(k) ?? []), w]);
            }
        }
        const seriesBlocks: SeriesBlock[] = [];
        const taken = new Set<string>();
        for (const [k, sws] of shared) {
            if (sws.length < 2) continue;
            taken.add(k);
            const lineKey = k.slice(k.indexOf("|") + 1);
            // the books by year, then title
            const books = [...sws].sort((x, y) => (x.pubyear ?? 9999) - (y.pubyear ?? 9999) || fi(x.title, y.title));
            // one line with the links of every book (one may have the IMDb link, another not)
            const sharedLines = sws.map(w => w.lines.find(l => l.key === lineKey)!);
            const order = ["tmdb", "wikidata", "imdb"];
            const links = [...new Map(sharedLines.flatMap(l => l.links).map(x => [x.url, x])).values()]
                .sort((x, y) => order.indexOf(x.source) - order.indexOf(y.source));
            seriesBlocks.push({ kind: "series", series: sws[0].bookseries!, line: { ...sharedLines[0], links }, works: books });
        }
        const workBlocks: WorkBlock[] = ws.flatMap(w => {
            const lines = w.lines.filter(l => !(w.bookseries && taken.has(`${w.bookseries.id}|${l.key}`)));
            return lines.length ? [{ kind: "work" as const, work: w, lines }] : [];
        });
        const blocks = [...workBlocks, ...seriesBlocks].sort((a, b) => fi(blockName(a), blockName(b))
            || (a.kind === b.kind ? 0 : a.kind === "work" ? -1 : 1));
        return { sortKey, label: naturalName(sortKey), blocks };
    });
};

/** Works shown and adaptations, each adaptation once however many works share it. */
export const countLines = (groups: AuthorGroup[]) => {
    const workIds = new Set<number>();
    const keys = new Set<string>();
    for (const g of groups) {
        for (const b of g.blocks) {
            if (b.kind === "work") { workIds.add(b.work.id); b.lines.forEach(l => keys.add(l.key)); }
            else { b.works.forEach(w => workIds.add(w.id)); keys.add(b.line.key); }
        }
    }
    return { works: workIds.size, adaptations: keys.size };
};
