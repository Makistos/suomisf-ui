import "./search-new.css";

import { FormEvent, useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getApiContent } from "@services/user-service";
import { getCurrenUser } from "@services/auth-service";
import { thumbUrl } from "@utils/cover-url";
import { Marked } from "../components/search-box";
import { SEARCH_ITEM_TYPES, SEARCH_MIN_LENGTH, searchItemIcon, searchItemPath, searchItemText } from "../utils/search-items";
import {
    bestPerType, byline, groupSuggestions, HitOrder, hitFacts, hitKey, parseResultsState, repeatedDescriptions, RESULTS_LIMIT,
    ResultsState, SearchHit, SearchHits, sortHits, TYPE_SLUGS, withResultsState,
} from "../utils/search-hits";

const n = (v: number) => v.toLocaleString("fi-FI").replace(/\s/g, " ");
const cover = (src: string) => thumbUrl({ image_src: src, thumb_src: src });
const label = (type: string) => SEARCH_ITEM_TYPES[type]?.label ?? type;
// How many of each type "Kaikki" shows before "Näytä kaikki".
const PER_GROUP = 5;
const ORDERS: { value: HitOrder; label: string }[] = [{ value: "osuvuus", label: "osuvuus" }, { value: "nimi", label: "nimi" }, { value: "vuosi", label: "vuosi" }];

const Row = ({ h, term, repeated }: { h: SearchHit; term: string; repeated: Set<string> }) => {
    const path = searchItemPath(h);
    const by = byline(h);
    const desc = h.description && !repeated.has(hitKey(h)) ? searchItemText(h.description, 220) : "";
    return (
        <li className="sx-row">
            <span className="sx-thumb">{h.img ? <img src={cover(h.img)} alt="" loading="lazy" /> : <i className={`fa ${searchItemIcon(h.type)}`} aria-hidden="true" />}</span>
            <div className="sx-main">
                {path ? <Link className="sx-t" to={path}><Marked text={h.header} term={term} /></Link> : <span className="sx-t"><Marked text={h.header} term={term} /></span>}
                {by && <span className="sx-by">{by}</span>}
                {desc && <p className="sx-desc"><Marked text={desc} term={term} /></p>}
            </div>
            <span className="sx-facts">{hitFacts(h)}</span>
        </li>
    );
};

