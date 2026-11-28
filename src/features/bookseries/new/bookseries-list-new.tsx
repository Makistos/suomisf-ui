import "./bookseries-new.css";

import { Fragment, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { getApiContent } from "@services/user-service";
import { getCurrenUser } from "@services/auth-service";
import { DEFAULT_DIRECTION, ListRow, ListSort, ListState, parseListState, personName, sortListRows, withListState } from "./bookseries-state";

const n = (v: number) => v.toLocaleString("fi-FI").replace(/\s/g, " ");
const plural = (v: number, one: string, many: string) => `${n(v)} ${v === 1 ? one : many}`;
const years = (r: ListRow) => (r.first_year === null ? "" : r.first_year === r.last_year ? String(r.first_year) : `${r.first_year}–${r.last_year}`);

const COLUMNS: { sort: ListSort | null; label: string; className: string }[] = [
    { sort: "nimi", label: "Nimi", className: "bsr-name" },
    { sort: null, label: "Alkuperäinen nimi", className: "bsr-onm" },
    { sort: null, label: "Kirjoittajat", className: "bsr-au" },
    { sort: "kirjoja", label: "Kirjoja", className: "bsr-n" },
    { sort: "vuodet", label: "Vuodet", className: "bsr-y" },
];
const SORT_OPTIONS = [
    { value: "nimi:nouseva", label: "Nimi A–Ö" }, { value: "kirjoja:laskeva", label: "Eniten kirjoja" },
    { value: "vuodet:nouseva", label: "Vanhimmat ensin" }, { value: "vuodet:laskeva", label: "Uusimmat ensin" },
];

/** The book series list in the identity style, under trial for admins (bookseries.md). */
export const BookseriesListNew = () => {
    const [params, setParams] = useSearchParams();
    const state = parseListState(params);
    const update = (changes: Partial<ListState>, replace = false) =>
        setParams(withListState(new URLSearchParams(window.location.search), changes), { replace });
    // the light list: no works (the current list loads 4 MB to count them)
    const { data, isError, refetch } = useQuery<ListRow[]>({
        queryKey: ["bookseriesindex"],
        queryFn: async () => (await getApiContent("bookseriesindex", getCurrenUser())).data,
    });
    useEffect(() => { document.title = "Kirjasarjat"; }, []);

    const all = data ?? [];
    const rows = sortListRows(all, state);
    const main = all.filter(r => r.partof === null).length;
    const filtered = !!state.nimi || !!state.tekija || state.paasarjat;
    const sortBy = (sort: ListSort) => update({
        jarjestys: sort,
        suunta: state.jarjestys === sort ? (state.suunta === "nouseva" ? "laskeva" : "nouseva") : DEFAULT_DIRECTION[sort],
    });

    return (
        <main className="bsr" data-bookseries-list="uusi">
            <header className="bsr-head">
                <h1>Kirjasarjat</h1>
                <p className="bsr-lead">{data ? `${plural(all.length, "kirjasarja", "kirjasarjaa")}, joista ${n(all.length - main)} on toisen sarjan alasarjoja.` : "Kirjasarjat ja niiden alasarjat."}</p>
            </header>

            <div className="bsr-filters" role="search" aria-label="Rajaa kirjasarjoja">
                <label className="bsr-field">Nimi
                    <input type="search" value={params.get("nimi") ?? ""} autoComplete="off" placeholder="Sarjan nimi tai alkuperäinen nimi"
                        onChange={e => update({ nimi: e.target.value }, true)} />
                </label>
                <label className="bsr-field">Kirjoittaja
                    <input type="search" value={params.get("tekija") ?? ""} autoComplete="off" placeholder="Kirjoittajan nimi"
                        onChange={e => update({ tekija: e.target.value }, true)} />
                </label>
                <label className="bsr-check">
                    <input type="checkbox" checked={state.paasarjat} onChange={e => update({ paasarjat: e.target.checked })} />Vain pääsarjat ({n(main)})
                </label>
            </div>

            <section aria-labelledby="bsr-count">
                <div className="bsr-rhead">
                    <p id="bsr-count" role="status">
                        {data ? (filtered ? <><b>{n(rows.length)}</b> / {plural(all.length, "kirjasarja", "kirjasarjaa")}</> : <b>{plural(all.length, "kirjasarja", "kirjasarjaa")}</b>) : "Haetaan…"}
                    </p>
                    <span>
                        {filtered && <button type="button" className="bsr-link" onClick={() => setParams(new URLSearchParams())}>Tyhjennä</button>}
                        <label className="bsr-sort">Järjestys
                            <select value={`${state.jarjestys}:${state.suunta}`} onChange={e => {
                                const [jarjestys, suunta] = e.target.value.split(":") as [ListSort, ListState["suunta"]];
                                update({ jarjestys, suunta });
                            }}>
                                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                            </select>
                        </label>
                    </span>
                </div>
                {isError ? (
                    <div className="bsr-err" role="alert">Kirjasarjoja ei saatu haettua.<button type="button" onClick={() => refetch()}>Yritä uudelleen</button></div>
                ) : data && rows.length === 0 ? (
                    <p className="bsr-empty">Rajauksilla ei löytynyt kirjasarjoja. <button type="button" className="bsr-link" onClick={() => setParams(new URLSearchParams())}>Tyhjennä rajaukset</button></p>
                ) : data && (
                    <table className="bsr-table">
                        <thead>
                            <tr>
                                {COLUMNS.map(c => (
                                    <th key={c.label} className={c.className}
                                        aria-sort={c.sort && state.jarjestys === c.sort ? (state.suunta === "nouseva" ? "ascending" : "descending") : undefined}>
                                        {c.sort ? (
                                            <button type="button" onClick={() => sortBy(c.sort!)}>
                                                {c.label}
                                                <i className={`pi ${state.jarjestys !== c.sort ? "pi-sort-alt" : state.suunta === "nouseva" ? "pi-sort-amount-up-alt" : "pi-sort-amount-down"}`} aria-hidden="true" />
                                            </button>
                                        ) : c.label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map(r => (
                                <tr key={r.id}>
                                    <td className="bsr-name">
                                        <Link to={`/bookseries/${r.id}`}>{r.name}</Link>
                                        {r.partof && <small>osa sarjaa <Link to={`/bookseries/${r.partof.id}`}>{r.partof.name}</Link></small>}
                                    </td>
                                    <td className="bsr-onm">{r.orig_name ?? ""}</td>
                                    <td className="bsr-au">{r.authors.map((a, i) => <Fragment key={a.id}>{i > 0 && ", "}<Link to={`/people/${a.id}`}>{personName(a)}</Link></Fragment>)}</td>
                                    {r.works > 0 ? (
                                        <>
                                            <td className="bsr-n">{n(r.works)}<span className="bsr-unit"> {r.works === 1 ? "kirja" : "kirjaa"}</span></td>
                                            <td className="bsr-y">{years(r)}</td>
                                        </>
                                    ) : <td className="bsr-zero" colSpan={2}>ei omia kirjoja</td>}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </section>
        </main>
    );
};
