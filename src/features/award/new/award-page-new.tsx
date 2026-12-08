import "./award-new.css";

import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { SpeedDial } from "primereact/speeddial";
import { FormDialog } from "@components/forms/form-dialog";
import { FormTitle } from "@components/forms/form-field";

import { getApiContent } from "@services/user-service";
import { getCurrenUser } from "@services/auth-service";
import { isAdmin } from "@features/user";
import { LoadError } from "@components/load-error";
import { safeHtml } from "@utils/safe-html";
import { AwardForm } from "../components/award-form";
import { AwardImportDialog } from "../components/award-import-dialog";
import type { Award, Awarded } from "../types";
import { CAVEAT, naturalAuthors, naturalName, winnerGroups } from "./award-state";
import { showsOriginal } from "@utils/original-title";

type Winner = Omit<Awarded, "award">;
const n = (v: number) => v.toLocaleString("fi-FI").replace(/\s/g, " ");
const FINNISH = 7;

/** Long descriptions are clamped (awards.md: "Näytä koko kuvaus"). */
const Description = ({ html }: { html: string }) => {
    const ref = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);
    // null while measuring: clamped to see whether it overflows; a text that fits loses the clamp and its fade.
    // The caller keys it by the text, so a new text is measured afresh.
    const [long, setLong] = useState<boolean | null>(null);
    useLayoutEffect(() => {
        const el = ref.current;
        if (el && long === null) setLong(el.scrollHeight > el.clientHeight + 2);
    }, [long]);
    return (
        <>
            <div ref={ref} id="aw-desc" className={`aw-desc html-content${open || long === false ? "" : " aw-clamped"}`} dangerouslySetInnerHTML={safeHtml(html)} />
            {long && (
                <button type="button" className="aw-link" aria-expanded={open} aria-controls="aw-desc" onClick={() => setOpen(!open)}>
                    {open ? "Näytä vähemmän" : "Näytä koko kuvaus"}
                </button>
            )}
        </>
    );
};

/** The winner as on the current page, in natural name order: a person, or a work or story with its writers; all linked as before. */
const WinnerCell = ({ w }: { w: Winner }) => {
    if (w.person) return <Link className="aw-wt" to={`/people/${w.person.id}`}>{w.person.alt_name || naturalName(w.person.name)}</Link>;
    if (w.work) {
        return <><Link className="aw-wt" to={`/works/${w.work.id}`}>{w.work.title}</Link><small>{naturalAuthors(w.work.author_str)}</small></>;
    }
    if (w.story) {
        const writers = (w.story.contributors ?? []).filter(c => c.role.id === 1)
            .filter((c, i, all) => all.findIndex(d => d.person.id === c.person.id) === i);
        return (
            <>
                <Link className="aw-wt" to={`/shorts/${w.story.id}`}>{w.story.title}</Link>
                <small>{writers.map((c, i) => (
                    <Fragment key={c.person.id}>{i > 0 && ", "}<Link to={`/people/${c.person.id}`}>{c.person.alt_name || naturalName(c.person.name)}</Link></Fragment>
                ))}</small>
            </>
        );
    }
    return null;
};
const originalTitle = (w: Winner) => {
    const item = w.work ? { title: w.work.title, orig: w.work.orig_title, lang: w.work.language_name?.id }
        : w.story ? { title: w.story.title, orig: w.story.orig_title, lang: w.story.lang?.id } : null;
    return item && item.lang !== FINNISH && showsOriginal(item.orig, item.title, item.lang) ? item.orig : "";
};

