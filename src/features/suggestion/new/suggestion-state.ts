/** Book suggestions' choices (suggestions.md), in the URL so a set of choices can be shared and survives a reload. */

// TagType ids in the database (select * from tagtype).
export const TAG_TYPE = { AIHE: 1, ALAGENRE: 2, TYYLI: 3, TOIMIJA: 4, PAIKKA: 5, AIKA: 6, LISTA: 7 } as const;

export type Length = "short" | "medium" | "long";
export interface Choices {
    genres: number[]; subgenres: number[]; styles: number[]; nationalities: number[]; decades: number[]; length: Length | null;
    awardOnly: boolean; ownedOnly: boolean; hideRead: boolean;
    subjects: number[]; locations: number[]; eras: number[]; actors: number[]; lists: number[];
}
export type ListKey = "genres" | "subgenres" | "styles" | "nationalities" | "decades" | "subjects" | "locations" | "eras" | "actors" | "lists";

export const NO_CHOICES: Choices = {
    genres: [], subgenres: [], styles: [], nationalities: [], decades: [], length: null, awardOnly: false, ownedOnly: false, hideRead: false,
    subjects: [], locations: [], eras: [], actors: [], lists: [],
};

/** URL names of the list choices, readable and Finnish. */
const LIST_PARAMS: Record<ListKey, string> = {
    genres: "genre", subgenres: "alagenre", styles: "tyyli", nationalities: "maa", decades: "vuosikymmen",
    subjects: "aihe", locations: "paikka", eras: "aika", actors: "toimija", lists: "lista",
};
export const LENGTHS: { value: Length; slug: string; label: string }[] = [
    { value: "short", slug: "lyhyt", label: "Lyhyt (alle 200 s.)" },
    { value: "medium", slug: "keski", label: "Keskipitkä (200–500 s.)" },
    { value: "long", slug: "pitka", label: "Pitkä (yli 500 s.)" },
];

const ids = (raw: string | null) => (raw ?? "").split(",").filter(s => s.trim() !== "").map(Number).filter(n => Number.isInteger(n) && n >= 0);

export const parseChoices = (p: URLSearchParams): Choices => {
    const c: Choices = { ...NO_CHOICES };
    for (const key of Object.keys(LIST_PARAMS) as ListKey[]) c[key] = [...new Set(ids(p.get(LIST_PARAMS[key])))];
    c.length = LENGTHS.find(l => l.slug === p.get("pituus"))?.value ?? null;
    c.awardOnly = p.get("palkitut") === "1";
    c.ownedOnly = p.get("omat") === "1";
    c.hideRead = p.get("luetut") === "piilota";
    return c;
};

export const choicesToParams = (c: Choices) => {
    const p = new URLSearchParams();
    for (const key of Object.keys(LIST_PARAMS) as ListKey[]) if (c[key].length) p.set(LIST_PARAMS[key], c[key].join(","));
    if (c.length) p.set("pituus", LENGTHS.find(l => l.value === c.length)!.slug);
    if (c.awardOnly) p.set("palkitut", "1");
    if (c.ownedOnly) p.set("omat", "1");
    if (c.hideRead) p.set("luetut", "piilota");
    return p;
};

export const choiceCount = (c: Choices) =>
    (Object.keys(LIST_PARAMS) as ListKey[]).reduce((n, k) => n + c[k].length, 0) + (c.length ? 1 : 0) + (c.awardOnly ? 1 : 0)
    + (c.ownedOnly ? 1 : 0) + (c.hideRead ? 1 : 0);

export const SUGGESTIONS = 10;

/** The body of POST /api/searchworks; the user's own filters only for a logged-in user. AND across groups, OR within one. */
export const searchBody = (c: Choices, userId: number | null, extra: Record<string, unknown> = {}) => {
    const body: Record<string, unknown> = { ...extra };
    if (c.genres.length) body.genre = c.genres;
    if (c.nationalities.length) body.nationality = c.nationalities;
    if (c.decades.length) body.decades = c.decades;
    if (c.length) body.length = c.length;
    if (c.awardOnly) body.award_only = true;
    if (userId && c.ownedOnly) { body.owned = true; body.user_id = userId; }
    if (userId && c.hideRead) { body.read = false; body.user_id = userId; }
    const groups = [c.subgenres, c.styles, c.subjects, c.locations, c.eras, c.actors, c.lists].filter(g => g.length);
    if (groups.length) body.tag_groups = groups;
    return body;
};

export interface Option { value: number; label: string; count?: number }

/**
 * The chips a picker shows: the chosen ones first, then the rest by count (most works first) or in the given order, filtered by a
 * name search, at most `limit` unchosen ones; options without matches left out unless chosen.
 */
export const pickerOptions = (options: Option[], chosen: number[], query: string, limit: number, available?: (v: number) => boolean) => {
    const q = query.trim().toLocaleLowerCase("fi");
    const picked = chosen.map(v => options.find(o => o.value === v)).filter((o): o is Option => !!o);
    const rest = options
        .filter(o => !chosen.includes(o.value) && (!available || available(o.value)) && (!q || o.label.toLocaleLowerCase("fi").includes(q)));
    const sorted = rest.some(o => o.count !== undefined) ? [...rest].sort((a, b) => (b.count ?? 0) - (a.count ?? 0)) : rest;
    return { picked, shown: sorted.slice(0, limit), more: Math.max(0, sorted.length - limit) };
};

/** Decades from the current one down to the 1900s, and "ennen 1900" (0 on the server). */
export const decadeOptions = (year: number): Option[] => {
    const out: Option[] = [];
    for (let d = Math.floor(year / 10) * 10; d >= 1900; d -= 10) out.push({ value: d, label: `${d}-luku` });
    out.push({ value: 0, label: "ennen 1900" });
    return out;
};

export const toggle = (list: number[], v: number) => (list.includes(v) ? list.filter(x => x !== v) : [...list, v]);
