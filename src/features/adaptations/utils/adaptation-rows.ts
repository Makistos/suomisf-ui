import type { YearRange } from "@features/person/utils/list-state";
import { naturalName } from "@features/person/new/person-lists";
import type { AdaptationItem, AdaptationLine, AdaptationStory, AdaptationWork } from "../types";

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

/** "jakso sarjasta Moment of Fear" for an episode or a radio play whose series is known. */
export const episodeOf = (line: Pick<AdaptationLine, "kind" | "series">) =>
    (line.kind === "ep" || line.kind === "rad") && line.series ? `jakso sarjasta ${line.series}` : "";

/** A series and a radio play name their channels or broadcaster; a film or an episode its directors. */
export const showsChannels = (kind: AdaptationLine["kind"]) => kind === "tv" || kind === "rad";

/**
 * "Dyyni (Dune) · David Lynch · 1984" (a series: its channels and years; an episode: "The Accomplice · jakso sarjasta Moment
 * of Fear · 1960"). An IMDb link matching nothing and a link not read yet say so, unless an admin typed details for it (then
 * `read` is true).
 */
export const adaptationLineText = (line: AdaptationLine) => {
    if (!line.read) return line.key.startsWith("imdb:") ? "IMDb-linkki, ei tietoja" : "Tietoja ei ole vielä haettu";
    const who = (showsChannels(line.kind) ? line.channels : line.directors).join(", ");
    return [adaptationTitle(line), episodeOf(line), who, adaptationYears(line)].filter(Boolean).join(" · ");
};

export type AdaptationFilters = {
    tyyppi: "elokuvat" | "tv" | "kuunnelmat" | null;
    /** What the adaptation is based on: books (works and series) or short stories; null for both. */
    pohja: "kirjat" | "novellit" | null;
    kirjailija: string;
    ohjaaja: string;
    genre: string | null;
    teosvuosi: YearRange | null;
    sovitusvuosi: YearRange | null;
};

export const emptyFilters = (): AdaptationFilters =>
    ({ tyyppi: null, pohja: null, kirjailija: "", ohjaaja: "", genre: null, teosvuosi: null, sovitusvuosi: null });

const readRange = (value: string | null): YearRange | null => {
    const m = value?.match(/^(\d{1,4})-(\d{1,4})$/);
    return m ? { from: Number(m[1]), to: Number(m[2]) } : null;
};

