import "../../work/bookindex/book-index-new.css";

import { FormEvent, Fragment, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getApiContent } from "@services/user-service";
import { getCurrenUser } from "@services/auth-service";
import { StoryRows } from "../rows/story-rows";
import { byRole, personName, StoryRowData } from "../rows/story-rows-utils";
import type { Country } from "../../../types/country";
import {
    apiQuery, countText, hasFilters, otherRole, parseShortState, ROLES, ROWS, ShortState, SORTS, TYPES, TypeSlug, withShortState, YearRange,
} from "./short-index-state";

interface ShortPage { total: number; page: number; rows: number; shorts: StoryRowData[] }
type Magazine = { id: number; name: string };

const n = (v: number) => v.toLocaleString("fi-FI").replace(/\s/g, " ");
const fetchJson = async <T,>(url: string): Promise<T> => (await getApiContent(url, getCurrenUser())).data;

/** Consecutive stories with the same first writer, in the order the server sorted them; the key carries the position. */
const writerGroups = (shorts: StoryRowData[]) =>
    shorts.reduce<{ key: string; name: string; id?: number; rows: StoryRowData[] }[]>((groups, s) => {
        const w = byRole(s, 1)[0];
        const who = w ? `p${w.id}` : "none";
        const last = groups[groups.length - 1];
        if (last && last.key.endsWith(`:${who}`)) last.rows.push(s);
        else groups.push({ key: `${groups.length}:${who}`, name: w ? personName(w) : "Kirjoittaja ei tiedossa", id: w?.id, rows: [s] });
        return groups;
    }, []);

const RangeFields = ({ value }: { value: YearRange | null }) => (
    <div className="bn-range" role="group" aria-label="Vuodet">
        <span className="bn-flabel" aria-hidden="true">Vuodet</span>
        <span className="bn-range-in">
            <input name="from" inputMode="numeric" pattern="\d{1,4}" maxLength={4} defaultValue={value?.from ?? ""} aria-label="Vuodet, vuodesta" placeholder="vuodesta" />
            <span aria-hidden="true">–</span>
            <input name="to" inputMode="numeric" pattern="\d{1,4}" maxLength={4} defaultValue={value?.to ?? ""} aria-label="Vuodet, vuoteen" placeholder="vuoteen" />
        </span>
    </div>
);

