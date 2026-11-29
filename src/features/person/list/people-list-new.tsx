import "./people-list-new.css";

import { FormEvent, Fragment, useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getApiContent } from "@services/user-service";
import { getCurrenUser } from "@services/auth-service";
import { isAdmin } from "@features/user";
import { getCountryCode } from "@utils/country-utils";
import type { Country } from "../../../types/country";
import {
    apiQuery, COUNT_COLUMNS, CountKey, countColumns, hasFilters, LETTERS, lifeYears, parsePeopleState, PeopleState, ROLE_FILTERS, roleNames,
    ROWS, Sort, startsDescending, withPeopleState, YearRange,
} from "./people-list-state";

interface PersonRow {
    id: number; name: string; alt_name: string | null; dob: number | null; dod: number | null;
    nationality: { id: number; name: string } | null; counts: Record<CountKey, number>; roles: number[];
}
interface PeoplePage { total: number; page: number; rows: number; people: PersonRow[] }

const n = (v: number) => v.toLocaleString("fi-FI").replace(/\s/g, " ");
const fetchJson = async <T,>(url: string): Promise<T> => (await getApiContent(url, getCurrenUser())).data;
const SORT_OPTIONS: { value: string; label: string }[] = [
    { value: "nimi", label: "Nimi A–Ö" }, { value: "-nimi", label: "Nimi Ö–A" },
    { value: "syntynyt", label: "Vanhimmat ensin" }, { value: "-syntynyt", label: "Nuorimmat ensin" },
    { value: "kansallisuus", label: "Kansallisuus" },
    ...COUNT_COLUMNS.map(c => ({ value: `-${c.sort}`, label: `Eniten: ${c.label.toLowerCase()}` })),
];

const Flag = ({ name }: { name: string }) => {
    const code = getCountryCode(name);
    return code === "UNKNOWN" ? null : <img className="ppl-flag" alt="" src={`https://hatscripts.github.io/circle-flags/flags/${code.toLowerCase()}.svg`} />;
};

