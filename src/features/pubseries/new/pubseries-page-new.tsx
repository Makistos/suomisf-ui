import "./pubseries-new.css";

import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SpeedDial } from "primereact/speeddial";
import { FormDialog } from "@components/forms/form-dialog";
import { FormTitle } from "@components/forms/form-field";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { Toast } from "primereact/toast";

import { getApiContent, HttpStatusResponse } from "@services/user-service";
import { getCurrenUser } from "@services/auth-service";
import { isAdmin } from "@features/user";
import { getGenreColors } from "@features/genre/utils/genre-colors";
import { EditionRows } from "@features/edition/rows/edition-rows";
import type { EditionRow } from "@features/edition/rows/edition-rows-utils";
import { deletePubseries } from "@api/pubseries/delete-pubseries";
import { LoadError } from "@components/load-error";
import { safeHtml } from "@utils/safe-html";
import { PubseriesForm } from "../components/pubseries-form";
import type { Pubseries } from "../types";
import { editionsQuery, parseSeriesState, ROWS, SERIES_SORTS, SeriesState, withSeriesState } from "./pubseries-state";

type Person = { id: number; name: string; alt_name: string | null };
interface Summary {
    id: number; name: string; description: string | null; links: { link: string; description: string | null }[];
    publisher: { id: number; name: string } | null; editions: number; first_year: number | null; last_year: number | null; numbered: boolean;
    genres: { abbr: string; name: string; works: number }[]; authors: (Person & { editions: number })[];
}
interface EditionsPage {
    total: number; page: number; rows: number; numbered: boolean; editions: EditionRow[];
    own: { editions: number; wishlisted: number } | null;
}

const n = (v: number) => v.toLocaleString("fi-FI").replace(/\s/g, " ");
const fetchJson = async <T,>(url: string): Promise<T> => (await getApiContent(url, getCurrenUser())).data;
const personName = (p: Person) => p.alt_name || (p.name.includes(", ") ? p.name.split(", ").reverse().join(" ") : p.name);
const GENRES_SHOWN = 6;
/** "Omistat 3 näistä kirjoista; muistilistallasi 1.", as on the publisher page. */
const ownLine = (own: NonNullable<EditionsPage["own"]>) => [
    own.editions > 0 && `Omistat ${n(own.editions)} näistä kirjoista`,
    own.wishlisted > 0 && (own.editions > 0 ? `muistilistallasi ${n(own.wishlisted)}` : `Muistilistallasi ${n(own.wishlisted)} näistä kirjoista`),
].filter(Boolean).join("; ") + ".";

