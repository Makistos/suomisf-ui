import "./pubseries-new.css";

import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { getApiContent } from "@services/user-service";
import { getCurrenUser } from "@services/auth-service";
import { DEFAULT_DIRECTION, listRows, ListRow, ListSort, ListState, parseListState, sortListRows, withListState } from "./pubseries-state";

const n = (v: number) => v.toLocaleString("fi-FI").replace(/\s/g, " ");
const plural = (v: number, one: string, many: string) => `${n(v)} ${v === 1 ? one : many}`;
const years = (r: ListRow) => (r.first === null ? "" : r.first === r.last ? String(r.first) : `${r.first}–${r.last}`);

const COLUMNS: { sort: ListSort; label: string; className: string }[] = [
    { sort: "nimi", label: "Nimi", className: "psr-name" },
    { sort: "kustantaja", label: "Kustantaja", className: "psr-pub" },
    { sort: "kirjoja", label: "Kirjoja", className: "psr-n" },
    { sort: "vuodet", label: "Vuodet", className: "psr-y" },
];
const SORT_OPTIONS = [
    { value: "nimi:nouseva", label: "Nimi A–Ö" }, { value: "kustantaja:nouseva", label: "Kustantaja" },
    { value: "kirjoja:laskeva", label: "Eniten kirjoja" }, { value: "vuodet:nouseva", label: "Vanhimmat ensin" },
    { value: "vuodet:laskeva", label: "Uusimmat ensin" },
];

/** The publisher series list in the identity style, under trial for admins (pubseries.md). */
export const PubseriesListNew = () => {
    const [params, setParams] = useSearchParams();
    const state = parseListState(params);
    const update = (changes: Partial<ListState>, replace = false) =>
        setParams(withListState(new URLSearchParams(window.location.search), changes), { replace });
    // the light list: no editions (the current list loads 4 MB to count them)
    const { data, isError, refetch } = useQuery<Parameters<typeof listRows>[0]>({
        queryKey: ["pubseriesindex"],
        queryFn: async () => (await getApiContent("pubseriesindex", getCurrenUser())).data,
    });
    useEffect(() => { document.title = "Kustantajien sarjat"; }, []);

    const all = listRows(data ?? []);
    const rows = sortListRows(all, state);
    const publishers = new Set(all.map(r => r.publisher.id)).size;
    const filtered = !!state.nimi || !!state.kustantaja;
    const sortBy = (sort: ListSort) => update({
        jarjestys: sort,
        suunta: state.jarjestys === sort ? (state.suunta === "nouseva" ? "laskeva" : "nouseva") : DEFAULT_DIRECTION[sort],
    });

    return (
        <main className="psr" data-pubseries-list="uusi">
            <header className="psr-head">
                <h1>Kustantajien sarjat</h1>
                <p className="psr-lead">{data ? `${plural(all.length, "sarja", "sarjaa")} ${n(publishers)} kustantajalta.` : "Kustantajien kirjasarjat."}</p>
            </header>

            <div className="psr-filters" role="search" aria-label="Rajaa sarjoja">
                <label>Nimi
                    <input type="search" value={params.get("nimi") ?? ""} autoComplete="off" placeholder="Hae sarjan nimellä"
                        onChange={e => update({ nimi: e.target.value }, true)} />
                </label>
                <label>Kustantaja
                    <input type="search" value={params.get("kustantaja") ?? ""} autoComplete="off" placeholder="Hae kustantajan nimellä"
                        onChange={e => update({ kustantaja: e.target.value }, true)} />
                </label>
            </div>

            <section aria-labelledby="psr-count">
                <div className="psr-rhead">
                    <p id="psr-count" role="status">
                        {data ? (filtered ? <><b>{n(rows.length)}</b> / {plural(all.length, "sarja", "sarjaa")}</> : <b>{plural(all.length, "sarja", "sarjaa")}</b>) : "Haetaan…"}
                    </p>
                    <span>
                        {filtered && <button type="button" className="psr-link" onClick={() => setParams(new URLSearchParams())}>Tyhjennä</button>}
                        <label className="psr-sort">Järjestys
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
                    <div className="psr-err" role="alert">Sarjoja ei saatu haettua.<button type="button" onClick={() => refetch()}>Yritä uudelleen</button></div>
                ) : data && rows.length === 0 ? (
                    <p className="psr-empty">Rajauksilla ei löytynyt sarjoja. <button type="button" className="psr-link" onClick={() => setParams(new URLSearchParams())}>Tyhjennä rajaukset</button></p>
                ) : data && (
                    <table className="psr-table">
                        <thead>
                            <tr>
                                {COLUMNS.map(c => (
                                    <th key={c.sort} className={c.className}
                                        aria-sort={state.jarjestys === c.sort ? (state.suunta === "nouseva" ? "ascending" : "descending") : "none"}>
                                        <button type="button" onClick={() => sortBy(c.sort)}>
                                            {c.label}
                                            <i className={`pi ${state.jarjestys !== c.sort ? "pi-sort-alt" : state.suunta === "nouseva" ? "pi-sort-amount-up-alt" : "pi-sort-amount-down"}`} aria-hidden="true" />
                                        </button>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map(r => (
                                <tr key={r.id}>
                                    <td className="psr-name"><Link to={`/pubseries/${r.id}`}>{r.name}</Link></td>
                                    <td className="psr-pub"><Link to={`/publishers/${r.publisher.id}`}>{r.publisher.name}</Link></td>
                                    {r.editions > 0 ? (
                                        <>
                                            <td className="psr-n">{n(r.editions)}<span className="psr-unit"> {r.editions === 1 ? "kirja" : "kirjaa"}</span></td>
                                            <td className="psr-y">{years(r)}</td>
                                        </>
                                    ) : <td className="psr-zero" colSpan={2}>ei kirjoja</td>}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </section>
        </main>
    );
};