/** The people list in the identity style, under trial for admins (people-list.md). */
export const PeopleListNew = () => {
    const [params, setParams] = useSearchParams();
    const state = parsePeopleState(params);
    const user = useMemo(() => getCurrenUser(), []);
    // The nameless record is shown only to admins, so it can be fixed (people-list.md).
    const admin = isAdmin(user);
    const update = (changes: Partial<PeopleState>, replace = false) =>
        setParams(withPeopleState(new URLSearchParams(window.location.search), changes), { replace });

    const query = apiQuery(state, admin);
    const { data, isError, isFetching, isPlaceholderData, refetch } = useQuery<PeoplePage>({
        queryKey: ["peopleindex", query], queryFn: () => fetchJson(`peopleindex?${query}`), placeholderData: keepPreviousData,
    });
    const { data: all } = useQuery<PeoplePage>({
        // the same people as the list counts (an admin's list includes the nameless record)
        queryKey: ["peopleindex", "all", admin], queryFn: () => fetchJson(`peopleindex?rows=50${admin ? "&unnamed=1" : ""}`), staleTime: 10 * 60 * 1000,
    });
    const { data: countries = [] } = useQuery<Country[]>({ queryKey: ["nationalities"], queryFn: () => fetchJson("countries"), staleTime: Infinity });
    useEffect(() => { document.title = "Henkilöt"; }, []);

    const columns = countColumns(state.rooli);
    const filtered = hasFilters(state);
    const people = data?.people ?? [];
    const first = data && data.total > 0 ? (data.page - 1) * data.rows + 1 : 0;
    const last = data ? Math.min(data.total, data.page * data.rows) : 0;
    const pages = data ? Math.max(1, Math.ceil(data.total / data.rows)) : 1;
    const sortBy = (sort: Sort) => update({
        jarjestys: sort, laskeva: state.jarjestys === sort ? !state.laskeva : startsDescending(sort), sivu: 1,
    });
    const goTo = (sivu: number) => {
        update({ sivu });
        document.getElementById("ppl-count")?.scrollIntoView({ block: "start" });
    };
    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const text = (k: string) => String(f.get(k) ?? "").trim();
        const year = (k: string) => (/^\d{1,4}$/.test(text(k)) ? Number(text(k)) : null);
        const r: YearRange = { from: year("born-from"), to: year("born-to") };
        update({ haku: text("haku"), syntynyt: r.from === null && r.to === null ? null : r });
    };
    const header = (sort: Sort, label: string, className: string) => (
        <th className={className} aria-sort={state.jarjestys === sort ? (state.laskeva ? "descending" : "ascending") : "none"}>
            <button type="button" onClick={() => sortBy(sort)}>
                {label}
                <i className={`pi ${state.jarjestys !== sort ? "pi-sort-alt" : state.laskeva ? "pi-sort-amount-down" : "pi-sort-amount-up-alt"}`} aria-hidden="true" />
            </button>
        </th>
    );
    const summary = [
        state.haku && `nimi "${state.haku}"`, state.kirjain && `alkaa ${state.kirjain}`,
        state.rooli && ROLE_FILTERS.find(r => r.slug === state.rooli)!.label.toLowerCase(),
        state.kansallisuus !== null && countries.find(c => c.id === state.kansallisuus)?.name,
        state.syntynyt && `syntynyt ${state.syntynyt.from ?? ""}–${state.syntynyt.to ?? ""}`,
    ].filter(Boolean).join(", ");

    return (
        <main className="ppl" data-people-page="uusi">
            <header className="ppl-head">
                <h1>Henkilöt</h1>
                <p>{all ? `${n(all.total)} kirjailijaa, suomentajaa, toimittajaa, kansitaiteilijaa ja kuvittajaa.` : "Kirjailijat, suomentajat, toimittajat, kansitaiteilijat ja kuvittajat."}</p>
            </header>

            {/* key: the text fields follow the URL (back, Tyhjennä) */}
            <form className="ppl-filters" role="search" aria-label="Rajaa henkilöitä" onSubmit={submit}
                key={`${state.haku}|${JSON.stringify(state.syntynyt)}`}>
                <div className="ppl-fields">
                    <label className="ppl-search">Nimi
                        <input type="search" name="haku" defaultValue={state.haku} autoComplete="off" placeholder="Hae nimellä" />
                    </label>
                    <label>Kansallisuus
                        <select value={state.kansallisuus ?? ""} onChange={e => update({ kansallisuus: e.target.value ? Number(e.target.value) : null })}>
                            <option value="">Kaikki</option>
                            {countries.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </label>
                    <div className="ppl-range" role="group" aria-label="Syntynyt">
                        <span aria-hidden="true">Syntynyt</span>
                        <span className="ppl-range-in">
                            <input name="born-from" inputMode="numeric" pattern="\d{1,4}" maxLength={4} defaultValue={state.syntynyt?.from ?? ""}
                                aria-label="Syntynyt, vuodesta" placeholder="vuodesta" />
                            <span aria-hidden="true">–</span>
                            <input name="born-to" inputMode="numeric" pattern="\d{1,4}" maxLength={4} defaultValue={state.syntynyt?.to ?? ""}
                                aria-label="Syntynyt, vuoteen" placeholder="vuoteen" />
                        </span>
                    </div>
                    <button type="submit" className="ppl-go">Hae</button>
                    {filtered && <button type="button" className="ppl-link" onClick={() => setParams(new URLSearchParams())}>Tyhjennä rajaukset</button>}
                </div>
                <div className="ppl-chiprow" role="group" aria-label="Rooli">
                    <span className="ppl-chiplabel">Rooli</span>
                    <span className="ppl-chips">
                        <button type="button" className="ppl-chip" aria-pressed={state.rooli === null}
                            onClick={() => update({ rooli: null, ...(COUNT_COLUMNS.some(c => c.sort === state.jarjestys) ? { jarjestys: "nimi", laskeva: false } : {}) })}>Kaikki</button>
                        {ROLE_FILTERS.map(r => (
                            <button key={r.slug} type="button" className="ppl-chip" aria-pressed={state.rooli === r.slug}
                                onClick={() => update({ rooli: r.slug, ...(COUNT_COLUMNS.some(c => c.sort === state.jarjestys) ? { jarjestys: "nimi", laskeva: false } : {}) })}>{r.label}</button>
                        ))}
                    </span>
                </div>
                <div className="ppl-chiprow ppl-letters" role="group" aria-label="Nimen alkukirjain">
                    <span className="ppl-chiplabel">Alkaa</span>
                    <span className="ppl-chips">
                        <button type="button" aria-pressed={state.kirjain === null} onClick={() => update({ kirjain: null })}>Kaikki</button>
                        {LETTERS.map(l => <button key={l} type="button" aria-pressed={state.kirjain === l} onClick={() => update({ kirjain: l })}>{l}</button>)}
                    </span>
                </div>
            </form>

            <section className="ppl-results" aria-labelledby="ppl-count" aria-busy={isFetching}>
                <div className="ppl-rhead">
                    <p id="ppl-count" role="status">
                        {data && !isPlaceholderData
                            ? <><b>{n(data.total)} {data.total === 1 ? "henkilö" : "henkilöä"}</b>{summary && <span> {summary}</span>}</>
                            : "Haetaan…"}
                    </p>
                    <span className="ppl-tools">
                        <label className="ppl-sort">Järjestys
                            <select value={`${state.laskeva ? "-" : ""}${state.jarjestys}`} onChange={e => {
                                const v = e.target.value;
                                update({ jarjestys: v.replace(/^-/, "") as Sort, laskeva: v.startsWith("-"), sivu: 1 });
                            }}>
                                {!SORT_OPTIONS.some(o => o.value === `${state.laskeva ? "-" : ""}${state.jarjestys}`) && (
                                    <option value={`${state.laskeva ? "-" : ""}${state.jarjestys}`}>Valittu järjestys</option>
                                )}
                                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                            </select>
                        </label>
                        <label>Rivejä
                            <select value={state.riveja} onChange={e => update({ riveja: Number(e.target.value), sivu: 1 })}>
                                {ROWS.map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                        </label>
                    </span>
                </div>

                {isError ? (
                    // what happened, and a way out, instead of a spinner that never stops (people-list.md)
                    <div className="ppl-err" role="alert">
                        Henkilöitä ei saatu haettua.
                        <div className="ppl-err-actions">
                            <button type="button" onClick={() => refetch()}>Yritä uudelleen</button>
                            <button type="button" className="ppl-link" onClick={() => setParams(new URLSearchParams())}>palaa nimijärjestykseen</button>
                        </div>
                    </div>
                ) : data && data.total === 0 ? (
                    <p className="ppl-empty">Rajauksilla ei löytynyt henkilöitä. <button type="button" className="ppl-link" onClick={() => setParams(new URLSearchParams())}>Tyhjennä rajaukset</button></p>
                ) : data && (
                    <table className="ppl-table">
                        <thead>
                            <tr>
                                {header("nimi", "Nimi", "ppl-name")}
                                {header("syntynyt", "Elinvuodet", "ppl-y")}
                                {header("kansallisuus", "Kansallisuus", "ppl-nat")}
                                {columns.map(c => <Fragment key={c.sort}>{header(c.sort, c.label, "ppl-n")}</Fragment>)}
                                <th className="ppl-roles">Roolit</th>
                            </tr>
                        </thead>
                        <tbody>
                            {people.map(p => {
                                const nameless = !p.name?.trim();
                                const cardCounts = COUNT_COLUMNS.filter(c => p.counts[c.key] > 0)
                                    .map(c => `${n(p.counts[c.key])} ${p.counts[c.key] === 1 ? c.one : c.many}`).join(", ");
                                return (
                                    <tr key={p.id}>
                                        <td className={`ppl-name${nameless ? " ppl-nameless" : ""}`}>
                                            <Link to={`/people/${p.id}`}>{nameless ? `nimetön henkilö (id ${p.id})` : p.name}</Link>
                                        </td>
                                        <td className="ppl-y">{lifeYears(p.dob, p.dod)}</td>
                                        <td className="ppl-nat">{p.nationality && <><Flag name={p.nationality.name} />{p.nationality.name}</>}</td>
                                        {columns.map(c => (
                                            <td key={c.key} className={`ppl-n${p.counts[c.key] === 0 ? " ppl-zero" : ""}`}>{n(p.counts[c.key])}</td>
                                        ))}
                                        {/* on a phone the card lists every count that isn't zero (people-list.md) */}
                                        <td className="ppl-cardcounts">{cardCounts}</td>
                                        <td className="ppl-roles">{roleNames(p.roles)}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}

                {data && data.total > 0 && (
                    <nav className="ppl-paging" aria-label="Sivut">
                        <span>Näytetään {n(first)}–{n(last)} / {n(data.total)}</span>
                        <span className="ppl-pages">
                            <button type="button" disabled={state.sivu <= 1} onClick={() => goTo(state.sivu - 1)}>‹ Edellinen</button>
                            <span>Sivu {n(state.sivu)} / {n(pages)}</span>
                            <button type="button" disabled={state.sivu >= pages} onClick={() => goTo(state.sivu + 1)}>Seuraava ›</button>
                        </span>
                    </nav>
                )}
            </section>
        </main>
    );
};
