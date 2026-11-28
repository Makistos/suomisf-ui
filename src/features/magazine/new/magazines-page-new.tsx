import "./magazine-new.css";

import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { getApiContent } from "@services/user-service";
import { getCurrenUser } from "@services/auth-service";
import type { Magazine } from "../types";
import { DEFAULT_DIRECTION, listRows, ListRow, ListState, parseListState, Sort, sortRows, withListState } from "./magazine-state";

const n = (v: number) => v.toLocaleString("fi-FI").replace(/\s/g, " ");
const plural = (v: number, one: string, many: string) => `${n(v)} ${v === 1 ? one : many}`;
// Some catalogued issues have no year recorded (Aikalisä).
const years = (r: ListRow) => (r.first === null ? "vuosi puuttuu" : r.first === r.last ? String(r.first) : `${r.first}–${r.last}`);

const COLUMNS: { sort: Sort; label: string; className: string }[] = [
    { sort: "nimi", label: "Nimi", className: "mg-name" },
    { sort: "tyyppi", label: "Tyyppi", className: "mg-type" },
    { sort: "vuodet", label: "Vuodet", className: "mg-y" },
    { sort: "numerot", label: "Numeroita", className: "mg-n" },
];
const SORT_OPTIONS = [
    { value: "nimi:nouseva", label: "Nimi A–Ö" }, { value: "nimi:laskeva", label: "Nimi Ö–A" },
    { value: "numerot:laskeva", label: "Eniten numeroita" }, { value: "numerot:nouseva", label: "Vähiten numeroita" },
    { value: "vuodet:nouseva", label: "Vanhimmat ensin" }, { value: "vuodet:laskeva", label: "Uusimmat ensin" },
    { value: "tyyppi:nouseva", label: "Tyyppi" },
];

/** The magazine list in the identity style, under trial for admins (magazines.md, list). */
export const MagazinesPageNew = () => {
    const [params, setParams] = useSearchParams();
    const state = parseListState(params);
    const update = (changes: Partial<ListState>, replace = false) =>
        setParams(withListState(new URLSearchParams(window.location.search), changes), { replace });
    // The current list's endpoint: 58 magazines with each issue's year is 40 kB, light enough to filter and sort here.
    const { data, isError, refetch } = useQuery<Magazine[]>({
        queryKey: ["magazines"],
        queryFn: async () => (await getApiContent("magazines", getCurrenUser())).data,
    });
    useEffect(() => { document.title = "Lehdet"; }, []);

    const all = listRows(data ?? []);
    const rows = sortRows(all, state);
    const catalogued = all.filter(r => r.issues > 0).length;
    const types = [...new Map(all.filter(r => r.typeId !== null).map(r => [r.typeId!, r.typeName])).entries()]
        .sort((a, b) => a[0] - b[0]);
    const filtered = !!state.haku || state.tyyppi !== null || state.luetteloidut;
    const sortBy = (sort: Sort) => update({
        jarjestys: sort,
        suunta: state.jarjestys === sort ? (state.suunta === "nouseva" ? "laskeva" : "nouseva") : DEFAULT_DIRECTION[sort],
    });

    return (
        <main className="mg" data-magazines-page="uusi">
            <header className="mg-head">
                <h1>Lehdet</h1>
                <p>{data ? `${plural(all.length, "lehti", "lehteä")}, joista ${n(catalogued)}:n numerot on luetteloitu.` : "Bibliografian lehdet."}</p>
                <p className="mg-note">
                    Lehdistä on luetteloitu novellit ja artikkelit. Sarjakuvat puuttuvat, mutta ne on tarkoitus jossain vaiheessa lisätä.
                    Vakiopalstoja, kuten pääkirjoitus-, uutis-, kirja-arvostelu-, elokuva- ja videopalstoja, ei ole yleensä listattu, elleivät ne
                    ole sisältäneet pidempää artikkelia. Artikkelimuotoiset arvostelut on luetteloitu.
                </p>
            </header>

            <div className="mg-filters" role="search" aria-label="Rajaa lehtiä">
                <label className="mg-search">Nimi
                    {/* filters as it is typed, without a history entry for every letter */}
                    <input type="search" value={params.get("haku") ?? ""} autoComplete="off" placeholder="Hae lehden nimellä"
                        onChange={e => update({ haku: e.target.value }, true)} />
                </label>
                <div className="mg-chips" role="group" aria-label="Tyyppi">
                    <button type="button" className="mg-chip" aria-pressed={state.tyyppi === null} onClick={() => update({ tyyppi: null })}>Kaikki</button>
                    {types.map(([id, name]) => (
                        <button key={id} type="button" className="mg-chip" aria-pressed={state.tyyppi === id} onClick={() => update({ tyyppi: id })}>{name}</button>
                    ))}
                </div>
                <label className="mg-check">
                    <input type="checkbox" checked={state.luetteloidut} onChange={e => update({ luetteloidut: e.target.checked })} />
                    Vain luetteloidut ({n(catalogued)})
                </label>
            </div>

            <section className="mg-results" aria-labelledby="mg-count">
                <div className="mg-rhead">
                    <p id="mg-count" role="status">
                        {data ? (filtered ? <><b>{n(rows.length)}</b> / {plural(all.length, "lehti", "lehteä")}</> : <b>{plural(all.length, "lehti", "lehteä")}</b>) : "Haetaan…"}
                    </p>
                    <span>
                        {filtered && <button type="button" className="mg-link" onClick={() => setParams(new URLSearchParams())}>Tyhjennä</button>}
                        {/* the column headers sort on a wide screen; the cards on a phone have none */}
                        <label className="mg-sort">Järjestys
                            <select value={`${state.jarjestys}:${state.suunta}`} onChange={e => {
                                const [jarjestys, suunta] = e.target.value.split(":") as [Sort, ListState["suunta"]];
                                update({ jarjestys, suunta });
                            }}>
                                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                            </select>
                        </label>
                    </span>
                </div>
                {isError ? (
                    <div className="mg-err" role="alert">Lehtiä ei saatu haettua.<button type="button" onClick={() => refetch()}>Yritä uudelleen</button></div>
                ) : data && rows.length === 0 ? (
                    <p className="mg-empty">Rajauksilla ei löytynyt lehtiä. <button type="button" className="mg-link" onClick={() => setParams(new URLSearchParams())}>Tyhjennä rajaukset</button></p>
                ) : data && (
                    <table className="mg-table">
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
                                    <td className="mg-name"><Link to={`/magazines/${r.id}`}>{r.name}</Link></td>
                                    <td className="mg-type">{r.typeName}</td>
                                    {r.issues > 0 ? (
                                        <>
                                            <td className="mg-y">{years(r)}</td>
                                            <td className="mg-n">{n(r.issues)}<span className="mg-unit"> {r.issues === 1 ? "numero" : "numeroa"}</span></td>
                                        </>
                                    ) : <td className="mg-zero" colSpan={2}>numeroita ei ole vielä luetteloitu</td>}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </section>
        </main>
    );
};
