import "./user-new.css";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getApiContent } from "@services/user-service";
import { getCurrenUser } from "@services/auth-service";
import { getGenreColors } from "@features/genre/utils/genre-colors";
import { LoadError } from "@components/load-error";
import { CollectionStatsDialog } from "../components/collection-stats-dialog";
import type { CollectionComposition, GenreData } from "../components/user-collection-charts";
import {
    booksQuery, CONDITIONS, decadeBars, OPINIONS, parseProfileState, printing, ProfileState, ROWS, SORTS, TABS, withProfileState,
} from "./user-state";

interface Book {
    edition_id: number; work_id: number; title: string; author_str: string | null; pubyear: number | null; version: number | null;
    editionnum: number | null; publisher_id: number | null; publisher_name: string | null; condition_name: string; value: number;
    description: string | null; best_price: number | null; match_quality: string | null; has_linked_products: boolean;
}
interface ReadWork { work_id: number; title: string; author_str: string | null; pubyear: number | null; opinion: number | null; description: string | null }
interface BooksPage { total: number; page: number; rows: number; list: string; counts: { owned: number; wishlist: number; read: number }; books: (Book & ReadWork)[] }
interface ValueStats { total_owned: number; priced_count: number; total_value: number }

const n = (v: number) => v.toLocaleString("fi-FI").replace(/\s/g, " ");
const euros = (v: number) => `${v.toLocaleString("fi-FI", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
const fetchJson = async <T,>(url: string): Promise<T> => (await getApiContent(url, getCurrenUser())).data;
const plural = (v: number, one: string, many: string) => `${n(v)} ${v === 1 ? one : many}`;
/** "Le Guin, Ursula K. & Halme, Jukka" → "Ursula K. Le Guin & Jukka Halme" (natural order, users-admin.md) */
const natural = (s: string | null) => (s ?? "").split(" & ").map(p => (p.includes(", ") ? p.split(", ").reverse().join(" ") : p)).join(" & ");
// the price's match quality in words, not colour alone (users-admin.md: the colours weren't explained)
const QUALITY: Record<string, string> = { Perfect: "täsmälleen sama painos", Good: "hyvä vastine", Decent: "kohtalainen vastine", Poor: "heikko vastine" };
const OPINION_LABEL: Record<string, string> = { "1": "Pidin", "0": "Ihan ok", "-1": "En pitänyt" };

/** The whole list for the owner's CSV, from the current page's endpoints. */
const exportCsv = async (userId: string, list: string) => {
    const url = list === "read" ? `works/read/${userId}` : list === "wishlist" ? `editions/wishlist/${userId}` : `editions/owned/${userId}`;
    const rows: Record<string, unknown>[] = await fetchJson(url);
    const cols = list === "read" ? ["author_str", "title", "pubyear", "opinion", "description"]
        : ["author_str", "title", "publisher_name", "pubyear", "version", "editionnum", "condition_name", "best_price", "description"];
    const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [cols.join(";"), ...rows.map(r => cols.map(c => cell(r[c])).join(";"))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = `${list}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
};

const Bars = ({ title, note, items, colours }: { title: string; note: string; items: { key: string; label: string; count: number }[]; colours?: boolean }) => {
    if (items.length === 0) return null;
    const most = Math.max(...items.map(i => i.count));
    return (
        <div>
            <h3>{title}</h3>
            <p className="usr-snote">{note}</p>
            {items.map(i => (
                <div className="usr-bar" key={i.key}>
                    <span>{i.label}</span>
                    <span className="usr-track" aria-hidden="true"><i style={{ width: `${(i.count / most) * 100}%`, ...(colours ? { background: getGenreColors([i.key])[0] ?? "#6C757D" } : {}) }} /></span>
                    <b>{n(i.count)}</b>
                </div>
            ))}
        </div>
    );
};

