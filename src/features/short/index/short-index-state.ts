// The new short story index's URL state (short-index.md: /shortstoryindex?henkilo=sinisalo&rooli=kirjoittaja&tyyppi=novelli).

export const ROLES = [
    { slug: "kirjoittaja", id: 1, label: "Kirjoittaja" },
    { slug: "suomentaja", id: 2, label: "Suomentaja" },
    { slug: "esiintyy", id: 6, label: "Esiintyy" },
] as const;
export type RoleSlug = typeof ROLES[number]["slug"];

export const TYPES = [
    { slug: "novelli", id: 1, label: "Novelli" }, { slug: "pitka-novelli", id: 2, label: "Pitkä novelli" },
    { slug: "pienoisromaani", id: 3, label: "Pienoisromaani" }, { slug: "raapale", id: 5, label: "Raapale" },
    { slug: "runo", id: 4, label: "Runo" }, { slug: "filk-laulu", id: 6, label: "Filk-laulu" },
    { slug: "artikkeli", id: 7, label: "Artikkeli" }, { slug: "esipuhe", id: 8, label: "Esipuhe" },
    { slug: "jalkisanat", id: 9, label: "Jälkisanat" },
] as const;
export type TypeSlug = typeof TYPES[number]["slug"];

/** Each type's count word, one and many. */
const TYPE_WORDS: Record<TypeSlug, [string, string]> = {
    "novelli": ["novelli", "novellia"], "pitka-novelli": ["pitkä novelli", "pitkää novellia"],
    "pienoisromaani": ["pienoisromaani", "pienoisromaania"], "raapale": ["raapale", "raapaletta"], "runo": ["runo", "runoa"],
    "filk-laulu": ["filk-laulu", "filk-laulua"], "artikkeli": ["artikkeli", "artikkelia"], "esipuhe": ["esipuhe", "esipuhetta"],
    "jalkisanat": ["jälkisanat", "jälkisanaa"],
};

/** "12 345 novellia ja artikkelia" with every type shown, "57 runoa" with one picked, "9 tekstiä" with several. */
export const countText = (total: number, types: TypeSlug[]) => {
    const [one, many] = types.length === 0 ? ["novelli tai artikkeli", "novellia ja artikkelia"]
        : types.length === 1 ? TYPE_WORDS[types[0]] : ["teksti", "tekstiä"];
    return `${total.toLocaleString("fi-FI").replace(/\s/g, " ")} ${total === 1 ? one : many}`;
};

export type Sort = "nimi" | "kirjoittaja" | "vuosi" | "uusin";
export const SORTS: { value: Sort; label: string; api: string }[] = [
    { value: "nimi", label: "Nimi", api: "title" }, { value: "kirjoittaja", label: "Kirjoittaja", api: "author" },
    { value: "vuosi", label: "Vanhimmat ensin", api: "year" }, { value: "uusin", label: "Uusimmat ensin", api: "newest" },
];
export const ROWS = [25, 50] as const;

export interface YearRange { from: number | null; to: number | null }
export interface ShortState {
    henkilo: string; rooli: RoleSlug | null; nimi: string; alkunimi: string; vuodet: YearRange | null; lehti: number | null;
    /** The writer's country id. */
    kansallisuus: number | null;
    tyyppi: TypeSlug[]; palkitut: boolean; jarjestys: Sort; ryhmittely: boolean; sivu: number; riveja: number;
}
const DEFAULTS: ShortState = {
    henkilo: "", rooli: null, nimi: "", alkunimi: "", vuodet: null, lehti: null, kansallisuus: null, tyyppi: [], palkitut: false,
    jarjestys: "nimi", ryhmittely: false, sivu: 1, riveja: 50,
};
const FILTERS: (keyof ShortState)[] = ["henkilo", "rooli", "nimi", "alkunimi", "vuodet", "lehti", "kansallisuus", "tyyppi", "palkitut"];

const positive = (v: string | null) => (v && /^\d+$/.test(v) && Number(v) > 0 ? Number(v) : null);
const parseRange = (v: string | null): YearRange | null => {
    const m = v?.match(/^(\d{1,4})?-(\d{1,4})?$/);
    if (!m || (!m[1] && !m[2])) return null;
    return { from: m[1] ? Number(m[1]) : null, to: m[2] ? Number(m[2]) : null };
};

