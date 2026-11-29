import "./award-new.css";

import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FormDialog } from "@components/forms/form-dialog";
import { FormTitle } from "@components/forms/form-field";

import { getApiContent } from "@services/user-service";
import { getCurrenUser } from "@services/auth-service";
import { isAdmin } from "@features/user";
import { AwardForm } from "../components/award-form";
import type { Award } from "../types";
import { awardRows, AwardRow, CAVEAT, DEFAULT_DIRECTION, ListState, parseListState, Sort, sortAwardRows, withListState } from "./award-state";

const n = (v: number) => v.toLocaleString("fi-FI").replace(/\s/g, " ");
const plural = (v: number, one: string, many: string) => `${n(v)} ${v === 1 ? one : many}`;
const years = (r: AwardRow) => (r.first === null ? "" : r.first === r.last ? String(r.first) : `${r.first}–${r.last}`);
/** The description as plain text for the two-line clamp. */
const plain = (html: string) => (html ? new DOMParser().parseFromString(html, "text/html").body.textContent?.trim() ?? "" : "");


const emptyAward: Award = { id: 0, name: "", description: "", domestic: false, links: [], categories: [], winners: [] };

const COLUMNS: { sort: Sort; label: string; className: string }[] = [
    { sort: "nimi", label: "Palkinto", className: "aw-name" },
    { sort: "vuodet", label: "Vuodet", className: "aw-y" },
    { sort: "voittajia", label: "Voittajia", className: "aw-n" },
    { sort: "luokkia", label: "Luokkia", className: "aw-n" },
];
const SORT_OPTIONS = [
    { value: "nimi:nouseva", label: "Nimi A–Ö" }, { value: "voittajia:laskeva", label: "Eniten voittajia" },
    { value: "vuodet:nouseva", label: "Vanhimmat ensin" }, { value: "vuodet:laskeva", label: "Uusimmat ensin" },
    { value: "luokkia:laskeva", label: "Eniten luokkia" },
];

const AwardTable = ({ rows, state, sortBy }: { rows: AwardRow[]; state: ListState; sortBy: (s: Sort) => void }) => (
    <table className="aw-table">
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
                    <td className="aw-name">
                        <Link to={`/awards/${r.id}`}>{r.name}</Link>
                        {r.description && <p>{plain(r.description)}</p>}
                    </td>
                    {r.winners > 0 ? (
                        <>
                            <td className="aw-y">{years(r)}</td>
                            <td className="aw-n">{n(r.winners)}<span className="aw-unit"> {r.winners === 1 ? "voittaja" : "voittajaa"}</span></td>
                        </>
                    ) : <td className="aw-zero" colSpan={2}>ei voittajia tietokannassa</td>}
                    <td className="aw-n">{r.categories > 0 ? <>{n(r.categories)}<span className="aw-unit"> {r.categories === 1 ? "luokka" : "luokkaa"}</span></> : ""}</td>
                </tr>
            ))}
        </tbody>
    </table>
);

