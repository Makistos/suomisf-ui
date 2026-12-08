import "../../magazine/new/magazine-new.css";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";

import { SpeedDial } from "primereact/speeddial";
import { FormDialog } from "@components/forms/form-dialog";
import { FormTitle } from "@components/forms/form-field";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { Toast } from "primereact/toast";
import { FileUpload, FileUploadHandlerEvent } from "primereact/fileupload";

import { getCurrenUser } from "@services/auth-service";
import { getIssue } from "@api/issue/get-issue";
import { deleteIssue } from "@api/issue/delete-issue";
import { deleteIssueImage } from "@api/issue/delete-issue-image";
import { uploadIssueImage } from "@api/issue/upload-issue-image";
import { isAdmin } from "@features/user";
import { IssueShortsPicker } from "@features/short/components/shorts-picker";
import { getGenreColors } from "@features/genre/utils/genre-colors";
import type { Short } from "@features/short";
import { LoadError } from "@components/load-error";
import { ImageView } from "@utils/image-view";
import { prepareCoverUpload } from "@utils/prepare-cover-upload";
import { safeHtml } from "@utils/safe-html";
import { ContributionType } from "../../../types/contribution";
import type { Contribution } from "../../../types/contribution";
import { IssueForm } from "../components/issue-form";
import type { Issue } from "../types";
import { contentGroups } from "../../magazine/new/magazine-state";
import { showsOriginal } from "@utils/original-title";

/** GET /api/issues/:id names its neighbours for the named previous / next (magazines.md). */
type IssueData = Issue & { prev_cover_number?: string | null; next_cover_number?: string | null };
type Person = { id: number; name: string; alt_name?: string | null };

const personName = (p: Person) => p.alt_name || (p.name.includes(", ") ? p.name.split(", ").reverse().join(" ") : p.name);
const unique = <T extends { person: Person }>(cs: T[]) => cs.filter((c, i) => cs.findIndex(d => d.person.id === c.person.id) === i);

/** "Toni Jerrman", "Paula Pseudonyymi (oik. Real Person)", with the role's own description when there is one; every name a link. */
const People = ({ contributions }: { contributions: Contribution[] }) => (
    <>{unique(contributions).map((c, i) => (
        <Fragment key={c.person.id}>
            {i > 0 && " & "}<Link to={`/people/${c.person.id}`}>{personName(c.person)}</Link>
            {c.real_person?.id ? <> (oik. <Link to={`/people/${c.real_person.id}`}>{personName(c.real_person)}</Link>)</> : null}
            {c.description ? ` (${c.description})` : ""}
        </Fragment>
    ))}</>
);

/** withType: the magazine order mixes the types, so each row names its own. */
const ContentRow = ({ s, withType = false }: { s: Short; withType?: boolean }) => {
    const writers = (s.contributors ?? []).filter(c => c.role?.id === ContributionType.Kirjoittaja);
    const translators = (s.contributors ?? []).filter(c => c.role?.id === ContributionType.Kääntäjä);
    const foreign = s.lang?.id !== 7 && showsOriginal(s.orig_title, s.title, s.lang?.id);
    return (
        <tr>
            <td className="mg-c1">
                <Link className="mg-st" to={`/shorts/${s.id}`}>{s.title}</Link>
                {withType && s.type && <small className="mg-type">{s.type.name}</small>}
                {(foreign || s.pubyear) && <small>{foreign && <i>{s.orig_title}</i>}{foreign && s.pubyear && " "}{s.pubyear}</small>}
                {(s.genres ?? []).length > 0 && (
                    <small>{s.genres.map(g => (
                        <span className="mg-gdot" key={g.abbr}><i style={{ background: getGenreColors([g.abbr])[0] ?? "#6C757D" }} />{g.name}</span>
                    ))}</small>
                )}
            </td>
            <td className="mg-c2">{writers.length > 0 && <><span className="mg-label">Kirjoittaja: </span><People contributions={writers} /></>}</td>
            <td className="mg-c3">{translators.length > 0 && <><span className="mg-label">Suom. </span><People contributions={translators} /></>}</td>
        </tr>
    );
};