export const parseShortState = (p: URLSearchParams): ShortState => {
    const role = p.get("rooli");
    const sort = p.get("jarjestys");
    const rows = Number(p.get("riveja"));
    return {
        henkilo: p.get("henkilo")?.trim() ?? "",
        rooli: ROLES.some(r => r.slug === role) ? (role as RoleSlug) : null,
        nimi: p.get("nimi")?.trim() ?? "",
        alkunimi: p.get("alkunimi")?.trim() ?? "",
        vuodet: parseRange(p.get("vuodet")),
        lehti: positive(p.get("lehti")),
        kansallisuus: positive(p.get("kansallisuus")),
        tyyppi: (p.get("tyyppi") ?? "").split(",").filter((t): t is TypeSlug => TYPES.some(x => x.slug === t)),
        palkitut: p.get("palkitut") === "1",
        jarjestys: SORTS.some(s => s.value === sort) ? (sort as Sort) : "nimi",
        ryhmittely: p.get("ryhmittely") === "1",
        sivu: positive(p.get("sivu")) ?? 1,
        riveja: (ROWS as readonly number[]).includes(rows) ? rows : DEFAULTS.riveja,
    };
};

export const hasFilters = (s: ShortState) => FILTERS.some(k => JSON.stringify(s[k]) !== JSON.stringify(DEFAULTS[k]));

/** A copy of the params with the changes; defaults left out; a new search starts from page 1. */
export const withShortState = (params: URLSearchParams, changes: Partial<ShortState>) => {
    const s = { ...parseShortState(params), ...changes };
    if (FILTERS.some(k => k in changes) && !("sivu" in changes)) s.sivu = 1;
    const p = new URLSearchParams();
    if (s.henkilo) p.set("henkilo", s.henkilo);
    if (s.rooli) p.set("rooli", s.rooli);
    if (s.nimi) p.set("nimi", s.nimi);
    if (s.alkunimi) p.set("alkunimi", s.alkunimi);
    if (s.vuodet && (s.vuodet.from !== null || s.vuodet.to !== null)) p.set("vuodet", `${s.vuodet.from ?? ""}-${s.vuodet.to ?? ""}`);
    if (s.lehti !== null) p.set("lehti", String(s.lehti));
    if (s.kansallisuus !== null) p.set("kansallisuus", String(s.kansallisuus));
    if (s.tyyppi.length) p.set("tyyppi", s.tyyppi.join(","));
    if (s.palkitut) p.set("palkitut", "1");
    if (s.jarjestys !== "nimi") p.set("jarjestys", s.jarjestys);
    if (s.ryhmittely) p.set("ryhmittely", "1");
    if (s.sivu > 1) p.set("sivu", String(s.sivu));
    if (s.riveja !== DEFAULTS.riveja) p.set("riveja", String(s.riveja));
    return p;
};

/** GET /api/shortindex parameters for the state. */
export const apiQuery = (s: ShortState) => {
    const q = new URLSearchParams();
    const add = (k: string, v: string | number | null | undefined) => { if (v !== null && v !== undefined && v !== "") q.set(k, String(v)); };
    add("person", s.henkilo);
    add("role", ROLES.find(r => r.slug === s.rooli)?.id);
    add("title", s.nimi);
    add("orig_title", s.alkunimi);
    add("year_min", s.vuodet?.from);
    add("year_max", s.vuodet?.to);
    add("magazine", s.lehti);
    add("nationality", s.kansallisuus);
    add("type", s.tyyppi.map(t => TYPES.find(x => x.slug === t)!.id).join(","));
    if (s.palkitut) q.set("awarded", "1");
    q.set("sort", SORTS.find(x => x.value === s.jarjestys)!.api);
    q.set("page", String(s.sivu));
    q.set("rows", String(s.riveja));
    return q.toString();
};

/**
 * Why a story is in a person search when the person didn't write it (short-index.md: "Sinisalo: muu rooli"), naming the role
 * when it is one the search offers; nothing when they wrote it.
 */
export const otherRole = (matched: number[], person: string) => {
    if (matched.length === 0 || matched.includes(1)) return null;
    const role = matched.includes(2) ? "suomentaja" : matched.includes(6) ? "esiintyy" : "muu rooli";
    return `${person}: ${role}`;
};
