import "./latest-new.css";

import { FormEvent, Fragment, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useInfiniteQuery } from "@tanstack/react-query";

import { getApiContent } from "@services/user-service";
import { getCurrenUser } from "@services/auth-service";
import { isAdmin } from "@features/user";
import { ChangeHistoryDialog } from "@features/changes/components/change-history-dialog";
import {
    actionLabel, CHANGE_ACTIONS, CHANGE_TYPES, ChangesState, dayBars, feedQuery, objectLink, parseChangesState, withChangesState,
} from "./latest-state";
import { LatestSwitch } from "./latest-page-new";

interface FeedItem {
    table_name: string; table_id: number | null; object_name: string | null; action: string; fields: string[]; count: number; time: string;
    work_id: number | null; user?: { id: number; name: string | null } | null;
}
interface Feed {
    total: number; per_day: { date: string; count: number }[]; days: { date: string; count: number; items: FeedItem[] }[];
    next_before: string | null; users: { id: number; name: string }[];
}

const n = (v: number) => v.toLocaleString("fi-FI").replace(/\s/g, " ");
const fetchJson = async <T,>(url: string): Promise<T> => (await getApiContent(url, getCurrenUser())).data;
const dayName = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("fi-FI", { weekday: "long", day: "numeric", month: "numeric", year: "numeric" });
const clock = (iso: string) => new Date(iso).toLocaleTimeString("fi-FI", { hour: "2-digit", minute: "2-digit" });