/** An award in the identity style, under trial for admins (awards.md). */
export const AwardPageNew = () => {
    const { itemId } = useParams();
    const [params, setParams] = useSearchParams();
    const user = useMemo(() => getCurrenUser(), []);
    const queryClient = useQueryClient();
    const [dialog, setDialog] = useState<"edit" | "import" | null>(null);

    // The current page's query key, so switching pages doesn't load the award twice.
    const { data, error, refetch } = useQuery<Award>({
        queryKey: ["award", itemId],
        queryFn: async () => (await getApiContent(`awards/${itemId}`, user)).data,
    });
    useEffect(() => { if (data?.name) document.title = data.name; }, [data?.name]);

    if (error) return <LoadError error={error} notFoundTitle="Palkintoa ei löytynyt" onRetry={() => refetch()} />;

    const newest = params.get("jarjestys") === "uusin";
    const groups = winnerGroups((data?.winners ?? []) as Winner[], newest);
    const chosen = groups.find(g => g.slug === params.get("luokka")) ?? null;
    const shown = chosen ? [chosen] : groups;
    const winners = data?.winners ?? [];
    const yearsKnown = winners.map(w => w.year).filter(Boolean);
    const set = (key: string, value: string | null) => {
        const p = new URLSearchParams(window.location.search);
        if (value) p.set(key, value); else p.delete(key);
        setParams(p, { replace: key === "jarjestys" });
    };
    const reload = () => queryClient.invalidateQueries({ queryKey: ["award", itemId] });

    return (
        <main className="aw" data-award-page="uusi">
            {isAdmin(user) && data && (
                <>
                    <SpeedDial className="fixed-dial" direction="up" showIcon="pi pi-plus" hideIcon="pi pi-times" buttonClassName="p-button-primary"
                        model={[
                            { label: "Muokkaa", icon: "pi pi-pencil", command: () => setDialog("edit") },
                            ...(data.has_import_source ? [{ label: "Tuo voittajat", icon: "pi pi-download", command: () => setDialog("import") }] : []),
                        ]} />
                    <FormDialog maximizable blockScroll className="w-full xl:w-6" visible={dialog === "edit"} header={<FormTitle action="Muokkaa palkintoa" name={data.name} />}
                        onHide={() => { setDialog(null); reload(); }}>
                        <AwardForm award={data} onClose={() => { setDialog(null); reload(); }} />
                    </FormDialog>
                    <AwardImportDialog awardId={data.id} awardName={data.name} visible={dialog === "import"} onHide={() => setDialog(null)} onSaved={reload} />
                </>
            )}

            <nav className="aw-crumbs" aria-label="Murupolku"><Link to="/awards">Palkinnot</Link> /</nav>
            {!data ? <p className="aw-empty" role="status">Haetaan…</p> : (
                <>
                    <div className="aw-top">
                        <header className="aw-head">
                            <h1>{data.name}</h1>
                            <span className="aw-kind">{data.domestic ? "Kotimainen palkinto" : "Ulkomainen palkinto"}</span>
                            <p className="aw-facts">
                                {winners.length > 0 ? (
                                    <><b>{n(winners.length)} {winners.length === 1 ? "voittaja" : "voittajaa"}</b> tietokannassa
                                        {yearsKnown.length > 0 && <> vuosilta {Math.min(...yearsKnown)}–{Math.max(...yearsKnown)}</>}
                                        {groups.length > 1 && <>, {groups.length} luokkaa</>}.</>
                                ) : "Tietokannassa ei ole vielä tämän palkinnon voittajia."}
                            </p>
                            {data.description && <Description key={data.description} html={data.description} />}
                            {/* only works translated into Finnish are listed: a note, not italic body text (awards.md) */}
                            {!data.domestic && <p className="aw-note">{CAVEAT}</p>}
                        </header>
                        {(data.links?.length > 0 || data.import_source) && (
                            <aside className="aw-side" aria-labelledby="aw-links-h">
                                <h2 id="aw-links-h">Linkit</h2>
                                <ul>{data.links.map(l => (
                                    <li key={l.id ?? l.link}><i className="pi pi-external-link" aria-hidden="true" />
                                        <a href={l.link} target="_blank" rel="noopener noreferrer">{l.description || l.link}</a></li>
                                ))}</ul>
                                {data.import_source && (
                                    <p className="aw-source">Voittajatiedot päivitetään lähteestä{" "}
                                        <a href={data.import_source.url} target="_blank" rel="noopener noreferrer">{data.import_source.label}</a>.</p>
                                )}
                            </aside>
                        )}
                    </div>

                    {groups.length > 1 && (
                        <div className="aw-cats" role="group" aria-label="Luokka">
                            <button type="button" className="aw-chip" aria-pressed={!chosen} onClick={() => set("luokka", null)}>Kaikki<small>{n(winners.length)}</small></button>
                            {groups.map(g => (
                                <button key={g.slug} type="button" className="aw-chip" aria-pressed={chosen?.slug === g.slug} onClick={() => set("luokka", g.slug)}>
                                    {g.name}<small>{n(g.winners.length)}</small>
                                </button>
                            ))}
                        </div>
                    )}

                    {shown.map(g => { const orig = g.winners.some(w => originalTitle(w)); return (
                        <section key={g.slug} aria-labelledby={`aw-cat-${g.slug}`}>
                            <h2 className="aw-group" id={`aw-cat-${g.slug}`}><span>{g.name}<small>{n(g.winners.length)}</small></span></h2>
                            <table className="aw-wtable">
                                <thead>
                                    <tr>
                                        <th className="aw-wy" aria-sort={newest ? "descending" : "ascending"}>
                                            <button type="button" onClick={() => set("jarjestys", newest ? null : "uusin")}>
                                                Vuosi<i className={`pi ${newest ? "pi-sort-amount-down" : "pi-sort-amount-up-alt"}`} aria-hidden="true" />
                                            </button>
                                        </th>
                                        <th>Voittaja</th>
                                        {/* a personal award has no original titles: no empty column */}
                                        {orig && <th className="aw-wo">Alkuperäinen nimi</th>}
                                    </tr>
                                </thead>
                                <tbody>
                                    {g.winners.map(w => (
                                        <tr key={w.id}>
                                            <td className="aw-wy">{w.year}</td>
                                            <td><WinnerCell w={w} /></td>
                                            {orig && <td className="aw-wo">{originalTitle(w)}</td>}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </section>
                    ); })}
                </>
            )}
        </main>
    );
};
