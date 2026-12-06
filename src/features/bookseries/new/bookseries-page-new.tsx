import "../../work/bookindex/book-index-new.css";
import "./bookseries-new.css";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { SpeedDial } from "primereact/speeddial";
import { FormDialog } from "@components/forms/form-dialog";
import { FormTitle } from "@components/forms/form-field";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { Toast } from "primereact/toast";

import { deleteApiContent, getApiContent } from "@services/user-service";
import { getCurrenUser } from "@services/auth-service";
import { isAdmin } from "@features/user";
import { GenreBars } from "@components/genre-bars";
import { LoadError } from "@components/load-error";
import { safeHtml } from "@utils/safe-html";
import { thumbUrl } from "@utils/cover-url";
import { IndexPage, WorkRow } from "../../work/bookindex/work-row";
import { BookseriesForm } from "../components/bookseries-form";
import type { Bookseries } from "../types";
import { tagsByType } from "../../work/utils/work-facts";
import type { SfTag } from "../../tag/types";
import { OwnerAdaptations, useOwnerAdaptations } from "../../adaptations/work-adaptations";
import { AddAdaptationButton, AddAdaptationDialog } from "../../adaptations/add-adaptation-dialog";
import { EditAdaptationsButton } from "../../adaptations/edit-adaptations-dialog";
import { withoutAdaptationLinks } from "../../adaptations/utils/adaptation-links";
import { booksQuery, parseSeriesState, personName, publishedBeforeEarlier, SERIES_SORTS, SeriesState, withSeriesState } from "./bookseries-state";

type Person = { id: number; name: string; alt_name: string | null };
interface SubSeries { id: number; name: string; orig_name: string | null; works: number; sub_works: number; first_year: number | null; last_year: number | null }
interface Summary {
    id: number; name: string; orig_name: string | null; description: string | null; links: { link: string; description: string | null }[];
    partof: { id: number; name: string } | null; authors: Person[]; works: number; sub_works: number; first_fi_year: number | null;
    tags: SfTag[]; publishers: { id: number; name: string; works: number }[]; genres: { abbr: string; name: string; works: number }[]; subseries: SubSeries[];
}

const n = (v: number) => v.toLocaleString("fi-FI").replace(/\s/g, " ");
const fetchJson = async <T,>(url: string): Promise<T> => (await getApiContent(url, getCurrenUser())).data;
const plural = (v: number, one: string, many: string) => `${n(v)} ${v === 1 ? one : many}`;
const span = (a: number | null, b: number | null) => (a === null ? "" : a === b ? String(a) : `${a}–${b}`);
const GENRES_SHOWN = 6;