const Stats = ({ userId, onValue }: { userId: string; onValue: () => void }) => {
    const genres = useQuery<GenreData[]>({ queryKey: ["user", userId, "stats", "genres"], queryFn: () => fetchJson(`users/${userId}/stats/genres`) });
    const comp = useQuery<CollectionComposition & ValueStats>({ queryKey: ["user", userId, "collection", "stats"], queryFn: () => fetchJson(`user/${userId}/collection/stats`) });
    const readGenres = useQuery<GenreData[]>({ queryKey: ["user", userId, "stats", "read-genres"], queryFn: () => fetchJson(`users/${userId}/stats/read-genres`) });
    if (comp.isError) return <div className="usr-err" role="alert">Tilastoja ei saatu haettua.<button type="button" onClick={() => comp.refetch()}>Yritä uudelleen</button></div>;
    const c = comp.data;
    if (!c) return <p className="usr-empty" role="status">Lasketaan tilastoja…</p>;
    return (
        <section aria-label="Tilastot">
            <div className="usr-numbers">
                <div><b>{n(c.total_owned)}</b><span>painosta kokoelmassa</span></div>
                <div><b>{euros(c.total_value)}</b><span>kokoelman arvo</span></div>
                <div><b>{n(c.total_pages)}</b><span>sivua</span></div>
                <div><b>{c.shelf_width_meters.toLocaleString("fi-FI", { maximumFractionDigits: 1 })} m</b><span>hyllytilaa</span></div>
            </div>
            <div className="usr-value">
                <p>Arvo on arvioitu {plural(c.priced_count, "painoksesta", "painoksesta")}, joille on löytynyt hinta.</p>
                <button type="button" className="usr-link" onClick={onValue}>Kokoelman arvon erittely</button>
            </div>
            <div className="usr-bars">
                <Bars title="Genret" note="Teoksia; teoksella voi olla useampi genre." colours
                    items={[...(genres.data ?? [])].sort((a, b) => b.count - a.count).map(g => ({ key: g.abbr, label: g.name, count: g.count }))} />
                <Bars title="Kustantajat" note="Painoksia; kymmenen suurinta."
                    items={c.publisher_distribution.slice(0, 10).map(p => ({ key: String(p.id ?? p.name), label: p.name, count: p.count }))} />
                <Bars title="Painovuodet" note="Painoksia vuosikymmenittäin."
                    items={decadeBars(c.editions_by_year).map(d => ({ key: d.label, label: d.label, count: d.count }))} />
                <Bars title="Luettujen genret" note="Luettuja teoksia; teoksella voi olla useampi genre." colours
                    items={[...(readGenres.data ?? [])].sort((a, b) => b.count - a.count).map(g => ({ key: g.abbr, label: g.name, count: g.count }))} />
            </div>
        </section>
    );
};

