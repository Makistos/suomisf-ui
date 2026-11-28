// The new people list's URL state, all of it readable (people-list.md: "/people?rooli=kaantaja&kirjain=a&jarjestys=-syntynyt&sivu=2").

export const ROLE_FILTERS = [
    { slug: "kirjoittajat", id: 1, label: "Kirjoittajat" },
    { slug: "kaantajat", id: 2, label: "Kääntäjät" },
    { slug: "toimittajat", id: 3, label: "Toimittajat" },
    { slug: "kansitaiteilijat", id: 4, label: "Kansitaiteilijat" },
    { slug: "kuvittajat", id: 5, label: "Kuvittajat" },
] as const;
export type RoleSlug = typeof ROLE_FILTERS[number]["slug"];
const ROLE_NAMES: Record<number, string> = { 1: "kirjoittaja", 2: "kääntäjä", 3: "toimittaja", 4: "kansitaiteilija", 5: "kuvittaja" };

export type CountKey = "works" | "stories" | "translations" | "edited" | "covers" | "illustrations";
export const COUNT_COLUMNS: { key: CountKey; sort: Sort; label: string; one: string; many: string }[] = [
    { key: "works", sort: "teoksia", label: "Teoksia", one: "teos", many: "teosta" },
    { key: "stories", sort: "novelleja", label: "Novelleja", one: "novelli", many: "novellia" },
    { key: "translations", sort: "kaannoksia", label: "Käännöksiä", one: "käännös", many: "käännöstä" },
    { key: "edited", sort: "toimitettuja", label: "Toimitettuja", one: "toimitettu", many: "toimitettua" },
    { key: "covers", sort: "kansia", label: "Kansia", one: "kansi", many: "kantta" },
    { key: "illustrations", sort: "kuvitettuja", label: "Kuvitettuja", one: "kuvitettu", many: "kuvitettua" },
];
const ROLE_COUNTS: Record<RoleSlug, CountKey[]> = {
    kirjoittajat: ["works", "stories"], kaantajat: ["translations"], toimittajat: ["edited"], kansitaiteilijat: ["covers"], kuvittajat: ["illustrations"],
};
/** The count columns follow the role filter; without one, works and stories (owner, 2026-11-22). */
export const countColumns = (role: RoleSlug | null) =>
    (role ? ROLE_COUNTS[role] : ["works", "stories"] as CountKey[]).map(k => COUNT_COLUMNS.find(c => c.key === k)!);

export type Sort = "nimi" | "syntynyt" | "kuollut" | "kansallisuus" | "teoksia" | "novelleja" | "kaannoksia" | "toimitettuja" | "kansia" | "kuvitettuja";
const API_SORT: Record<Sort, string> = {
    nimi: "name", syntynyt: "born", kuollut: "died", kansallisuus: "nationality", teoksia: "works", novelleja: "stories",
    kaannoksia: "translations", toimitettuja: "edited", kansia: "covers", kuvitettuja: "illustrations",
};
/** A first click on a count sorts the biggest first; names, years and countries from the start. */
export const startsDescending = (s: Sort) => COUNT_COLUMNS.some(c => c.sort === s);
export const ROWS = [50, 100, 200] as const;
export const LETTERS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ"];

export interface YearRange { from: number | null; to: number | null }
export interface PeopleState {
    haku: string;
    kirjain: string | null;
    rooli: RoleSlug | null;
    kansallisuus: number | null;
    syntynyt: YearRange | null;
    jarjestys: Sort;
    laskeva: boolean;
    sivu: number;
    riveja: number;
}
const DEFAULTS: PeopleState = { haku: "", kirjain: null, rooli: null, kansallisuus: null, syntynyt: null, jarjestys: "nimi", laskeva: false, sivu: 1, riveja: 50 };
const FILTERS: (keyof PeopleState)[] = ["haku", "kirjain", "rooli", "kansallisuus", "syntynyt"];

const positive = (v: string | null) => (v && /^\d+$/.test(v) && Number(v) > 0 ? Number(v) : null);
const parseRange = (v: string | null): YearRange | null => {
    const m = v?.match(/^(\d{1,4})?-(\d{1,4})?$/);
    if (!m || (!m[1] && !m[2])) return null;
    return { from: m[1] ? Number(m[1]) : null, to: m[2] ? Number(m[2]) : null };
};