/** The search results in the identity style, under trial for admins (search.md): best hits, tabs per type, compact rows. */
export const SearchResultsNew = () => {
    const [params, setParams] = useSearchParams();
    const state = parseResultsState(params);
    const { q, titles, type, order } = state;
    const searchable = q.length >= SEARCH_MIN_LENGTH;
    const update = (s: Partial<ResultsState>, replace = false) => setParams(withResultsState(new URLSearchParams(window.location.search), s), { replace });
    useEffect(() => { document.title = q ? `Haku: ${q}` : "Haku"; }, [q]);

    const { data, isError, isFetching, refetch } = useQuery({
        queryKey: ["searchhits", q, titles],
        queryFn: async (): Promise<SearchHits> => (await getApiContent(
            `searchhits?q=${encodeURIComponent(q)}&limit=${RESULTS_LIMIT}${titles ? "&titles=1" : ""}`, getCurrenUser())).data,
        enabled: searchable,
        placeholderData: keepPreviousData,
    });
    const hits = useMemo(() => data?.hits ?? [], [data]);
    const types = useMemo(() => Object.keys(data?.counts ?? {}).sort((a, b) => {
        const order = Object.keys(SEARCH_ITEM_TYPES);
        return (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99);
    }), [data]);
    const shown = useMemo(() => (type ? sortHits(hits.filter(h => h.type === type), order) : null), [hits, type, order]);
    const groups = useMemo(() => groupSuggestions(hits, PER_GROUP), [hits]);
    const repeated = useMemo(() => repeatedDescriptions(shown ?? groups.flatMap(g => g.items)), [shown, groups]);
    const best = bestPerType(hits);

    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const next = String(new FormData(e.currentTarget).get("q") ?? "").trim();
        setParams(withResultsState(new URLSearchParams(), { q: next, titles }));
    };
    const setTitles = (on: boolean) => {
        // the same preference as the menu's "Vain nimet"
        localStorage.setItem("searchTitlesOnly", on ? "1" : "0");
        update({ titles: on }, true);
    };

    return (
        <main className="sx" data-search-page="uusi">
            <header className="sx-head">
                <h1>Haku</h1>
                <form className="sx-form" role="search" aria-label="Hae tietokannasta" onSubmit={submit} key={q}>
                    <input type="search" name="q" defaultValue={q} aria-label="Hakusana" autoComplete="off" placeholder="Nimi, nimeke tai sana" />
                    <button type="submit">Hae</button>
                </form>
                <div className="sx-opts">
                    <label><input type="checkbox" checked={titles} onChange={e => setTitles(e.target.checked)} /> Vain nimet</label>
                    {data && searchable && <span role="status"><b>{n(data.total)}</b> tulosta{data.total > hits.length && ` (näytetään ${n(hits.length)} osuvinta)`}</span>}
                </div>
                <p className="sx-note">Haku löytää myös taivutetut muodot ja yhdyssanojen osat.</p>
            </header>

            {!searchable ? (
                <p className="sx-empty">Kirjoita hakuun vähintään {SEARCH_MIN_LENGTH} merkkiä.</p>
            ) : isError ? (
                <div className="sx-err" role="alert">Haku epäonnistui.<button type="button" onClick={() => refetch()}>Yritä uudelleen</button></div>
            ) : !data ? (
                <p className="sx-empty" role="status">Haetaan…</p>
            ) : data.total === 0 ? (
                <div className="sx-none">
                    <p><b>Ei tuloksia haulle ”{q}”.</b> Kokeile näitä:</p>
                    <ul>
                        {titles && <li><button type="button" className="sx-link" onClick={() => setTitles(false)}>Hae myös kuvauksista ja muista teksteistä</button> (poista rajaus Vain nimet)</li>}
                        <li>Tarkista kirjoitusasu tai kirjoita vain sanan alku.</li>
                        <li>Selaa hakemistoja: <Link to="/bookindex">kirjat</Link>, <Link to="/shortstoryindex">novellit</Link>, <Link to="/people">henkilöt</Link>, <Link to="/magazines">lehdet</Link>, <Link to="/tags">asiasanat</Link>.</li>
                    </ul>
                </div>
            ) : (
                <div aria-busy={isFetching}>
                    <section className="sx-best" aria-labelledby="sx-best">
                        <h2 id="sx-best">Parhaat osumat</h2>
                        <ul>{best.map(h => {
                            const path = searchItemPath(h);
                            return (
                                <li key={hitKey(h)}>
                                    {h.img && <img src={cover(h.img)} alt="" loading="lazy" />}
                                    <div>
                                        <small>{[label(h.type), h.type !== "person" ? h.kind : null].filter(Boolean).join(" · ")}</small>
                                        {path ? <Link to={path}><Marked text={h.header} term={q} /></Link> : <Marked text={h.header} term={q} />}
                                        <span>{[byline(h), h.type === "person" ? hitFacts(h) : h.year].filter(Boolean).join(", ")}</span>
                                    </div>
                                </li>
                            );
                        })}</ul>
                    </section>

                    <div className="sx-tabs" role="tablist" aria-label="Tulosryhmät">
                        <button type="button" role="tab" id="sx-tab-kaikki" aria-selected={type === null} aria-controls="sx-panel" onClick={() => update({ type: null })}>
                            Kaikki <span>{n(data.total)}</span>
                        </button>
                        {types.map(t => (
                            <button key={t} type="button" role="tab" id={`sx-tab-${TYPE_SLUGS[t] ?? t}`} aria-selected={type === t} aria-controls="sx-panel" onClick={() => update({ type: t })}>
                                {label(t)} <span>{n(data.counts[t])}</span>
                            </button>
                        ))}
                    </div>

                    <section id="sx-panel" role="tabpanel" aria-labelledby={`sx-tab-${type ? TYPE_SLUGS[type] : "kaikki"}`}>
                        {shown ? (
                            <>
                                <div className="sx-bar">
                                    <label>Järjestys
                                        <select value={order} onChange={e => update({ order: e.target.value as HitOrder })}>
                                            {ORDERS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                                        </select>
                                    </label>
                                    {type && data.counts[type] > shown.length && <span>Näytetään {n(shown.length)} / {n(data.counts[type])}</span>}
                                </div>
                                <ul className="sx-rows">{shown.map(h => <Row key={hitKey(h)} h={h} term={q} repeated={repeated} />)}</ul>
                            </>
                        ) : groups.map(g => (
                            <section key={g.type} className="sx-group" aria-labelledby={`sx-g-${g.type}`}>
                                <h2 id={`sx-g-${g.type}`}>{g.label} <span>{n(data.counts[g.type] ?? g.items.length)}</span></h2>
                                <ul className="sx-rows">{g.items.map(h => <Row key={hitKey(h)} h={h} term={q} repeated={repeated} />)}</ul>
                                {(data.counts[g.type] ?? 0) > g.items.length && (
                                    <button type="button" className="sx-more" onClick={() => update({ type: g.type })}>
                                        Näytä kaikki {n(data.counts[g.type])} ({g.label.toLowerCase()})
                                    </button>
                                )}
                            </section>
                        ))}
                    </section>
                </div>
            )}
        </main>
    );
};