/** The change log in the identity style, under trial for admins (latest-changes.md): a feed of days, user names for admins only. */
export const ChangesPageNew = () => {
    const [params, setParams] = useSearchParams();
    const state = parseChangesState(params);
    const admin = useMemo(() => isAdmin(getCurrenUser()), []);
    const [history, setHistory] = useState<number | null>(null);
    // today, once: the bars are counted back from it
    const [today] = useState(() => new Date());
    const update = (changes: Partial<ChangesState>) => setParams(withChangesState(new URLSearchParams(window.location.search), changes));
    const base = feedQuery(state, null);
    const { data, isError, isFetching, fetchNextPage, refetch } = useInfiniteQuery({
        queryKey: ["changefeed", base],
        queryFn: ({ pageParam }) => fetchJson<Feed>(`changefeed?${pageParam ? feedQuery(state, pageParam) : base}`),
        initialPageParam: null as string | null,
        getNextPageParam: last => last.next_before,
    });
    useEffect(() => { document.title = "Muutokset"; }, []);
    const first = data?.pages[0];
    const bars = first ? dayBars(first.per_day, today) : [];
    const most = Math.max(1, ...bars.map(b => b.count));
    const days = data?.pages.flatMap(p => p.days) ?? [];
    const filtered = !!state.haku || state.tyyppi.length > 0 || state.toiminto !== null || state.kayttaja !== null;
    const search = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        update({ haku: String(new FormData(e.currentTarget).get("haku") ?? "").trim() });
    };
    // a click on a bar starts the feed from that day (it may be older than what is loaded)
    const jump = (date: string) => {
        const el = document.getElementById(`lt-day-${date}`);
        if (el) el.scrollIntoView({ block: "start" });
        else update({ alkaen: date });
    };

    return (
        <main className="lt" data-changes-page="uusi">
            <header className="lt-head">
                <LatestSwitch current="changes" />
                <h1>Muutokset</h1>
                <p>{first ? `${n(first.total)} muutosta viimeisten 30 päivän aikana${filtered ? " näillä rajauksilla" : ""}.` : "Tietokannan muutokset viimeisten 30 päivän ajalta."}</p>
            </header>

            {first && (
                <>
                    <div className="lt-bars" role="group" aria-label="Muutoksia päivittäin">
                        {bars.map(b => (
                            <button key={b.date} type="button" className={b.count === 0 ? "lt-zero" : undefined} aria-pressed={state.alkaen === b.date}
                                style={{ height: `${Math.max(4, (b.count / most) * 100)}%` }}
                                title={`${dayName(b.date)}: ${n(b.count)} muutosta`} aria-label={`${dayName(b.date)}: ${n(b.count)} muutosta`}
                                disabled={b.count === 0} onClick={() => jump(b.date)} />
                        ))}
                    </div>
                    <p className="lt-barscale" aria-hidden="true"><span>{bars.at(-1)?.date.split("-").reverse().join(".")}</span><span>tänään</span></p>
                </>
            )}

            <form className="lt-filters" role="search" aria-label="Rajaa muutoksia" onSubmit={search} key={state.haku}>
                <label className="lt-search">Nimi
                    <input type="search" name="haku" defaultValue={state.haku} autoComplete="off" placeholder="Muutetun kohteen nimi" />
                </label>
                <div className="lt-chips" role="group" aria-label="Tyyppi">
                    <button type="button" className="lt-chip" aria-pressed={state.tyyppi.length === 0} onClick={() => update({ tyyppi: [] })}>Kaikki</button>
                    {CHANGE_TYPES.map(t => (
                        <button key={t.slug} type="button" className="lt-chip" aria-pressed={state.tyyppi.includes(t.slug)}
                            onClick={() => update({ tyyppi: state.tyyppi.includes(t.slug) ? state.tyyppi.filter(x => x !== t.slug) : [...state.tyyppi, t.slug] })}>{t.label}</button>
                    ))}
                </div>
                <div className="lt-chips" role="group" aria-label="Toiminto">
                    {CHANGE_ACTIONS.map(a => (
                        <button key={a.slug} type="button" className="lt-chip" aria-pressed={state.toiminto === a.slug}
                            onClick={() => update({ toiminto: state.toiminto === a.slug ? null : a.slug })}>{a.label}</button>
                    ))}
                </div>
                {admin && first && (
                    <label>Käyttäjä
                        <select value={state.kayttaja ?? ""} onChange={e => update({ kayttaja: e.target.value ? Number(e.target.value) : null })}>
                            <option value="">Kaikki</option>
                            {first.users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                        </select>
                    </label>
                )}
            </form>

            <section aria-label="Muutokset päivittäin" aria-busy={isFetching}>
                {isError ? (
                    <div className="lt-err" role="alert">Muutoksia ei saatu haettua.<button type="button" onClick={() => refetch()}>Yritä uudelleen</button></div>
                ) : !data ? <p className="lt-empty" role="status">Haetaan…</p> : days.length === 0 ? (
                    <p className="lt-empty">Ei muutoksia näillä rajauksilla.</p>
                ) : days.map(d => (
                    <Fragment key={d.date}>
                        <h2 className="lt-day" id={`lt-day-${d.date}`}>{dayName(d.date)}<small>{n(d.count)} muutosta</small></h2>
                        <ul className="lt-feed">
                            {d.items.map(i => {
                                const to = objectLink(i.table_name, i.table_id, i.action);
                                return (
                                    <li key={`${i.table_name}-${i.table_id}-${i.action}-${i.user?.id ?? ""}`}>
                                        <time dateTime={i.time}>{clock(i.time)}</time>
                                        <div>
                                            <span className="lt-obj">{to ? <Link to={to}>{i.object_name || "(nimetön)"}</Link> : i.object_name || "(nimetön)"}<span>{i.table_name}</span></span>
                                            {(i.fields.length > 0 || (admin && i.user)) && (
                                                <small>{i.fields.join(", ")}{admin && i.user?.name && <>{i.fields.length > 0 && " · "}{i.user.name}</>}</small>
                                            )}
                                        </div>
                                        <span>
                                            <span className={`lt-act${i.action === "Poisto" ? " lt-del" : ""}`}>{actionLabel(i.action)}</span>{" "}
                                            {/* the history dialog has the old values (agreed rule); it covers works and their printings */}
                                            {i.work_id && i.action !== "Poisto" && <button type="button" className="lt-hist" onClick={() => setHistory(i.work_id)}>Historia</button>}
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                    </Fragment>
                ))}
                {data?.pages.at(-1)?.next_before && (
                    <button type="button" className="lt-more" disabled={isFetching} onClick={() => fetchNextPage()}>Vanhemmat muutokset</button>
                )}
            </section>
            {history !== null && <ChangeHistoryDialog workId={history} visible onHide={() => setHistory(null)} />}
        </main>
    );
};
