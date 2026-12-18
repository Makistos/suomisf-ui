import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { getApiContent } from "@services/user-service";
import { getCurrenUser } from "@services/auth-service";
import { getGenreColors } from "@features/genre/utils/genre-colors";
import { CollectionYearsCard } from "@features/stats/charts/collection-years-card";
import { PagesByPersonCard } from "@features/stats/tabs/pages-by-person-card";
import { Drilldown, WorksDrilldownDialog } from "@features/stats/charts/drilldown-dialogs";
import type { CollectionComposition, GenreData } from "../components/user-collection-charts";
import { publisherBars, StatsList } from "./user-state";

interface ValueStats { total_owned: number; priced_count: number; total_value: number }
interface Counted { id: number; name: string; count: number }
/** GET /api/users/:id/stats/more */
export interface MoreStats {
    conditions: { name: string; count: number }[];
    authors: Counted[];
    nationalities: Counted[];
    works: number;
    awarded_works: number;
    series: SeriesCount[];
    series_count: number;
    series_complete: number;
    pubseries: SeriesCount[];
    pubseries_count: number;
    pubseries_complete: number;
}
interface SeriesCount { id: number; name: string; have: number; total: number }
interface BarItem { key: string; label: string; count: number; colour?: string; href?: string; pick?: () => void }