/** A publisher series in the identity style, under trial for admins (pubseries.md). */
export const PubseriesPageNew = () => {
    const { itemId } = useParams();
    const [params, setParams] = useSearchParams();
    const state = parseSeriesState(params);
    const user = useMemo(() => getCurrenUser(), []);
    const admin = isAdmin(user);
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const toast = useRef<Toast>(null);
    const [editing, setEditing] = useState(false);
    const [allGenres, setAllGenres] = useState(false);
    const update = (changes: Partial<SeriesState>) => setParams(withSeriesState(new URLSearchParams(window.location.search), changes));

    const summary = useQuery<Summary>({ queryKey: ["pubseries-summary", itemId], queryFn: () => fetchJson(`pubseries/${itemId}/summary`) });
    const q = editionsQuery(state);
    const editions = useQuery<EditionsPage>({
        queryKey: ["pubseries-editions", itemId, q], queryFn: () => fetchJson(`pubseries/${itemId}/editions?${q}`), placeholderData: keepPreviousData,
    });
    // the edit form wants the whole series record: loaded only when an admin opens it
    const full = useQuery<Pubseries>({ queryKey: ["pubseries", itemId], queryFn: () => fetchJson(`pubseries/${itemId}`), enabled: editing });
    const s = summary.data;
    useEffect(() => { if (s?.name) document.title = s.name; }, [s?.name]);

    const { mutate: remove } = useMutation({
        mutationFn: (id: number) => deletePubseries(id),
        onSuccess: (r: HttpStatusResponse) => {
            if (r.status === 200) navigate(-1);
            else toast.current?.show({ severity: "error", summary: "Sarjan poisto ei onnistunut", detail: r.response, life: 6000 });
        },
    });

    if (summary.error) return <LoadError error={summary.error} notFoundTitle="Kustantajan sarjaa ei löytynyt" onRetry={() => summary.refetch()} />;

    const page = editions.data;
    const numbered = page?.numbered ?? s?.numbered ?? false;
    const years = s && s.first_year !== null ? (s.first_year === s.last_year ? ` ${s.first_year}` : ` ${s.first_year}–${s.last_year}`) : "";
    const first = page && page.total > 0 ? (page.page - 1) * page.rows + 1 : 0;
    const last = page ? Math.min(page.total, page.page * page.rows) : 0;
    const pages = page ? Math.max(1, Math.ceil(page.total / page.rows)) : 1;
    const goTo = (sivu: number) => {
        update({ sivu });
        document.getElementById("psr-books")?.scrollIntoView({ block: "start" });
    };
    const genres = s ? (allGenres ? s.genres : s.genres.slice(0, GENRES_SHOWN)) : [];

    return (
        <main className="psr" data-pubseries-page="uusi">
            <Toast ref={toast} />
            {admin && s && (
                <>
                    <ConfirmDialog />
                    <SpeedDial className="fixed-dial" direction="up" showIcon="pi pi-plus" hideIcon="pi pi-times" buttonClassName="p-button-primary"
                        model={[
                            { label: "Muokkaa", icon: "pi pi-fw pi-pencil", command: () => setEditing(true) },
                            {
                                // the backend refuses a series that still has books
                                label: "Poista", icon: "pi pi-fw pi-trash", disabled: s.editions > 0,
                                // guarded here too: a disabled item still runs its command when a click event reaches it
                                command: () => { if (s.editions === 0) confirmDialog({
                                    message: "Haluatko varmasti poistaa sarjan?", header: "Varmistus", icon: "pi pi-exclamation-triangle",
                                    acceptClassName: "p-button-danger", accept: () => remove(s.id),
                                }); },
                            },
                        ]} />
                    <FormDialog visible={editing} header={<FormTitle action="Muokkaa kustantajan sarjaa" name={full.data?.name} />} maximizable blockScroll className="w-full xl:w-6"
                        onHide={() => { setEditing(false); queryClient.invalidateQueries({ queryKey: ["pubseries-summary", itemId] }); }}>
                        {full.data && <PubseriesForm pubseries={full.data} onSubmitCallback={() => {
                            setEditing(false);
                            queryClient.invalidateQueries({ queryKey: ["pubseries-summary", itemId] });
                            queryClient.invalidateQueries({ queryKey: ["pubseries", itemId] });
                        }} />}
                    </FormDialog>
                </>
            )}

            <nav className="psr-crumbs" aria-label="Murupolku">
                <Link to="/pubseries">Kustantajien sarjat</Link>{s?.publisher && <> / <Link to={`/publishers/${s.publisher.id}`}>{s.publisher.name}</Link></>} /
            </nav>
            {!s ? <p className="psr-empty" role="status">Haetaan…</p> : (
                <>
                    <div className="psr-top">
                        <header className="psr-head">
                            <h1>{s.name}</h1>
                            <span className="psr-kind">Kustantajan sarja</span>
                            <p className="psr-facts">
                                {s.publisher && <><Link to={`/publishers/${s.publisher.id}`}>{s.publisher.name}</Link>. </>}
                                {s.editions > 0
                                    ? <><b>{n(s.editions)} {s.editions === 1 ? "kirja" : "kirjaa"}{years}</b>, {s.numbered ? "numeroitu sarja" : "numeroimaton sarja"}.</>
                                    : "Sarjassa ei ole vielä kirjoja."}
                            </p>
                            {s.description && <div className="psr-desc html-content" dangerouslySetInnerHTML={safeHtml(s.description)} />}
                            {s.links.length > 0 && (
                                <ul className="psr-links">{s.links.map(l => (
                                    <li key={l.link}><i className="pi pi-external-link" aria-hidden="true" />
                                        <a href={l.link} target="_blank" rel="noopener noreferrer">{l.description || l.link}</a></li>
                                ))}</ul>
                            )}
                        </header>
                        {(s.genres.length > 0 || s.authors.length > 0) && (
                            <aside className="psr-side" aria-label="Sarjan genret ja kirjoittajat">
                                {s.genres.length > 0 && (
                                    <div>
                                        <h2>Genret</h2>
                                        <p className="psr-snote">Teoksia; teoksella voi olla useampi genre.</p>
                                        {genres.map(g => (
                                            <div className="psr-gbar" key={g.abbr}>
                                                <span>{g.name}</span>
                                                <span className="psr-track" aria-hidden="true">
                                                    <i style={{ width: `${(g.works / s.genres[0].works) * 100}%`, background: getGenreColors([g.abbr])[0] ?? "#6C757D" }} />
                                                </span>
                                                <b>{n(g.works)}</b>
                                            </div>
                                        ))}
                                        {s.genres.length > GENRES_SHOWN && (
                                            <button type="button" className="psr-link" aria-expanded={allGenres} onClick={() => setAllGenres(!allGenres)}>
                                                {allGenres ? "Näytä vähemmän" : `${s.genres.length} genreä kaikkiaan`}
                                            </button>
                                        )}
                                    </div>
                                )}
                                {s.authors.length > 0 && (
                                    <div>
                                        <h2>Kirjoittajat</h2>
                                        <p className="psr-snote">Eniten kirjoja sarjassa.</p>
                                        <ul className="psr-authors">{s.authors.map(a => (
                                            <li key={a.id}><Link to={`/people/${a.id}`}>{personName(a)}</Link><span>{n(a.editions)}</span></li>
                                        ))}</ul>
                                    </div>
                                )}
                            </aside>
                        )}
                    </div>

                    {s.editions > 0 && (
                        <section className="psr-list" aria-labelledby="psr-books" aria-busy={editions.isFetching}>
                            <div className="psr-tools">
                                <p id="psr-books" role="status">
                                    {page && !editions.isPlaceholderData ? <><b>{n(page.total)} {page.total === 1 ? "kirja" : "kirjaa"}</b>
                                        {state.jarjestys === "sarja" && <span> {numbered ? "sarjan numerojärjestyksessä" : "ilmestymisjärjestyksessä"}</span>}</> : "Haetaan…"}
                                </p>
                                <span>
                                    <label>Järjestys
                                        <select value={state.jarjestys} onChange={e => update({ jarjestys: e.target.value as SeriesState["jarjestys"] })}>
                                            {SERIES_SORTS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                                        </select>
                                    </label>
                                    {/* text first; the covers are an option (decided) */}
                                    <span className="psr-view" role="group" aria-label="Näkymä">
                                        <button type="button" aria-pressed={!state.kannet} onClick={() => update({ kannet: false })}>Lista</button>
                                        <button type="button" aria-pressed={state.kannet} onClick={() => update({ kannet: true })}>Kannet</button>
                                    </span>
                                </span>
                            </div>
                            {page?.own && !editions.isPlaceholderData && (page.own.editions > 0 || page.own.wishlisted > 0) && (
                                <p className="psr-facts"><i className="pi pi-star-fill" aria-hidden="true" /> {ownLine(page.own)}</p>
                            )}
                            {editions.isError ? (
                                <div className="psr-err" role="alert">Kirjoja ei saatu haettua.<button type="button" onClick={() => editions.refetch()}>Yritä uudelleen</button></div>
                            ) : page && (
                                <EditionRows editions={page.editions} series={s.id} covers={state.kannet}
                                    byYear={false} byDecade={state.jarjestys === "sarja" && !numbered} />
                            )}
                            {page && page.total > 0 && (
                                <nav className="psr-paging" aria-label="Sivut">
                                    <span>Näytetään {n(first)}–{n(last)} / {n(page.total)}</span>
                                    {pages > 1 && (
                                        <span className="psr-pages">
                                            <button type="button" disabled={state.sivu <= 1} onClick={() => goTo(state.sivu - 1)}>‹ Edellinen</button>
                                            <span>Sivu {n(state.sivu)} / {n(pages)}</span>
                                            <button type="button" disabled={state.sivu >= pages} onClick={() => goTo(state.sivu + 1)}>Seuraava ›</button>
                                        </span>
                                    )}
                                    <label>Rivejä
                                        <select value={state.riveja} onChange={e => update({ riveja: Number(e.target.value) })}>
                                            {ROWS.map(r => <option key={r} value={r}>{r}</option>)}
                                        </select>
                                    </label>
                                </nav>
                            )}
                        </section>
                    )}
                </>
            )}
        </main>
    );
};