/** A magazine issue in the identity style, under trial for admins (magazines.md). */
export const IssuePageNew = () => {
    const { itemId } = useParams();
    const issueId = itemId ?? "";
    const user = useMemo(() => getCurrenUser(), []);
    const admin = isAdmin(user);
    const queryClient = useQueryClient();
    const toast = useRef<Toast>(null);
    const [form, setForm] = useState<"issue" | "contents" | null>(null);
    const [imageIdx, setImageIdx] = useState(0);
    // grouped by type by default; the magazine's own order as an option, in the URL
    const [params, setParams] = useSearchParams();
    const magazineOrder = params.get("jarjestys") === "lehti";

    // The current page's query key, so switching pages doesn't load the issue twice.
    const { data: raw, error, refetch } = useQuery({ queryKey: ["issue", issueId], queryFn: () => getIssue(issueId, user) });
    const data = raw as IssueData | undefined;
    useEffect(() => { if (data) document.title = `${data.magazine.name} ${data.cover_number}`; }, [data]);

    if (error) return <LoadError error={error} notFoundTitle="Numeroa ei löytynyt" onRetry={() => refetch()} />;

    const reload = () => queryClient.invalidateQueries({ queryKey: ["issue", issueId] });
    const notify = (severity: "success" | "error" | "info", detail: string) => {
        toast.current?.show({ severity, summary: "", detail });
        reload();
    };
    const saveImage = async (event: FileUploadHandlerEvent) => {
        try {
            const file = await prepareCoverUpload(event.files[0]);
            const response = await uploadIssueImage(issueId, file, file.name);
            notify(response?.status === 200 ? "success" : "error", response?.status === 200 ? "Kansi lisätty onnistuneesti" : "Virhe kantta lisättäessä");
        } catch (err) {
            const detail = err instanceof Error && !axios.isAxiosError(err) ? `: ${err.message}` : "";
            notify("error", `Virhe kantta lisättäessä${detail}`);
        } finally {
            event.options.clear();
        }
    };
    const deleteImage = (_item: string | number, imageId: number) => {
        deleteIssueImage(issueId, imageId).then(r => notify(r?.status === 200 ? "success" : "error",
            r?.status === 200 ? "Kansi poistettu onnistuneesti" : "Virhe kantta poistettaessa"));
    };
    const removeIssue = () => confirmDialog({
        message: "Haluatko varmasti poistaa numeron?", header: "Varmistus", icon: "pi pi-exclamation-triangle", acceptClassName: "p-button-danger",
        accept: () => deleteIssue(issueId).then(r => notify(r?.status === 200 ? "success" : "error",
            r?.status === 200 ? "Numero poistettu onnistuneesti" : "Numeroa ei poistettu")),
        reject: () => notify("info", "Numeroa ei poistettu"),
    });

    const contributors = data?.contributors ?? [];
    const editors = contributors.filter(c => c.role.id === ContributionType.Päätoimittaja);
    const coverArtists = contributors.filter(c => c.role.id === ContributionType.Kansikuva);
    const groups = contentGroups(data?.stories ?? []);
    const pages = [data?.pages && data.pages > 0 ? String(data.pages) : "", data?.size?.name ?? ""].filter(Boolean).join(", ");

    return (
        <main className="mg" data-issue-page="uusi">
            <Toast ref={toast} />
            {admin && data && (
                <>
                    <ConfirmDialog />
                    <SpeedDial className="fixed-dial" direction="up" showIcon="pi pi-plus" hideIcon="pi pi-times" buttonClassName="p-button-primary"
                        model={[
                            { label: "Muokkaa", icon: "pi pi-pencil", command: () => setForm("issue") },
                            { label: "Artikkelit ja novellit", icon: "pi pi-list", command: () => setForm("contents") },
                            { label: "Poista numero", icon: "pi pi-trash", command: removeIssue },
                        ]} />
                    <FormDialog maximizable blockScroll className="w-full xl:w-6" header={<FormTitle action="Muokkaa numeroa" name={`${data.magazine.name} ${data.cover_number}`} />} visible={form === "issue"}
                        onHide={() => { setForm(null); reload(); }}>
                        <IssueForm issueid={issueId} magazineid={data.magazine.id} onSubmitCallback={() => { setForm(null); reload(); }} />
                    </FormDialog>
                    <FormDialog maximizable blockScroll className="w-full xl:w-9" header={<FormTitle action="Artikkelit ja novellit" name={`${data.magazine.name} ${data.cover_number}`} />} visible={form === "contents"}
                        onHide={() => { setForm(null); reload(); }}>
                        <IssueShortsPicker id={String(data.id)} onClose={() => { setForm(null); reload(); }} />
                    </FormDialog>
                </>
            )}

            {!data ? <p className="mg-empty" role="status">Haetaan…</p> : (
                <>
                    <nav className="mg-crumbs" aria-label="Murupolku">
                        <Link to="/magazines">Lehdet</Link> / <Link to={`/magazines/${data.magazine.id}`}>{data.magazine.name}</Link> /
                    </nav>
                    <div className="mg-issue">
                        <div className="mg-cover">
                            {data.images.length > 0 ? (
                                <ImageView itemId={issueId} alt={`${data.magazine.name} ${data.cover_number}, kansikuva`}
                                    images={[...data.images].sort((a, b) => a.id - b.id)} idx={imageIdx} idxCb={setImageIdx}
                                    saveFunc={saveImage} deleteFunc={deleteImage} onUpload={saveImage} editionCount={1} />
                            ) : admin && (
                                <FileUpload id={`issue-image-${issueId}`} mode="basic" accept="image/*" name="image" chooseLabel="Lisää kansikuva"
                                    auto customUpload uploadHandler={saveImage} />
                            )}
                        </div>
                        <div>
                            <header className="mg-head">
                                <Link className="mg-mag" to={`/magazines/${data.magazine.id}`}>{data.magazine.name}</Link>
                                <h1>{data.cover_number}</h1>
                                {data.title && <p className="mg-subtitle">{data.title}</p>}
                                {(editors.length > 0 || coverArtists.length > 0 || pages) && (
                                    <dl className="mg-dl">
                                        {editors.length > 0 && <><dt>Päätoimittaja</dt><dd><People contributions={editors} /></dd></>}
                                        {coverArtists.length > 0 && <><dt>Kansikuva</dt><dd><People contributions={coverArtists} /></dd></>}
                                        {pages && <><dt>Sivuja</dt><dd>{pages}</dd></>}
                                    </dl>
                                )}
                                {data.link && <p className="mg-facts"><a href={data.link} target="_blank" rel="noopener noreferrer">{data.link}</a></p>}
                                {data.notes && <div className="mg-notes html-content" dangerouslySetInnerHTML={safeHtml(data.notes)} />}
                            </header>
                            {/* named previous / next (magazines.md), as on the work page's series navigator */}
                            <nav className="mg-nav" aria-label="Numerot">
                                <span>{data.prev && <Link to={`/issues/${data.prev}`} rel="prev"><small>‹ Edellinen</small>{data.prev_cover_number ?? "Edellinen numero"}</Link>}</span>
                                <Link className="mg-all" to={`/magazines/${data.magazine.id}`}>Kaikki numerot</Link>
                                <span className="mg-next">{data.next && <Link to={`/issues/${data.next}`} rel="next"><small>Seuraava ›</small>{data.next_cover_number ?? "Seuraava numero"}</Link>}</span>
                            </nav>
                        </div>
                    </div>

                    <section aria-labelledby="mg-contents-h">
                        <div className="mg-sechead">
                            <h2 id="mg-contents-h">Sisältö<small>{data.stories.length}</small></h2>
                            {data.stories.length > 1 && (
                                <span className="mg-view" role="group" aria-label="Sisällön järjestys">
                                    <button type="button" aria-pressed={!magazineOrder} onClick={() => setParams({}, { replace: true })}>Tyypeittäin</button>
                                    <button type="button" aria-pressed={magazineOrder} onClick={() => setParams({ jarjestys: "lehti" }, { replace: true })}>Lehden järjestys</button>
                                </span>
                            )}
                        </div>
                        {groups.length === 0 && <p className="mg-empty">Numeron sisältöä ei ole luetteloitu.</p>}
                        {magazineOrder && groups.length > 0 && (
                            <table className="mg-ctable">
                                <thead><tr><th className="mg-c1">Nimi</th><th className="mg-c2">Kirjoittaja</th><th className="mg-c3">Suomentaja</th></tr></thead>
                                <tbody>{data.stories.map(s => <ContentRow key={s.id} s={s} withType />)}</tbody>
                            </table>
                        )}
                        {!magazineOrder && groups.map(g => (
                            <Fragment key={g.label}>
                                <h3 className="mg-group">{g.label}<small>{g.items.length}</small></h3>
                                {/* every group has the same column widths (magazines.md) */}
                                <table className="mg-ctable">
                                    <thead><tr><th className="mg-c1">Nimi</th><th className="mg-c2">Kirjoittaja</th><th className="mg-c3">Suomentaja</th></tr></thead>
                                    <tbody>{g.items.map(s => <ContentRow key={s.id} s={s} />)}</tbody>
                                </table>
                            </Fragment>
                        ))}
                    </section>
                </>
            )}
        </main>
    );
};