export const parsePeopleState = (p: URLSearchParams): PeopleState => {
    const sort = (p.get("jarjestys") ?? "").replace(/^-/, "");
    const known = sort in API_SORT;
    const letter = p.get("kirjain")?.toUpperCase() ?? "";
    const role = p.get("rooli");
    const rows = Number(p.get("riveja"));
    return {
        haku: p.get("haku")?.trim() ?? "",
        kirjain: LETTERS.includes(letter) ? letter : null,
        rooli: ROLE_FILTERS.some(r => r.slug === role) ? (role as RoleSlug) : null,
        kansallisuus: positive(p.get("kansallisuus")),
        syntynyt: parseRange(p.get("syntynyt")),
        jarjestys: known ? (sort as Sort) : "nimi",
        laskeva: known && (p.get("jarjestys") ?? "").startsWith("-"),
        sivu: positive(p.get("sivu")) ?? 1,
        riveja: (ROWS as readonly number[]).includes(rows) ? rows : DEFAULTS.riveja,
    };
};

/** A copy of the params with the changes; defaults left out; a new search starts from page 1. */
export const withPeopleState = (params: URLSearchParams, changes: Partial<PeopleState>) => {
    const s = { ...parsePeopleState(params), ...changes };
    if (FILTERS.some(k => k in changes) && !("sivu" in changes)) s.sivu = 1;
    const p = new URLSearchParams();
    if (s.haku) p.set("haku", s.haku);
    if (s.kirjain) p.set("kirjain", s.kirjain);
    if (s.rooli) p.set("rooli", s.rooli);
    if (s.kansallisuus !== null) p.set("kansallisuus", String(s.kansallisuus));
    if (s.syntynyt && (s.syntynyt.from !== null || s.syntynyt.to !== null)) p.set("syntynyt", `${s.syntynyt.from ?? ""}-${s.syntynyt.to ?? ""}`);
    if (s.jarjestys !== "nimi" || s.laskeva) p.set("jarjestys", `${s.laskeva ? "-" : ""}${s.jarjestys}`);
    if (s.sivu > 1) p.set("sivu", String(s.sivu));
    if (s.riveja !== DEFAULTS.riveja) p.set("riveja", String(s.riveja));
    return p;
};

export const hasFilters = (s: PeopleState) => FILTERS.some(k => JSON.stringify(s[k]) !== JSON.stringify(DEFAULTS[k]));

/** GET /api/peopleindex parameters; unnamed records only for admins (people-list.md). */
export const apiQuery = (s: PeopleState, admin: boolean) => {
    const q = new URLSearchParams();
    const add = (k: string, v: string | number | null | undefined) => { if (v !== null && v !== undefined && v !== "") q.set(k, String(v)); };
    add("q", s.haku);
    add("initial", s.kirjain);
    add("role", ROLE_FILTERS.find(r => r.slug === s.rooli)?.id);
    add("nationality", s.kansallisuus);
    add("born_min", s.syntynyt?.from);
    add("born_max", s.syntynyt?.to);
    if (admin) q.set("unnamed", "1");
    q.set("sort", API_SORT[s.jarjestys]);
    q.set("dir", s.laskeva ? "desc" : "asc");
    q.set("page", String(s.sivu));
    q.set("rows", String(s.riveja));
    return q.toString();
};

/** "1922–1995", "1990–" for the living, "?–1950" when only the death is known. */
export const lifeYears = (dob: number | null, dod: number | null) =>
    dob === null && dod === null ? "" : dod === null ? `${dob}–` : `${dob ?? "?"}–${dod}`;

/** "Kirjoittaja, kääntäjä, kansitaiteilija": text, not chips (identity style). */
export const roleNames = (roles: number[]) => {
    const names = [...roles].sort((a, b) => a - b).map(r => ROLE_NAMES[r]).filter(Boolean);
    return names.length ? names[0][0].toUpperCase() + names.join(", ").slice(1) : "";
};
