// The new profile, user list and admin pages' state and helpers (users-admin.md).
// /users/2?nakyma=luetut&mielipide=pidin     /users?haku=mep&rajaus=yllapitajat     /admin?tyokalu=asiasanaparit

export type Tab = "kokoelma" | "muistilista" | "luetut" | "tilastot";
export const TABS: { tab: Tab; label: string; list?: "owned" | "wishlist" | "read" }[] = [
    { tab: "kokoelma", label: "Kokoelma", list: "owned" },
    { tab: "muistilista", label: "Muistilista", list: "wishlist" },
    { tab: "luetut", label: "Luetut", list: "read" },
    { tab: "tilastot", label: "Tilastot" },
];
export type Sort = "kirjoittaja" | "nimi" | "vuosi" | "uusin" | "kunto";
export const SORTS: { value: Sort; label: string; api: string; owned?: boolean }[] = [
    { value: "kirjoittaja", label: "Kirjoittaja", api: "author" }, { value: "nimi", label: "Nimi", api: "title" },
    { value: "vuosi", label: "Vanhimmat ensin", api: "year" }, { value: "uusin", label: "Uusimmat ensin", api: "newest" },
    { value: "kunto", label: "Paras kunto ensin", api: "condition", owned: true },
];
export type Opinion = "pidin" | "ok" | "enpitanyt" | "ei";
export const OPINIONS: { value: Opinion; label: string; api: string }[] = [
    { value: "pidin", label: "Pidin", api: "1" }, { value: "ok", label: "Ihan ok", api: "0" },
    { value: "enpitanyt", label: "En pitänyt", api: "-1" }, { value: "ei", label: "Ei arviota", api: "none" },
];
export const CONDITIONS = [5, 4, 3, 2, 1];
export const ROWS = [25, 50] as const;

/** Tilastot of the owned editions or of the works marked read (?tilasto=luetut). */
export type StatsList = "kokoelma" | "luetut";
export interface ProfileState {
    nakyma: Tab; haku: string; jarjestys: Sort; kunto: number[]; mielipide: Opinion | null; sivu: number; riveja: number; tilasto: StatsList;
}
const DEFAULTS: ProfileState = { nakyma: "kokoelma", haku: "", jarjestys: "kirjoittaja", kunto: [], mielipide: null, sivu: 1, riveja: 25, tilasto: "kokoelma" };

const positive = (v: string | null) => (v && /^\d+$/.test(v) && Number(v) > 0 ? Number(v) : null);

export const parseProfileState = (p: URLSearchParams): ProfileState => {
    const tab = p.get("nakyma");
    const sort = p.get("jarjestys");
    const op = p.get("mielipide");
    const rows = Number(p.get("riveja"));
    return {
        nakyma: TABS.some(t => t.tab === tab) ? (tab as Tab) : "kokoelma",
        haku: p.get("haku")?.trim() ?? "",
        jarjestys: SORTS.some(s => s.value === sort) ? (sort as Sort) : "kirjoittaja",
        kunto: (p.get("kunto") ?? "").split(",").map(Number).filter(c => CONDITIONS.includes(c)),
        mielipide: OPINIONS.some(o => o.value === op) ? (op as Opinion) : null,
        sivu: positive(p.get("sivu")) ?? 1,
        riveja: (ROWS as readonly number[]).includes(rows) ? rows : DEFAULTS.riveja,
        tilasto: p.get("tilasto") === "luetut" ? "luetut" : "kokoelma",
    };
};

/** Defaults left out; a filter or tab change goes back to page 1; a new tab starts with its own filters. */
export const withProfileState = (params: URLSearchParams, changes: Partial<ProfileState>) => {
    const old = parseProfileState(params);
    const s = { ...old, ...changes };
    if ("nakyma" in changes && changes.nakyma !== old.nakyma) Object.assign(s, { haku: "", kunto: [], mielipide: null, jarjestys: "kirjoittaja", tilasto: "kokoelma", ...changes });
    if (!("sivu" in changes) && ["nakyma", "haku", "kunto", "mielipide", "jarjestys", "riveja"].some(k => k in changes)) s.sivu = 1;
    const p = new URLSearchParams();
    if (s.nakyma !== DEFAULTS.nakyma) p.set("nakyma", s.nakyma);
    if (s.haku) p.set("haku", s.haku);
    if (s.jarjestys !== DEFAULTS.jarjestys) p.set("jarjestys", s.jarjestys);
    if (s.kunto.length) p.set("kunto", s.kunto.join(","));
    if (s.mielipide) p.set("mielipide", s.mielipide);
    if (s.sivu > 1) p.set("sivu", String(s.sivu));
    if (s.riveja !== DEFAULTS.riveja) p.set("riveja", String(s.riveja));
    if (s.nakyma === "tilastot" && s.tilasto !== DEFAULTS.tilasto) p.set("tilasto", s.tilasto);
    return p;
};

/** GET /api/users/:id/books parameters for the tab. */
export const booksQuery = (s: ProfileState) => {
    const list = TABS.find(t => t.tab === s.nakyma)?.list ?? "owned";
    const q = new URLSearchParams({ list, sort: SORTS.find(x => x.value === s.jarjestys)!.api, page: String(s.sivu), rows: String(s.riveja) });
    if (s.haku) q.set("q", s.haku);
    if (list === "owned" && s.kunto.length) q.set("condition", s.kunto.join(","));
    if (list === "read" && s.mielipide) q.set("opinion", OPINIONS.find(o => o.value === s.mielipide)!.api);
    return q.toString();
};

/** "2. laitos, 9. painos", written out (users-admin.md: the codes "L" and "P" in the column headers). */
export const printing = (version: number | null, editionnum: number | null) => {
    const v = (version ?? 1) > 1 ? `${version}. laitos` : "";
    const p = editionnum === null ? "" : !v || editionnum !== 1 ? `${editionnum}. painos` : "";
    return [v, p].filter(Boolean).join(", ");
};

export interface UserRow { id: number; name: string; is_admin: boolean; owned: number; wishlist: number; read: number }
export const userRows = (users: UserRow[]) => users;
export type UserFilter = "kaikki" | "yllapitajat" | "kokoelma";

/** By collection size, then name; filtered by name, admins or a catalogued collection. */
export const sortUsers = (rows: UserRow[], query: string, filter: UserFilter) => {
    const q = query.trim().toLocaleLowerCase("fi");
    return rows
        .filter(u => (!q || u.name.toLocaleLowerCase("fi").includes(q))
            && (filter !== "yllapitajat" || u.is_admin) && (filter !== "kokoelma" || u.owned > 0))
        .sort((a, b) => b.owned - a.owned || b.wishlist + b.read - (a.wishlist + a.read) || a.name.localeCompare(b.name, "fi"));
};

/** The publisher bars: all genres, or the editions in one genre (a book counts in each of its genres), biggest first. */
export const publisherBars = <P extends { id?: number; name: string; count: number; genres?: Record<string, number> }>(publishers: P[], genre: string | null) =>
    publishers
        .map(p => ({ ...p, count: genre ? p.genres?.[genre] ?? 0 : p.count }))
        .filter(p => p.count > 0)
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "fi"));
