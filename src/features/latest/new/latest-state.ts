// The new latest additions and changes pages' state and helpers (latest-changes.md).
// /latest?tyyppi=painokset     /changes?haku=dune&tyyppi=teokset&toiminto=lisatty&alkaen=2026-11-10

export type LatestTab = "teokset" | "painokset" | "novellit" | "henkilot" | "kannet";
export const LATEST_TABS: { tab: LatestTab; label: string }[] = [
    { tab: "teokset", label: "Teokset" }, { tab: "painokset", label: "Painokset" }, { tab: "novellit", label: "Novellit" },
    { tab: "henkilot", label: "Henkilöt" }, { tab: "kannet", label: "Kannet" },
];
export const PAGE = 20;

export const parseLatestTab = (p: URLSearchParams): LatestTab => {
    const t = p.get("tyyppi");
    return LATEST_TABS.some(x => x.tab === t) ? (t as LatestTab) : "teokset";
};

export const CHANGE_TYPES = [
    { slug: "teokset", label: "Teokset", api: "Teos" }, { slug: "painokset", label: "Painokset", api: "Painos" },
    { slug: "asiasanat", label: "Asiasanat", api: "Asiasana" }, { slug: "henkilot", label: "Henkilöt", api: "Henkilö" },
    { slug: "muut", label: "Muut", api: "muut" },
] as const;
export type ChangeType = typeof CHANGE_TYPES[number]["slug"];
export const CHANGE_ACTIONS = [
    { slug: "lisatty", label: "Lisätty" }, { slug: "muutettu", label: "Muutettu" }, { slug: "poistettu", label: "Poistettu" },
] as const;
export type ChangeAction = typeof CHANGE_ACTIONS[number]["slug"];

export interface ChangesState { haku: string; tyyppi: ChangeType[]; toiminto: ChangeAction | null; kayttaja: number | null; alkaen: string | null }

export const parseChangesState = (p: URLSearchParams): ChangesState => {
    const action = p.get("toiminto");
    const user = p.get("kayttaja");
    const day = p.get("alkaen");
    return {
        haku: p.get("haku")?.trim() ?? "",
        tyyppi: (p.get("tyyppi") ?? "").split(",").filter((t): t is ChangeType => CHANGE_TYPES.some(x => x.slug === t)),
        toiminto: CHANGE_ACTIONS.some(a => a.slug === action) ? (action as ChangeAction) : null,
        kayttaja: user && /^\d+$/.test(user) ? Number(user) : null,
        alkaen: day && /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : null,
    };
};

/** A filter change starts the feed from the newest day again. */
export const withChangesState = (params: URLSearchParams, changes: Partial<ChangesState>) => {
    const s = { ...parseChangesState(params), ...changes };
    if (!("alkaen" in changes)) s.alkaen = null;
    const p = new URLSearchParams();
    if (s.haku) p.set("haku", s.haku);
    if (s.tyyppi.length) p.set("tyyppi", s.tyyppi.join(","));
    if (s.toiminto) p.set("toiminto", s.toiminto);
    if (s.kayttaja !== null) p.set("kayttaja", String(s.kayttaja));
    if (s.alkaen) p.set("alkaen", s.alkaen);
    return p;
};

const nextDay = (iso: string) => {
    const d = new Date(`${iso}T12:00:00`);
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
};

/** GET /api/changefeed parameters: the filters, and the day to start before (a chosen day, or "Vanhemmat muutokset"). */
export const feedQuery = (s: ChangesState, before: string | null) => {
    const q = new URLSearchParams();
    if (s.haku) q.set("q", s.haku);
    if (s.tyyppi.length) q.set("type", s.tyyppi.map(t => CHANGE_TYPES.find(x => x.slug === t)!.api).join(","));
    if (s.toiminto) q.set("action", s.toiminto);
    if (s.kayttaja !== null) q.set("userid", String(s.kayttaja));
    const start = before ?? (s.alkaen ? nextDay(s.alkaen) : null);
    if (start) q.set("before", start);
    return q.toString();
};

/** A bar for every day of the period, newest first; days without changes are zero (latest-changes.md: busy days stand out). */
export const dayBars = (perDay: { date: string; count: number }[], today: Date, days = 31) => {
    const counts = new Map(perDay.map(d => [d.date, d.count]));
    const bars: { date: string; count: number }[] = [];
    const d = new Date(today);
    d.setHours(12, 0, 0, 0);
    for (let i = 0; i < days; i++) {
        const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        bars.push({ date: iso, count: counts.get(iso) ?? 0 });
        d.setDate(d.getDate() - 1);
    }
    return bars;
};

const PATHS: Record<string, string> = {
    Teos: "works", Painos: "editions", Novelli: "shorts", Henkilö: "people", Asiasana: "tags", Kustantaja: "publishers",
    Kirjasarja: "bookseries", Lehti: "magazines", Irtonumero: "issues", Palkinto: "awards",
};
/** The changed object's page; none for a deleted object or a kind without a page. */
export const objectLink = (table: string, id: number | null, action: string) =>
    action === "Poisto" || !id || !PATHS[table] ? null : `/${PATHS[table]}/${id}`;

const ACTION_LABELS: Record<string, string> = { Uusi: "Lisätty", Päivitys: "Muutettu", Poisto: "Poistettu", Tyyppi: "Muutettu" };
export const actionLabel = (action: string) => ACTION_LABELS[action] ?? action;
