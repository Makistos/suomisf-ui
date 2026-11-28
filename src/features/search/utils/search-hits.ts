import { SEARCH_ITEM_TYPES, SearchItem, searchItemText } from "./search-items";

/** One hit from GET /api/searchhits: the old search's fields plus facts (search.md, backend step 1). */
export interface SearchHit extends SearchItem {
    score?: number;
    img?: string;
    year?: number | null;
    kind?: string | null;
    editors?: string;
    dob?: number | null;
    dod?: number | null;
}

export interface SearchHits {
    total: number;
    counts: Record<string, number>;
    hits: SearchHit[];
}

/** The menu's suggestions: the best hits, grouped; the results page asks for the most the API gives. */
export const SUGGESTION_LIMIT = 50;
export const RESULTS_LIMIT = 500;

export const hitKey = (h: SearchItem) => `${h.type}-${h.id}`;

const TYPE_ORDER = Object.keys(SEARCH_ITEM_TYPES);
const rank = (type: string) => (TYPE_ORDER.includes(type) ? TYPE_ORDER.indexOf(type) : TYPE_ORDER.length);

/** Hits grouped by type in today's order (decided), at most perType each, keeping the API's order within a group. */
export const groupSuggestions = <T extends SearchItem>(hits: T[], perType = 3) => {
    const groups = new Map<string, T[]>();
    for (const h of hits) groups.set(h.type, [...(groups.get(h.type) ?? []), h]);
    return [...groups.entries()]
        .sort(([a], [b]) => rank(a) - rank(b))
        .map(([type, items]) => ({ type, label: SEARCH_ITEM_TYPES[type]?.label ?? type, items: items.slice(0, perType) }));
};

/** "Parhaat osumat": the best-scoring hit of each type, best first, at most max cards. */
export const bestPerType = (hits: SearchHit[], max = 4) => {
    const best = new Map<string, SearchHit>();
    for (const h of hits) {
        const seen = best.get(h.type);
        if (!seen || (h.score ?? 0) > (seen.score ?? 0)) best.set(h.type, h);
    }
    return [...best.values()].sort((a, b) => (b.score ?? 0) - (a.score ?? 0)).slice(0, max);
};

export type HitOrder = "osuvuus" | "nimi" | "vuosi";

/** A type tab's order: score (the default), title, or year with the undated last. */
export const sortHits = (hits: SearchHit[], order: HitOrder) => {
    const copy = [...hits];
    if (order === "osuvuus") return copy.sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
    if (order === "nimi") return copy.sort((a, b) => a.header.localeCompare(b.header, "fi"));
    return copy.sort((a, b) => (a.year ?? 99999) - (b.year ?? 99999) || a.header.localeCompare(b.header, "fi"));
};

export interface Segment { text: string; match: boolean }

/**
 * The text cut into matching and other parts, for <mark>. Each word of the term matches case-insensitively anywhere,
 * so inflected forms ("aikakoneen") light up too. Parts, not HTML: nothing is injected.
 */
export const highlight = (text: string, term: string): Segment[] => {
    const words = term.trim().split(/\s+/).filter(w => w.length >= 2).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    if (!text || words.length === 0) return text ? [{ text, match: false }] : [];
    const re = new RegExp(`(${words.sort((a, b) => b.length - a.length).join("|")})`, "iu");
    // split with one capture group: every odd part is a match
    return text.split(re).map((part, i) => ({ text: part, match: i % 2 === 1 })).filter(seg => seg.text);
};

/** Keys of hits whose description repeats one shown earlier in the list (a shared blurb is shown once). */
export const repeatedDescriptions = (hits: SearchItem[]) => {
    const seen = new Set<string>();
    const repeated = new Set<string>();
    for (const h of hits) {
        const text = h.description ? searchItemText(h.description, 400) : "";
        if (!text) continue;
        if (seen.has(text)) repeated.add(hitKey(h)); else seen.add(text);
    }
    return repeated;
};

/** "Lindgren, Kari & Kalvas, Reijo (toim.)" for an anthology without an author. */
export const byline = (h: SearchHit) => h.author || (h.editors ? `${h.editors} (toim.)` : "");

/** The grey facts after a hit: its kind and year, or a person's years. */
export const hitFacts = (h: SearchHit) => {
    if (h.type === "person") return h.dob || h.dod ? `${h.dob ?? ""}–${h.dod ?? ""}` : "";
    return [h.kind, h.year].filter(Boolean).join(", ");
};

/** URL slugs of the type tabs (readable, Finnish). */
export const TYPE_SLUGS: Record<string, string> = {
    work: "teokset", edition: "painokset", shortstory: "novellit", person: "henkilot", magazine: "lehdet", issue: "numerot",
    publisher: "kustantajat", bookseries: "kirjasarjat", pubseries: "kustantajasarjat", tag: "asiasanat", award: "palkinnot",
};

export interface ResultsState { q: string; titles: boolean; type: string | null; order: HitOrder }

export const parseResultsState = (p: URLSearchParams): ResultsState => {
    const slug = p.get("tyyppi");
    const type = Object.keys(TYPE_SLUGS).find(t => TYPE_SLUGS[t] === slug) ?? null;
    const order = p.get("jarjestys");
    return { q: (p.get("q") ?? "").trim(), titles: p.get("titles") === "1", type, order: order === "nimi" || order === "vuosi" ? order : "osuvuus" };
};

/** The URL of a state: defaults are left out; the order belongs to a type tab. */
export const withResultsState = (p: URLSearchParams, s: Partial<ResultsState>) => {
    const next = { ...parseResultsState(p), ...s };
    const out = new URLSearchParams();
    if (next.q) out.set("q", next.q);
    if (next.titles) out.set("titles", "1");
    if (next.type) {
        out.set("tyyppi", TYPE_SLUGS[next.type]);
        if (next.order !== "osuvuus") out.set("jarjestys", next.order);
    }
    return out;
};