/** A user's profile in the identity style, under trial for admins (users-admin.md). */
export const ProfilePageNew = () => {
    const { itemId } = useParams();
    const userId = itemId ?? "";
    const [params, setParams] = useSearchParams();
    const state = parseProfileState(params);
    const current = useMemo(() => getCurrenUser(), []);
    const owner = current !== null && String(current.id) === userId;
    const [valueOpen, setValueOpen] = useState(false);
    const update = (changes: Partial<ProfileState>) => setParams(withProfileState(new URLSearchParams(window.location.search), changes));

    const user = useQuery<{ id: number; name: string; is_admin: boolean }>({ queryKey: ["user", userId], queryFn: () => fetchJson(`users/${userId}`), enabled: !!userId });
    const listTab = TABS.find(t => t.tab === state.nakyma)?.list;
    // the counts for the header and tabs come with any list; the statistics tab asks for the first page of the collection
    const q = booksQuery(listTab ? state : { ...state, nakyma: "kokoelma", haku: "", kunto: [], sivu: 1 });
    const books = useQuery<BooksPage>({
        queryKey: ["userbooks", userId, q], queryFn: () => fetchJson(`users/${userId}/books?${q}`), placeholderData: keepPreviousData, enabled: !!userId,
    });
    useEffect(() => { if (user.data?.name) document.title = user.data.name; }, [user.data?.name]);

    if (user.error) return <LoadError error={user.error} notFoundTitle="Käyttäjää ei löytynyt" onRetry={() => user.refetch()} />;
    const counts = books.data?.counts;
    const page = books.data;
    const first = page && page.total > 0 ? (page.page - 1) * page.rows + 1 : 0;
    const last = page ? Math.min(page.total, page.page * page.rows) : 0;
    const pages = page ? Math.max(1, Math.ceil(page.total / page.rows)) : 1;
    const count = (t: string) => (t === "kokoelma" ? counts?.owned : t === "muistilista" ? counts?.wishlist : t === "luetut" ? counts?.read : undefined);
    const search = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        update({ haku: String(new FormData(e.currentTarget).get("haku") ?? "").trim() });
    };
    const goTo = (sivu: number) => {
        update({ sivu });
        document.getElementById("usr-count")?.scrollIntoView({ block: "start" });
    };

    return (
        <main className="usr" data-profile-page="uusi">
            <nav className="usr-crumbs" aria-label="Murupolku"><Link to="/users">Käyttäjät</Link> /</nav>
            {!user.data ? <p className="usr-empty" role="status">Haetaan…</p> : (
                <>
                    <header className="usr-head">
                        <h1>{user.data.name}{user.data.is_admin && <span className="usr-role">Ylläpitäjä</span>}</h1>
                        {counts && (
                            <p className="usr-facts">
                                <b>{plural(counts.owned, "painos", "painosta")}</b> kokoelmassa, {n(counts.wishlist)} muistilistalla, {plural(counts.read, "luettu teos", "luettua teosta")}.
                            </p>
                        )}
                        {/* tell the owner what others see (users-admin.md; everything is public, decided) */}
                        {owner && <p className="usr-note">Kokoelmasi, muistilistasi, luettujen listasi ja niiden tilastot näkyvät kaikille sivun kävijöille.</p>}
                    </header>

                    <div className="usr-tabs" role="tablist" aria-label="Käyttäjän listat">
                        {TABS.map(t => (
                            <button key={t.tab} type="button" role="tab" aria-selected={state.nakyma === t.tab} aria-controls="usr-panel" id={`usr-tab-${t.tab}`}
                                onClick={() => update({ nakyma: t.tab })}>
                                {t.label}{count(t.tab) !== undefined && <small>{n(count(t.tab)!)}</small>}
                            </button>
                        ))}
                    </div>

                    <section id="usr-panel" role="tabpanel" aria-labelledby={`usr-tab-${state.nakyma}`}>
                        {state.nakyma === "tilastot" ? <Stats userId={userId} onValue={() => setValueOpen(true)} /> : (
                            <>
                                <form className="usr-filters" role="search" aria-label="Rajaa listaa" onSubmit={search} key={`${state.nakyma}|${state.haku}`}>
                                    <label className="usr-search">Hae
                                        <input type="search" name="haku" defaultValue={state.haku} autoComplete="off" placeholder="Nimi, kirjoittaja, kustantaja tai huomautus" />
                                    </label>
                                    <label>Järjestys
                                        <select value={state.jarjestys} onChange={e => update({ jarjestys: e.target.value as ProfileState["jarjestys"] })}>
                                            {SORTS.filter(s => !s.owned || listTab === "owned").map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                                        </select>
                                    </label>
                                    {listTab === "owned" && (
                                        <div className="usr-chips" role="group" aria-label="Kunto">
                                            {CONDITIONS.map(c => (
                                                <button key={c} type="button" className="usr-chip" aria-pressed={state.kunto.includes(c)}
                                                    onClick={() => update({ kunto: state.kunto.includes(c) ? state.kunto.filter(x => x !== c) : [...state.kunto, c] })}>K{c}</button>
                                            ))}
                                        </div>
                                    )}
                                    {listTab === "read" && (
                                        <div className="usr-chips" role="group" aria-label="Mielipide">
                                            {OPINIONS.map(o => (
                                                <button key={o.value} type="button" className="usr-chip" aria-pressed={state.mielipide === o.value}
                                                    onClick={() => update({ mielipide: state.mielipide === o.value ? null : o.value })}>{o.label}</button>
                                            ))}
                                        </div>
                                    )}
                                    {owner && <span className="usr-export"><button type="button" className="usr-link" onClick={() => exportCsv(userId, listTab!)}>Lataa CSV</button></span>}
                                </form>
                                <div className="usr-list" aria-busy={books.isFetching}>
                                    <div className="usr-rhead">
                                        <p id="usr-count" role="status">{page && !books.isPlaceholderData
                                            ? <b>{plural(page.total, listTab === "read" ? "teos" : "painos", listTab === "read" ? "teosta" : "painosta")}</b> : "Haetaan…"}</p>
                                    </div>
                                    {books.isError ? (
                                        <div className="usr-err" role="alert">Listaa ei saatu haettua.<button type="button" onClick={() => books.refetch()}>Yritä uudelleen</button></div>
                                    ) : page && page.total === 0 ? (
                                        <p className="usr-empty">{state.haku || state.kunto.length || state.mielipide ? "Rajauksilla ei löytynyt mitään." : "Lista on tyhjä."}</p>
                                    ) : page && listTab === "read" ? (
                                        <table className="usr-table">
                                            <thead><tr><th>Teos</th><th>Vuosi</th><th>Mielipide</th><th>Huomautus</th></tr></thead>
                                            <tbody>{page.books.map(b => (
                                                <tr key={b.work_id}>
                                                    <td className="usr-book"><Link to={`/works/${b.work_id}`}>{b.title}</Link><small>{natural(b.author_str)}</small></td>
                                                    <td className="usr-dim">{b.pubyear ?? ""}</td>
                                                    <td>{b.opinion === null ? <span className="usr-dim">–</span> : OPINION_LABEL[String(b.opinion)]}</td>
                                                    <td>{b.description ?? ""}</td>
                                                </tr>
                                            ))}</tbody>
                                        </table>
                                    ) : page && (
                                        <table className="usr-table">
                                            <thead><tr><th>Kirja</th><th>Kustantaja ja vuosi</th><th>Painos</th>{listTab === "owned" && <th>Kunto</th>}<th className="usr-price">Hinta</th><th>Huomautus</th></tr></thead>
                                            <tbody>{page.books.map(b => (
                                                <tr key={b.edition_id}>
                                                    <td className="usr-book"><Link to={`/works/${b.work_id}`}>{b.title}</Link><small>{natural(b.author_str)}</small></td>
                                                    <td>{b.publisher_id ? <Link to={`/publishers/${b.publisher_id}`}>{b.publisher_name}</Link> : b.publisher_name} {b.pubyear ?? ""}</td>
                                                    <td className="usr-dim">{printing(b.version, b.editionnum)}</td>
                                                    {listTab === "owned" && <td className="usr-cond"><span className="usr-label">Kunto </span>{b.condition_name}</td>}
                                                    <td className="usr-price">{b.best_price !== null
                                                        ? <>{euros(b.best_price)}{b.match_quality && <small>{QUALITY[b.match_quality] ?? ""}</small>}</>
                                                        : b.has_linked_products ? <span className="usr-dim" title="Tuotteilla ei ole tallennettuja hintoja">?</span> : ""}</td>
                                                    <td>{b.description ?? ""}</td>
                                                </tr>
                                            ))}</tbody>
                                        </table>
                                    )}
                                    {page && page.total > 0 && (
                                        <nav className="usr-paging" aria-label="Sivut">
                                            <span>Näytetään {n(first)}–{n(last)} / {n(page.total)}</span>
                                            <span className="usr-pages">
                                                <button type="button" disabled={state.sivu <= 1} onClick={() => goTo(state.sivu - 1)}>‹ Edellinen</button>
                                                <span>Sivu {n(state.sivu)} / {n(pages)}</span>
                                                <button type="button" disabled={state.sivu >= pages} onClick={() => goTo(state.sivu + 1)}>Seuraava ›</button>
                                            </span>
                                            <label>Rivejä
                                                <select value={state.riveja} onChange={e => update({ riveja: Number(e.target.value) })}>
                                                    {ROWS.map(r => <option key={r} value={r}>{r}</option>)}
                                                </select>
                                            </label>
                                        </nav>
                                    )}
                                </div>
                            </>
                        )}
                    </section>
                    <CollectionStatsDialog userId={userId} visible={valueOpen} onHide={() => setValueOpen(false)} />
                </>
            )}
        </main>
    );
};