export const readFilters = (params: URLSearchParams): AdaptationFilters => {
    const tyyppi = params.get("tyyppi");
    const pohja = params.get("pohja");
    return {
        tyyppi: tyyppi === "elokuvat" || tyyppi === "tv" || tyyppi === "kuunnelmat" ? tyyppi : null,
        pohja: pohja === "kirjat" || pohja === "novellit" ? pohja : null,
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
    if (f.pohja) params.set("pohja", f.pohja);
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

// Tv-sarjat includes single episodes
const TYPE_KINDS: Record<NonNullable<AdaptationFilters["tyyppi"]>, AdaptationLine["kind"][]> =
    { elokuvat: ["film"], tv: ["tv", "ep"], kuunnelmat: ["rad"] };

const lineMatches = (line: AdaptationLine, f: AdaptationFilters) =>
    (!f.tyyppi || TYPE_KINDS[f.tyyppi].includes(line.kind))
    && (!f.ohjaaja || line.directors.some(d => has(d, f.ohjaaja.toLocaleLowerCase("fi"))))
    && (!f.sovitusvuosi || lineInYears(line, f.sovitusvuosi));

const authorMatches = (stored: string | null, q: string) => has(stored, q) || has(naturalName(stored), q);

/** Its authors and years for the filters: a series' works' authors and years; a story's own. */
const authorsAndYears = (item: AdaptationItem): [(string | null)[], (number | null)[]] => {
    if (item.owner_kind === "work") return [[item.author_str], [item.pubyear]];
    if (item.owner_kind === "story") return [item.authors, [item.pubyear]];
    return [item.authors, item.years];
};

/** Whether the item passes the work filters: a series by any of its works' authors, genres and years. */
const itemMatches = (item: AdaptationItem, f: AdaptationFilters, author: string) => {
    const [authors, years] = authorsAndYears(item);
    return (!f.pohja || (item.owner_kind === "story") === (f.pohja === "novellit"))
        && (!author || authors.some(a => authorMatches(a, author)))
        && (!f.genre || item.genres.some(g => g.abbr === f.genre))
        && (!f.teosvuosi || years.some(y => inRange(y, f.teosvuosi!)));
};

/** The items matching the work filters, each cut to its lines matching the line filters; items left with none drop out. */
export const filterItems = <T extends AdaptationItem>(items: T[], f: AdaptationFilters): T[] => {
    const author = f.kirjailija.trim().toLocaleLowerCase("fi");
    return items.flatMap(item => {
        if (!itemMatches(item, f, author)) return [];
        const lines = item.lines.filter(l => lineMatches(l, f));
        return lines.length ? [{ ...item, lines }] : [];
    });
};

export type WorkBlock = { kind: "work"; work: AdaptationWork; lines: AdaptationLine[] };
type BlockWork = { id: number; title: string; pubyear: number | null; cover?: AdaptationWork["cover"] };
/**
 * A book series with its adaptations. `works`: every work it covers (the counts); `based`: the books listed under "Perustuu
 * teoksiin:", only those sharing a film of their own (the shared-works block; a series item lists none, being based on the
 * series as a whole); `workCount`: a series item's works with its sub-series' ("kirjasarja · 8 teosta"), null for a
 * shared-works block; `cover`: the series item's, else the first listed book's that has one.
 */
export type SeriesBlock = {
    kind: "series"; series: { id: number; name: string }; lines: AdaptationLine[];
    works: BlockWork[]; based: BlockWork[]; workCount: number | null; cover: AdaptationWork["cover"]; genres: string[];
};
/** A short story with its adaptations and "Kokoelmissa:" (the collections containing it). */
export type StoryBlock = { kind: "story"; story: AdaptationStory; lines: AdaptationLine[] };
export type Block = WorkBlock | SeriesBlock | StoryBlock;
export type AuthorGroup = { sortKey: string; label: string; blocks: Block[] };

const fi = (a: string, b: string) => a.localeCompare(b, "fi");
const blockName = (b: Block) => (b.kind === "work" ? b.work.title : b.kind === "story" ? b.story.title : b.series.name);
const KIND_ORDER = { work: 0, story: 1, series: 2 } as const;
/** The heading an item goes under: a work's or story's authors as stored, a series' first author. */
const authorKey = (item: AdaptationItem) => (item.owner_kind === "bookseries" ? item.authors[0] : item.author_str) ?? "";

const abbrs = (genres: { abbr: string }[]) => [...new Set(genres.map(g => g.abbr))];

/**
 * Authors (as stored, "Herbert, Frank"), then works and series blocks in Finnish order. A book series item (it holds the
 * adaptation links itself) is a series block under its first author, counting every work of it and its sub-series. An
 * adaptation shared by two or more works of the same book series becomes one series block listing them (the series' own
 * block when it has one: the line is added to it), and leaves those works' own rows; a work left with no lines of its own
 * has no row. A story item is a story row among the works, by title.
 */
export const groupByAuthor = (items: AdaptationItem[]): AuthorGroup[] => {
    const byAuthor = new Map<string, AdaptationItem[]>();
    for (const item of items) {
        const key = authorKey(item);
        byAuthor.set(key, [...(byAuthor.get(key) ?? []), item]);
    }
    return [...byAuthor.entries()].sort(([a], [b]) => fi(a, b)).map(([sortKey, group]) => {
        const ws = group.filter((i): i is AdaptationWork => i.owner_kind === "work");
        // works of a series sharing an adaptation, by "series id|line key"
        const shared = new Map<string, AdaptationWork[]>();
        for (const w of ws) {
            if (!w.bookseries) continue;
            for (const l of w.lines) {
                const k = `${w.bookseries.id}|${l.key}`;
                shared.set(k, [...(shared.get(k) ?? []), w]);
            }
        }
        const seriesBlocks: SeriesBlock[] = group.flatMap(i => i.owner_kind !== "bookseries" ? [] : [{
            kind: "series" as const, series: { id: i.id, name: i.name }, lines: i.lines, works: i.works, based: [],
            workCount: i.works.length, cover: i.cover ?? null, genres: abbrs(i.genres),
        }]);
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
            const sharedLine = { ...sharedLines[0], links };
            // the series' own item is the block: the shared line and books join it
            const own = seriesBlocks.find(b => b.series.id === sws[0].bookseries!.id);
            if (own) {
                if (!own.lines.some(l => l.key === lineKey)) own.lines = [...own.lines, sharedLine];
                const byId = new Map(books.map(w => [w.id, w]));
                own.works = [...own.works.map(w => (byId.has(w.id) ? { ...w, cover: byId.get(w.id)!.cover } : w)),
                    ...books.filter(w => !own.works.some(x => x.id === w.id))];
                // the shared books have a film of their own: they are listed, with their links
                own.based = [...own.based, ...books.filter(w => !own.based.some(x => x.id === w.id))];
                own.cover ??= books.find(w => w.cover)?.cover ?? null;
                continue;
            }
            seriesBlocks.push({
                kind: "series", series: sws[0].bookseries!, lines: [sharedLine], works: books, based: books, workCount: null,
                cover: books.find(w => w.cover)?.cover ?? null, genres: abbrs(books.flatMap(w => w.genres)),
            });
        }
        const workBlocks: WorkBlock[] = ws.flatMap(w => {
            const lines = w.lines.filter(l => !(w.bookseries && taken.has(`${w.bookseries.id}|${l.key}`)));
            return lines.length ? [{ kind: "work" as const, work: w, lines }] : [];
        });
        const storyBlocks: StoryBlock[] = group.flatMap(i => i.owner_kind !== "story" ? [] : [{ kind: "story" as const, story: i, lines: i.lines }]);
        const blocks = [...workBlocks, ...storyBlocks, ...seriesBlocks].sort((a, b) => fi(blockName(a), blockName(b))
            || KIND_ORDER[a.kind] - KIND_ORDER[b.kind]);
        return { sortKey, label: naturalName(sortKey), blocks };
    });
};

/** Works and stories shown and adaptations, each adaptation once however many works share it. */
export const countLines = (groups: AuthorGroup[]) => {
    const workIds = new Set<number>();
    const storyIds = new Set<number>();
    const keys = new Set<string>();
    for (const g of groups) {
        for (const b of g.blocks) {
            if (b.kind === "work") workIds.add(b.work.id);
            else if (b.kind === "story") storyIds.add(b.story.id);
            else b.works.forEach(w => workIds.add(w.id));
            b.lines.forEach(l => keys.add(l.key));
        }
    }
    return { works: workIds.size, stories: storyIds.size, adaptations: keys.size };
};