/** The award list in the identity style, under trial for admins (awards.md). */
export const AwardsPageNew = () => {
    const [params, setParams] = useSearchParams();
    const state = parseListState(params);
    const user = useMemo(() => getCurrenUser(), []);
    const queryClient = useQueryClient();
    const [formVisible, setFormVisible] = useState(false);
    const update = (changes: Partial<ListState>, replace = false) =>
        setParams(withListState(new URLSearchParams(window.location.search), changes), { replace });
    // The current page's query key; AwardForm invalidates it after saving.
    const { data, isError, refetch } = useQuery<Award[]>({
        queryKey: ["awards"],
        queryFn: async () => (await getApiContent("awards", null)).data ?? [],
    });
    useEffect(() => { document.title = "Palkinnot"; }, []);

    const all = awardRows(data ?? []);
    const shown = sortAwardRows(all, state);
    const domestic = all.filter(r => r.domestic).length;
    const filtered = !!state.haku || state.alkupera !== null;
    const sortBy = (sort: Sort) => update({
        jarjestys: sort,
        suunta: state.jarjestys === sort ? (state.suunta === "nouseva" ? "laskeva" : "nouseva") : DEFAULT_DIRECTION[sort],
    });
    const sections = [
        { key: "kotimaiset", title: "Kotimaiset palkinnot", rows: shown.filter(r => r.domestic) },
        { key: "ulkomaiset", title: "Ulkomaiset palkinnot", rows: shown.filter(r => !r.domestic) },
    ].filter(s => s.rows.length > 0);

    return (
        <main className="aw" data-awards-page="uusi">
            <header className="aw-head">
                <h1>Palkinnot</h1>
                <p className="aw-lead">
                    {/* not "whose winners are in the database": some have none yet */}
                    {data ? `${plural(all.length, "palkinto", "palkintoa")}: ${n(domestic)} kotimaista ja ${n(all.length - domestic)} ulkomaista.`
                        : "Kotimaiset ja ulkomaiset palkinnot."}
                </p>
                <p className="aw-note">{CAVEAT}</p>
                {isAdmin(user) && <button type="button" className="aw-new" onClick={() => setFormVisible(true)}><i className="pi pi-plus" aria-hidden="true" /> Lisää palkinto</button>}
            </header>

            <div className="aw-filters" role="search" aria-label="Rajaa palkintoja">
                <label className="aw-search">Nimi
                    <input type="search" value={params.get("haku") ?? ""} autoComplete="off" placeholder="Hae palkinnon nimellä"
                        onChange={e => update({ haku: e.target.value }, true)} />
                </label>
                <div className="aw-chips" role="group" aria-label="Alkuperä">
                    <button type="button" className="aw-chip" aria-pressed={state.alkupera === null} onClick={() => update({ alkupera: null })}>Kaikki<small>{n(all.length)}</small></button>
                    <button type="button" className="aw-chip" aria-pressed={state.alkupera === "kotimaiset"} onClick={() => update({ alkupera: "kotimaiset" })}>Kotimaiset<small>{n(domestic)}</small></button>
                    <button type="button" className="aw-chip" aria-pressed={state.alkupera === "ulkomaiset"} onClick={() => update({ alkupera: "ulkomaiset" })}>Ulkomaiset<small>{n(all.length - domestic)}</small></button>
                </div>
                {filtered && <button type="button" className="aw-link" onClick={() => setParams(new URLSearchParams())}>Tyhjennä</button>}
                {/* the column headers sort on a wide screen; the cards on a phone have none */}
                <label className="aw-sort">Järjestys
                    <select value={`${state.jarjestys}:${state.suunta}`} onChange={e => {
                        const [jarjestys, suunta] = e.target.value.split(":") as [Sort, ListState["suunta"]];
                        update({ jarjestys, suunta });
                    }}>
                        {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                </label>
            </div>

            {isError ? (
                <div className="aw-err" role="alert">Palkintoja ei saatu haettua.<button type="button" onClick={() => refetch()}>Yritä uudelleen</button></div>
            ) : !data ? <p className="aw-empty" role="status">Haetaan…</p> : sections.length === 0 ? (
                <p className="aw-empty" role="status">Rajauksilla ei löytynyt palkintoja. <button type="button" className="aw-link" onClick={() => setParams(new URLSearchParams())}>Tyhjennä rajaukset</button></p>
            ) : sections.map(s => (
                <section key={s.key} aria-labelledby={`aw-${s.key}`}>
                    <div className="aw-sechead"><h2 id={`aw-${s.key}`}>{s.title}<small>{n(s.rows.length)}</small></h2></div>
                    <AwardTable rows={s.rows} state={state} sortBy={sortBy} />
                </section>
            ))}

            <FormDialog maximizable blockScroll className="w-full xl:w-6" visible={formVisible} header={<FormTitle action="Uusi palkinto" />}
                onHide={() => { setFormVisible(false); queryClient.invalidateQueries({ queryKey: ["awards"] }); }}>
                <AwardForm award={emptyAward} onClose={() => { setFormVisible(false); queryClient.invalidateQueries({ queryKey: ["awards"] }); }} />
            </FormDialog>
        </main>
    );
};