/** The short story index in the identity style, under trial for admins (short-index.md, the book index's pattern). */
export const ShortIndexNew = () => {
    const [params, setParams] = useSearchParams();
    const state = parseShortState(params);
    const [more, setMore] = useState(false);
    const update = (changes: Partial<ShortState>) => setParams(withShortState(new URLSearchParams(window.location.search), changes));

    const query = apiQuery(state);
    const { data, isError, isFetching, isPlaceholderData, refetch } = useQuery<ShortPage>({
        queryKey: ["shortindex", query], queryFn: () => fetchJson(`shortindex?${query}`), placeholderData: keepPreviousData,
    });
    const { data: all } = useQuery<ShortPage>({ queryKey: ["shortindex", "all"], queryFn: () => fetchJson("shortindex?rows=25"), staleTime: 10 * 60 * 1000 });
    const { data: magazines = [] } = useQuery<Magazine[]>({ queryKey: ["magazines"], queryFn: () => fetchJson("magazines"), staleTime: Infinity });
    const { data: countries = [] } = useQuery<Country[]>({ queryKey: ["nationalities"], queryFn: () => fetchJson("countries"), staleTime: Infinity });
    useEffect(() => { document.title = "Novellit ja artikkelit"; }, []);

    const submit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const text = (k: string) => String(f.get(k) ?? "").trim();
        const year = (k: string) => (/^\d{1,4}$/.test(text(k)) ? Number(text(k)) : null);
        const r: YearRange = { from: year("from"), to: year("to") };
        update({ henkilo: text("henkilo"), nimi: text("nimi"), alkunimi: text("alkunimi"), vuodet: r.from === null && r.to === null ? null : r });
    };
    const toggle = (t: TypeSlug) => update({ tyyppi: state.tyyppi.includes(t) ? state.tyyppi.filter(x => x !== t) : [...state.tyyppi, t] });
    const clear = () => setParams(new URLSearchParams());
    const goTo = (sivu: number) => {
        update({ sivu });
        document.getElementById("bn-count")?.scrollIntoView({ block: "start" });
    };
    const filtered = hasFilters(state);
    const shorts = data?.shorts ?? [];
    const first = data && data.total > 0 ? (data.page - 1) * data.rows + 1 : 0;
    const last = data ? Math.min(data.total, data.page * data.rows) : 0;
    const pages = data ? Math.max(1, Math.ceil(data.total / data.rows)) : 1;
    const groups = state.ryhmittely ? writerGroups(shorts) : [{ key: "all", name: "", id: undefined, rows: shorts }];
    const summary = [
        state.henkilo && `henkilö "${state.henkilo}"${state.rooli ? ` (${ROLES.find(r => r.slug === state.rooli)!.label.toLowerCase()})` : ""}`,
        state.nimi && `nimi "${state.nimi}"`, state.alkunimi && `alkuperäinen nimi "${state.alkunimi}"`,
        state.vuodet && `${state.vuodet.from ?? ""}–${state.vuodet.to ?? ""}`,
        state.lehti !== null && magazines.find(m => m.id === state.lehti)?.name,
        state.kansallisuus !== null && countries.find(c => c.id === state.kansallisuus)?.name,
        // one picked type is named by the count itself
        ...(state.tyyppi.length > 1 ? state.tyyppi.map(t => TYPES.find(x => x.slug === t)!.label.toLowerCase()) : []),
        state.palkitut && "palkitut",
    ].filter(Boolean).join(", ");
    // why a hit is there when the searched person didn't write it (short-index.md)
    const note = (s: StoryRowData) => {
        const label = state.henkilo ? otherRole(s.matched_roles ?? [], state.henkilo) : null;
        return label ? <p className="bn-s"><span className="bn-ed-l">{label}</span></p> : null;
    };

    return (
        <main className="bn" data-shortindex-page="uusi">
            <header className="bn-head">
                <h1>Novellit ja artikkelit</h1>
                <p>{all ? `Kaikki bibliografian ${n(all.total)} novellia ja artikkelia.` : "Kaikki bibliografian novellit ja artikkelit."} Rajaa hakua alla;
                    ilman rajauksia näet kaikki nimen mukaan.</p>
            </header>

            {/* key: the text fields follow the URL (back, Tyhjennä); chips don't reset what is being typed */}
            <form className={`bn-filters${more ? " bn-more" : ""}`} role="search" aria-label="Rajaa novelleja" onSubmit={submit}
                key={[state.henkilo, state.nimi, state.alkunimi, JSON.stringify(state.vuodet)].join("|")}>
                <div className="bn-fields">
                    <label>Henkilö<input name="henkilo" defaultValue={state.henkilo} autoComplete="off" /></label>
                    <label>Nimi<input name="nimi" defaultValue={state.nimi} autoComplete="off" /></label>
                    {/* every role by default, as the current search; the role narrows it (decided) */}
                    <label className="bn-extra">Henkilön rooli
                        <select value={state.rooli ?? ""} onChange={e => update({ rooli: (e.target.value || null) as ShortState["rooli"] })}>
                            <option value="">Kaikki roolit</option>
                            {ROLES.map(r => <option key={r.slug} value={r.slug}>{r.label}</option>)}
                        </select>
                    </label>
                    <label className="bn-extra">Alkuperäinen nimi<input name="alkunimi" defaultValue={state.alkunimi} autoComplete="off" /></label>
                    <div className="bn-extra"><RangeFields value={state.vuodet} /></div>
                    <label className="bn-extra">Lehti
                        <select value={state.lehti ?? ""} onChange={e => update({ lehti: e.target.value ? Number(e.target.value) : null })}>
                            <option value="">Kaikki</option>
                            {[...magazines].sort((a, b) => a.name.localeCompare(b.name, "fi")).map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                        </select>
                    </label>
                    {/* the credited writer's country, as in the book index */}
                    <label className="bn-extra">Kansallisuus
                        <select value={state.kansallisuus ?? ""} onChange={e => update({ kansallisuus: e.target.value ? Number(e.target.value) : null })}>
                            <option value="">Kaikki</option>
                            {countries.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </label>
                </div>
                <button type="button" className="bn-more-btn" aria-expanded={more} onClick={() => setMore(m => !m)}>
                    <i className={`pi pi-chevron-${more ? "up" : "down"}`} aria-hidden="true" />{more ? "Vähemmän rajauksia" : "Lisää rajauksia"}
                </button>
                <div className="bn-chiprow bn-extra" role="group" aria-label="Tyyppi">
                    <span className="bn-chiplabel">Tyyppi</span>
                    <span className="bn-chips">{TYPES.map(t => (
                        <button key={t.slug} type="button" className="bn-chip" aria-pressed={state.tyyppi.includes(t.slug)} onClick={() => toggle(t.slug)}>{t.label}</button>
                    ))}</span>
                </div>
                <div className="bn-actions">
                    <label className="bn-check bn-extra">
                        <input type="checkbox" checked={state.palkitut} onChange={e => update({ palkitut: e.target.checked })} />Vain palkitut
                    </label>
                    {filtered && <button type="button" className="bn-link" onClick={clear}>Tyhjennä</button>}
                    <button type="submit" className="bn-go">Hae</button>
                </div>
            </form>

            <section className="bn-results" aria-labelledby="bn-count" aria-busy={isFetching}>
                <div className="bn-rhead">
                    <p id="bn-count" role="status">
                        {data && !isPlaceholderData
                            ? <><b>{countText(data.total, state.tyyppi)}</b>{filtered && summary && <span> {summary}</span>}</>
                            : "Haetaan…"}
                    </p>
                    <div className="bn-tools">
                        <label>Järjestys
                            <select value={state.jarjestys} onChange={e => update({ jarjestys: e.target.value as ShortState["jarjestys"] })}>
                                {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                            </select>
                        </label>
                        <label className="bn-check">
                            {/* grouping by writer needs the writer order */}
                            <input type="checkbox" checked={state.ryhmittely}
                                onChange={e => update(e.target.checked ? { ryhmittely: true, jarjestys: "kirjoittaja" } : { ryhmittely: false })} />Ryhmittele kirjoittajittain
                        </label>
                    </div>
                </div>

                {isError ? (
                    <div className="bn-err" role="alert">Novelleja ei saatu haettua.<button type="button" onClick={() => refetch()}>Yritä uudelleen</button></div>
                ) : data && data.total === 0 ? (
                    <p className="bn-empty">Haulla ei löytynyt novelleja. {filtered && <button type="button" className="bn-link" onClick={clear}>Tyhjennä rajaukset</button>}</p>
                ) : (
                    groups.map(g => (
                        <Fragment key={g.key}>
                            {state.ryhmittely && <h2 className="bn-group">{g.id ? <Link to={`/people/${g.id}`}>{g.name}</Link> : g.name}<small>{g.rows.length}</small></h2>}
                            <StoryRows shorts={g.rows} highlight={state.henkilo || undefined} maxPlaces={3} note={note}
                                showType={s => s.type?.id !== 1} />
                        </Fragment>
                    ))
                )}

                {data && data.total > 0 && (
                    <nav className="bn-paging" aria-label="Sivut">
                        <span>Näytetään {n(first)}–{n(last)} / {n(data.total)}</span>
                        <span className="bn-pages">
                            <button type="button" disabled={state.sivu <= 1} onClick={() => goTo(state.sivu - 1)}>‹ Edellinen</button>
                            <span>Sivu {n(state.sivu)} / {n(pages)}</span>
                            <button type="button" disabled={state.sivu >= pages} onClick={() => goTo(state.sivu + 1)}>Seuraava ›</button>
                        </span>
                        <label>Rivejä
                            <select value={state.riveja} onChange={e => update({ riveja: Number(e.target.value), sivu: 1 })}>
                                {ROWS.map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                        </label>
                    </nav>
                )}
            </section>
        </main>
    );
};