const n = (v: number) => v.toLocaleString("fi-FI").replace(/\s/g, " ");
const euros = (v: number) => `${v.toLocaleString("fi-FI", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
const fetchJson = async <T,>(url: string): Promise<T> => (await getApiContent(url, getCurrenUser())).data;

/** Horizontal bars; a label opens the works behind it (pick) or a page (href). */
const Bars = ({ title, note, items, controls }: { title: string; note: string; items: BarItem[]; controls?: React.ReactNode }) => {
    if (items.length === 0 && !controls) return null;
    const most = Math.max(1, ...items.map(i => i.count));
    return (
        <div>
            <h3>{title}</h3>
            <p className="usr-snote">{note}</p>
            {controls}
            {items.length === 0 && <p className="usr-snote">Ei yhtään.</p>}
            {items.map(i => (
                <div className="usr-bar" key={i.key}>
                    {i.href ? <Link to={i.href}>{i.label}</Link>
                        : i.pick ? <button type="button" className="usr-link usr-bar-pick" onClick={i.pick}>{i.label}</button>
                            : <span>{i.label}</span>}
                    <span className="usr-track" aria-hidden="true"><i style={{ width: `${(i.count / most) * 100}%`, ...(i.colour ? { background: i.colour } : {}) }} /></span>
                    <b>{n(i.count)}</b>
                </div>
            ))}
        </div>
    );
};

/** How complete the user's series are: "7/9" beside each, linked to the series' page. */
const SeriesBars = ({ title, unit, extra, series, count, complete, path }:
    { title: string; unit: string; extra?: string; series: SeriesCount[]; count: number; complete: number; path: string }) => {
    if (series.length === 0) return null;
    return (
        <div>
            <h3>{title}</h3>
            <p className="usr-snote">
                {n(count)} sarjaa, joista vähintään kaksi {unit}; {n(complete)} kokonaan.
                {count > series.length && " Kymmenen suurinta."}{extra && ` ${extra}`}
            </p>
            {series.map(s => (
                <div className="usr-bar" key={s.id}>
                    <Link to={`/${path}/${s.id}`}>{s.name}</Link>
                    <span className="usr-track" aria-hidden="true"><i style={{ width: `${(s.have / s.total) * 100}%` }} /></span>
                    <b aria-label={`${s.have} sarjan ${s.total}`}>{s.have}/{s.total}</b>
                </div>
            ))}
        </div>
    );
};

/**
 * Tilastot of the profile (users-admin.md): the owned editions (Kokoelma) or the works marked read (Luetut). Bars instead of the old
 * pies, each label opening the works behind it (stats/filterworks limited to this user's books), as the old charts' slices did.
 */
export const ProfileStats = ({ userId, list, onList, onValue }:
    { userId: string; list: StatsList; onList: (list: StatsList) => void; onValue: () => void }) => {
    const owned = list === "kokoelma";
    const comp = useQuery<CollectionComposition & Partial<ValueStats> & { total_read?: number }>({
        queryKey: ["user", userId, owned ? "collection" : "read", "stats"],
        queryFn: () => fetchJson(owned ? `user/${userId}/collection/stats` : `user/${userId}/read/stats`),
    });
    const genres = useQuery<GenreData[]>({
        queryKey: ["user", userId, "stats", owned ? "genres" : "read-genres"],
        queryFn: () => fetchJson(`users/${userId}/stats/${owned ? "genres" : "read-genres"}`),
    });
    const more = useQuery<MoreStats>({
        queryKey: ["user", userId, "stats", "more", list],
        queryFn: () => fetchJson(`users/${userId}/stats/more?list=${owned ? "owned" : "read"}`),
    });
    const [drill, setDrill] = useState<Drilldown | null>(null);
    const [pubGenre, setPubGenre] = useState<string>("");
    const [allPublishers, setAllPublishers] = useState(false);
    const filterParam = owned ? "owner" : "read";
    const drillTo = (title: string, params: Record<string, string>) =>
        setDrill({ title, params: new URLSearchParams({ [filterParam]: userId, ...params }) });

    const tabs = (
        <div className="usr-subtabs" role="tablist" aria-label="Tilastojen lista">
            {(["kokoelma", "luetut"] as StatsList[]).map(l => (
                <button key={l} type="button" role="tab" aria-selected={list === l} onClick={() => onList(l)}>
                    {l === "kokoelma" ? "Kokoelma" : "Luetut"}
                </button>
            ))}
        </div>
    );
    if (comp.isError || more.isError) {
        return <>{tabs}<div className="usr-err" role="alert">Tilastoja ei saatu haettua.
            <button type="button" onClick={() => { void comp.refetch(); void more.refetch(); }}>Yritä uudelleen</button></div></>;
    }
    const c = comp.data;
    const m = more.data;
    if (!c || !m) return <>{tabs}<p className="usr-empty" role="status">Lasketaan tilastoja…</p></>;
    const total = owned ? c.total_owned ?? 0 : c.total_read ?? 0;
    if (total === 0) return <>{tabs}<p className="usr-empty">{owned ? "Kokoelmassa ei ole kirjoja." : "Ei luettuja teoksia."}</p></>;

    const genreList = [...(genres.data ?? [])].sort((a, b) => b.count - a.count);
    const genreOf = genreList.find(g => g.abbr === pubGenre);
    const publishers = publisherBars(c.publisher_distribution, pubGenre || null);
    const shownPublishers = allPublishers ? publishers : publishers.slice(0, 10);
    const unit = owned ? "Painoksia" : "Teoksia";

    return (
        <section aria-label="Tilastot">
            {tabs}
            <div className="usr-numbers">
                {owned ? <>
                    <div><b>{n(total)}</b><span>painosta kokoelmassa</span></div>
                    <div><b>{euros(c.total_value ?? 0)}</b><span>kokoelman arvo</span></div>
                </> : <div><b>{n(total)}</b><span>luettua teosta</span></div>}
                <div><b>{n(c.total_pages)}</b><span>sivua</span></div>
                {owned && <div><b>{c.shelf_width_meters.toLocaleString("fi-FI", { maximumFractionDigits: 1 })} m</b><span>hyllytilaa</span></div>}
                <div><b>{n(c.short_story_count)}</b><span>novellia kirjoissa</span></div>
            </div>
            {owned && (
                <div className="usr-value">
                    <p>Arvo on arvioitu {n(c.priced_count ?? 0)} painoksesta, joille on löytynyt hinta.</p>
                    <button type="button" className="usr-link" onClick={onValue}>Kokoelman arvon erittely</button>
                </div>
            )}
            <div className="usr-value">
                <p><b>{n(m.awarded_works)}</b> / {n(m.works)} teoksesta on palkittu.</p>
                {m.awarded_works > 0 && (
                    <button type="button" className="usr-link" onClick={() => drillTo("Palkitut teokset", { awarded: "1" })}>Näytä palkitut teokset</button>
                )}
            </div>
            <div className="usr-bars">
                <Bars title="Genret" note={`${owned ? "Omistettuja teoksia" : "Luettuja teoksia"}; teoksella voi olla useampi genre.`}
                    items={genreList.map(g => ({
                        key: g.abbr, label: g.name, count: g.count, colour: getGenreColors([g.abbr])[0] ?? "#6C757D",
                        pick: () => drillTo(g.name, { genre: String(g.id) }),
                    }))} />
                <Bars title="Kustantajat" note={`${unit}${genreOf ? ` genressä ${genreOf.name}` : ""}; ${allPublishers ? "kaikki" : "kymmenen suurinta"}.`}
                    controls={c.publisher_distribution.length > 0 && (
                        <div className="usr-bar-controls">
                            <label>Genre
                                <select value={pubGenre} onChange={e => setPubGenre(e.target.value)}>
                                    <option value="">Kaikki genret</option>
                                    {genreList.map(g => <option key={g.abbr} value={g.abbr}>{g.name}</option>)}
                                </select>
                            </label>
                            {publishers.length > 10 && (
                                <label>Näytä
                                    <select value={allPublishers ? "kaikki" : "10"} onChange={e => setAllPublishers(e.target.value === "kaikki")}>
                                        <option value="10">10 suurinta</option>
                                        <option value="kaikki">Kaikki ({n(publishers.length)})</option>
                                    </select>
                                </label>
                            )}
                        </div>
                    )}
                    items={shownPublishers.map(p => ({
                        key: String(p.id ?? p.name), label: p.name, count: p.count,
                        pick: p.id ? () => drillTo(p.name, { publisher: String(p.id), ...(genreOf ? { genre: String(genreOf.id) } : {}) }) : undefined,
                    }))} />
                <Bars title="Alkukieli" note={`${owned ? "Painoksia" : "Teoksia"} alkuperäisen kielen mukaan.`}
                    items={c.language_distribution.map(l => ({
                        key: String(l.id ?? l.name), label: l.name, count: l.count,
                        pick: l.id ? () => drillTo(l.name, { language: String(l.id) }) : undefined,
                    }))} />
                <Bars title="Teostyypit" note={`${owned ? "Painoksia" : "Teoksia"} teostyypin mukaan.`}
                    items={c.worktype_distribution.map(t => ({
                        key: String(t.id ?? t.name), label: t.name, count: t.count,
                        pick: t.id ? () => drillTo(t.name, { worktype: String(t.id) }) : undefined,
                    }))} />
                {owned && <Bars title="Kunto" note="Painoksia kunnon mukaan (K5 paras)." items={m.conditions.map(k => ({ key: k.name, label: k.name, count: k.count }))} />}
                <Bars title="Kirjoittajat" note="Teoksia; kymmenen eniten."
                    items={m.authors.map(a => ({ key: String(a.id), label: a.name, count: a.count, href: `/people/${a.id}` }))} />
                <Bars title="Kirjoittajien kansallisuus" note="Teoksia; teoksella voi olla useampi kirjoittaja. Kymmenen eniten."
                    items={m.nationalities.map(x => ({
                        key: String(x.id), label: x.name, count: x.count, pick: () => drillTo(x.name, { nationality: String(x.id), role: "1" }),
                    }))} />
                <SeriesBars title="Kirjasarjat" unit="teosta" series={m.series} count={m.series_count}
                    complete={m.series_complete} path="bookseries" />
                <SeriesBars title="Kustantajasarjat" unit={owned ? "kirjaa" : "teosta"} series={m.pubseries} count={m.pubseries_count}
                    complete={m.pubseries_complete} path="pubseries"
                    extra="Sarjan koko on sen tässä tietokannassa olevat kirjat." />
            </div>
            {c.editions_by_year.length > 0 && (
                <div className="usr-years">
                    <CollectionYearsCard finnishEditionData={c.editions_by_year} originalYearData={c.origworks_by_year}
                        filterParam={filterParam} userId={userId} />
                </div>
            )}
            <div className="usr-years">
                <PagesByPersonCard key={list} minWorks={1}
                    path={role => `users/${userId}/stats/pages?role=${role}&list=${owned ? "owned" : "read"}`}
                    subtitle={role => owned
                        ? `Sivuja yhteensä ja teosta kohden omistamistasi painoksista. Kukin teos lasketaan kerran, ensimmäisen omistamasi sivumäärällisen painoksen mukaan${role === 2 ? "; suomentajalle vain hänen suomentamansa painokset" : ""}. Kokoomateokset ja painokset ilman sivumäärää jätetään pois.`
                        : `Sivuja yhteensä ja teosta kohden luetuista teoksista. Kukin teos lasketaan kerran, sen ensimmäisen sivumäärällisen painoksen mukaan${role === 2 ? "; useasti suomennettu teos lasketaan kullekin suomentajalle, sillä lukumerkintä ei kerro suomennosta" : ""}. Kokoomateokset ja teokset ilman sivumäärää jätetään pois.`} />
            </div>
            <WorksDrilldownDialog drilldown={drill} onHide={() => setDrill(null)} />
        </section>
    );
};