/** A book series in the identity style, under trial for admins (bookseries.md). */
export const BookseriesPageNew = () => {
    const { itemId } = useParams();
    const id = Number(itemId);
    const [params, setParams] = useSearchParams();
    const state = parseSeriesState(params);
    const user = useMemo(() => getCurrenUser(), []);
    const admin = isAdmin(user);
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const toast = useRef<Toast>(null);
    const [form, setForm] = useState<"edit" | "new" | null>(null);
    const update = (changes: Partial<SeriesState>) => setParams(withSeriesState(new URLSearchParams(window.location.search), changes));

    const summary = useQuery<Summary>({ queryKey: ["bookseries-summary", itemId], queryFn: () => fetchJson(`bookseries/${itemId}/summary`) });
    const q = booksQuery(id, state);
    const books = useQuery<IndexPage>({ queryKey: ["bookindex", q], queryFn: () => fetchJson(`bookindex?${q}`), placeholderData: keepPreviousData });
    // the edit form wants the whole series record: loaded only when an admin opens it
    const full = useQuery<Bookseries>({ queryKey: ["bookseries", itemId], queryFn: () => fetchJson(`bookseries/${itemId}`), enabled: form === "edit" });
    const owner = useMemo(() => ({ kind: "bookseries" as const, id: itemId! }), [itemId]);
    const adaptations = useOwnerAdaptations(owner);
    const [addAdaptation, setAddAdaptation] = useState(false);
    const s = summary.data;
    useEffect(() => { if (s?.name) document.title = s.name; }, [s?.name]);

    if (summary.error) return <LoadError error={summary.error} notFoundTitle="Kirjasarjaa ei löytynyt" onRetry={() => summary.refetch()} />;

    const page = books.data;
    const works = page?.works ?? [];
    // one writer: the header names them and the rows leave them out (as the book index does when grouped by author)
    const showAuthor = (s?.authors.length ?? 0) !== 1;
    const early = state.jarjestys === "sarja" ? publishedBeforeEarlier(works) : new Set<number>();
    const pages = page ? Math.max(1, Math.ceil(page.total / page.rows)) : 1;
    const closeForm = () => {
        setForm(null);
        queryClient.invalidateQueries({ queryKey: ["bookseries-summary", itemId] });
        queryClient.invalidateQueries({ queryKey: ["bookseries", itemId] });
    };
    const remove = async () => {
        const result = await deleteApiContent(`bookseries/${id}`);
        if (result.status === 200) {
            queryClient.invalidateQueries({ queryKey: ["bookseries"] });
            navigate(-1);
        } else {
            toast.current?.show({ severity: "error", summary: "Kirjasarjan poisto ei onnistunut", detail: result.response, life: 6000 });
        }
    };
    // the adaptations' own query sits under ["bookseries", id]; the summary holds the links they hide
    const adaptationsChanged = () => {
        queryClient.invalidateQueries({ queryKey: ["bookseries-summary", itemId] });
        queryClient.invalidateQueries({ queryKey: ["bookseries", itemId] });
    };
    const links = s ? withoutAdaptationLinks(s.links, adaptations) : [];
    const subTotal = s ? s.subseries.reduce((sum, c) => sum + c.works + c.sub_works, 0) : 0;
    const pickedGenre = s?.genres.find(g => g.abbr === state.genre);

    return (
        <main className="bsr bn" data-bookseries-page="uusi">
            <Toast ref={toast} />
            {admin && s && (
                <>
                    <ConfirmDialog />
                    <SpeedDial className="fixed-dial" direction="up" showIcon="pi pi-plus" hideIcon="pi pi-times" buttonClassName="p-button-primary"
                        model={[
                            { label: "Uusi kirjasarja", icon: "fa-solid fa-circle-plus", command: () => setForm("new") },
                            { label: "Muokkaa", icon: "fa-solid fa-pen-to-square", command: () => setForm("edit") },
                            // the Sovitukset section holds it once the series has adaptations
                            ...(adaptations.length === 0
                                ? [{ label: "Lisää sovitus", icon: "fa-solid fa-film", command: () => setAddAdaptation(true) }] : []),
                            {
                                // the backend refuses a series that still has works; guarded in the command too, since a disabled item
                                // still runs it when a click event reaches it
                                label: "Poista", icon: "pi pi-trash", disabled: s.works > 0,
                                command: () => { if (s.works === 0) confirmDialog({
                                    message: "Haluatko varmasti poistaa kirjasarjan?", header: "Varmistus", icon: "pi pi-exclamation-triangle",
                                    acceptClassName: "p-button-danger", accept: remove,
                                }); },
                            },
                        ]} />
                    <AddAdaptationDialog owner={owner} visible={addAdaptation} onHide={() => setAddAdaptation(false)} onAdded={adaptationsChanged} />
                    <FormDialog visible={form !== null} onHide={closeForm} header={form === "new" ? <FormTitle action="Uusi kirjasarja" /> : <FormTitle action="Muokkaa kirjasarjaa" name={full.data?.name} />}
                        maximizable blockScroll className="w-full xl:w-6">
                        {form === "new" && <BookseriesForm data={null} onSubmitCallback={closeForm} />}
                        {form === "edit" && full.data && <BookseriesForm data={full.data} onSubmitCallback={closeForm} />}
                    </FormDialog>
                </>
            )}

            <nav className="bsr-crumbs" aria-label="Murupolku">
                <Link to="/bookseries">Kirjasarjat</Link>{s?.partof && <> / <Link to={`/bookseries/${s.partof.id}`}>{s.partof.name}</Link></>} /
            </nav>
            {!s ? <p className="bsr-empty" role="status">Haetaan…</p> : (
                <>
                    <div className="bsr-top">
                        <header className="bsr-head">
                            <h1>{s.name}</h1>
                            {/* only when there is one (the current page rendered an empty heading) */}
                            {s.orig_name && <p className="bsr-orig">{s.orig_name}</p>}
                            <span className="bsr-kind">Kirjasarja</span>
                            {s.partof && <p className="bsr-facts">Osa sarjaa <Link to={`/bookseries/${s.partof.id}`}>{s.partof.name}</Link>.</p>}
                            <p className="bsr-facts">
                                {s.authors.length > 0 && <>{s.authors.map((a, i) => <span key={a.id}>{i > 0 && ", "}<Link to={`/people/${a.id}`}>{personName(a)}</Link></span>)}. </>}
                                {s.works + s.sub_works > 0 ? (
                                    <><b>{plural(s.works, "kirja", "kirjaa")}</b>{s.sub_works > 0 && <> ja {n(s.sub_works)} alasarjoissa</>}
                                        {s.first_fi_year !== null && <>, suomeksi vuodesta {s.first_fi_year}</>}.</>
                                ) : "Sarjassa ei ole vielä kirjoja."}
                                {s.publishers.length > 0 && <> {s.publishers.map((p, i) => <span key={p.id}>{i > 0 && ", "}<Link to={`/publishers/${p.id}`}>{p.name}</Link></span>)}.</>}
                            </p>
                            {s.description && <div className="bsr-desc html-content" dangerouslySetInnerHTML={safeHtml(s.description)} />}
                        </header>
                        {(s.genres.length > 0 || links.length > 0) && (
                            <aside className="bsr-side" aria-label="Sarjan genret ja linkit">
                                {s.genres.length > 0 && (
                                    <div>
                                        <h2>Genret</h2>
                                        <p className="bsr-snote">Teoksia; teoksella voi olla useampi genre.</p>
                                        <GenreBars genres={s.genres} prefix="bsr" picked={state.genre} shown={GENRES_SHOWN} onPick={genre => update({ genre })} />
                                    </div>
                                )}
                                {links.length > 0 && (
                                    <div>
                                        <h2>Linkit</h2>
                                        <ul>{links.map(l => (
                                            <li key={l.link}><i className="pi pi-external-link" aria-hidden="true" />
                                                <a href={l.link} target="_blank" rel="noopener noreferrer">{l.description || l.link}</a></li>
                                        ))}</ul>
                                    </div>
                                )}
                            </aside>
                        )}
                    </div>

                    {s.tags.length > 0 && (
                        // the work page's markup: headings grouped by type, each a link
                        <dl className="bsr-subjects" aria-label="Asiasanat">
                            {tagsByType(s.tags).map(g => (
                                <div key={g.label}>
                                    <dt>{g.label}</dt>
                                    <dd>{g.tags.map((t, i) => <Fragment key={t.id}>{i > 0 && ", "}<Link to={`/tags/${t.id}`}>{t.name}</Link></Fragment>)}</dd>
                                </div>
                            ))}
                        </dl>
                    )}

                    {s.subseries.length > 0 && (
                        <section aria-labelledby="bsr-subs">
                            <div className="bsr-sechead">
                                <h2 id="bsr-subs">Alasarjat<small>{plural(s.subseries.length, "sarja", "sarjaa")}, {plural(subTotal, "kirja", "kirjaa")}</small></h2>
                            </div>
                            <ul className="bsr-subs">
                                {s.subseries.map(c => (
                                    <li key={c.id}>
                                        <Link to={`/bookseries/${c.id}`}>{c.name}</Link>
                                        {c.orig_name && <small><i>{c.orig_name}</i></small>}
                                        <small>{c.works + c.sub_works > 0
                                            ? `${plural(c.works + c.sub_works, "kirja", "kirjaa")}${c.first_year !== null ? `, ${span(c.first_year, c.last_year)}` : ""}`
                                            : "ei kirjoja"}</small>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}

                    {s.works > 0 && (
                        <section className="bsr-books" aria-labelledby="bsr-count" aria-busy={books.isFetching}>
                            <div className="bsr-tools">
                                <p id="bsr-count" role="status">
                                    {page && !books.isPlaceholderData ? <><b>{plural(page.total, "kirja", "kirjaa")}</b>{pickedGenre && <> / {n(s.works)}</>}
                                        <span> {state.jarjestys === "sarja" ? "lukujärjestyksessä" : state.jarjestys === "suomennos" ? "suomennosjärjestyksessä" : "nimen mukaan"}</span>
                                        {pickedGenre && <> · <button type="button" className="bsr-fgenre" aria-label="Poista genrerajaus" onClick={() => update({ genre: "" })}>{pickedGenre.name} ×</button></>}</> : "Haetaan…"}
                                </p>
                                <span>
                                    <label>Järjestys
                                        <select value={state.jarjestys} onChange={e => update({ jarjestys: e.target.value as SeriesState["jarjestys"] })}>
                                            {SERIES_SORTS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                                        </select>
                                    </label>
                                    {/* text first; the covers are an option (decided) */}
                                    <span className="bsr-view" role="group" aria-label="Näkymä">
                                        <button type="button" aria-pressed={!state.kannet} onClick={() => update({ kannet: false })}>Lista</button>
                                        <button type="button" aria-pressed={state.kannet} onClick={() => update({ kannet: true })}>Kannet</button>
                                    </span>
                                </span>
                            </div>
                            {books.isError ? (
                                <div className="bsr-err" role="alert">Kirjoja ei saatu haettua.<button type="button" onClick={() => books.refetch()}>Yritä uudelleen</button></div>
                            ) : state.kannet ? (
                                <ul className="bsr-covers">
                                    {works.map(w => (
                                        <li key={w.id}>
                                            <Link to={`/works/${w.id}`}>
                                                <span className="bsr-cover">
                                                    {w.cover && <img src={thumbUrl({ image_src: w.cover.image_src, thumb_src: w.cover.thumb_src ?? undefined })} alt="" loading="lazy" />}
                                                    {w.bookseriesnum && <b>{w.bookseriesnum}</b>}
                                                </span>
                                                {w.title}
                                            </Link>
                                            <small>{w.first_edition?.pubyear ?? ""}</small>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <ul className="bn-rows">
                                    {works.map(w => (
                                        <WorkRow key={w.id} w={w} showAuthor={showAuthor} hideSeries
                                            lead={<span className="bsr-num" aria-label={w.bookseriesnum ? `Osa ${w.bookseriesnum}` : undefined}>{w.bookseriesnum ?? "–"}</span>}
                                            note={early.has(w.id) ? <p className="bsr-early">ennen aiempia osia</p> : undefined} />
                                    ))}
                                </ul>
                            )}
                            {page && pages > 1 && (
                                <nav className="bsr-paging" aria-label="Sivut">
                                    <span>Sivu {n(state.sivu)} / {n(pages)}</span>
                                    <span className="bsr-pages">
                                        <button type="button" disabled={state.sivu <= 1} onClick={() => update({ sivu: state.sivu - 1 })}>‹ Edellinen</button>
                                        <button type="button" disabled={state.sivu >= pages} onClick={() => update({ sivu: state.sivu + 1 })}>Seuraava ›</button>
                                    </span>
                                </nav>
                            )}
                        </section>
                    )}

                    {adaptations.length > 0 && (
                        <section id="sovitukset" className="bsr-adaptations" aria-labelledby="sovitukset-h">
                            <OwnerAdaptations lines={adaptations} variant="identity"
                                action={admin && (
                                    <span className="sv-ed-actionrow">
                                        <EditAdaptationsButton owner={owner} onChanged={adaptationsChanged} />
                                        <AddAdaptationButton owner={owner} onAdded={adaptationsChanged} />
                                    </span>
                                )} />
                        </section>
                    )}
                </>
            )}
        </main>
    );
};
