import "./magazine-new.css";

import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { SpeedDial } from "primereact/speeddial";
import { FormDialog } from "@components/forms/form-dialog";
import { FormTitle } from "@components/forms/form-field";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { Toast } from "primereact/toast";

import { getCurrenUser } from "@services/auth-service";
import { deleteApiContent, HttpStatusResponse } from "@services/user-service";
import { getMagazine } from "@api/magazine/get-magazine";
import { isAdmin } from "@features/user";
import { IssueForm } from "@features/issue/components/issue-form";
import { useGlobalToast } from "@components/global-toast";
import { LoadError } from "@components/load-error";
import { safeHtml } from "@utils/safe-html";
import { thumbUrl } from "../../../utils/cover-url";
import { MagazineForm } from "../components/magazine-form";
import type { Magazine } from "../types";
import { issueYears, shortIssueNumber, yearSpan } from "./magazine-state";

type Person = { id: number; name: string; alt_name: string | null };
/** GET /api/magazines/:id also says who edits it now (magazines.md: the current editor only). */
type MagazineData = Magazine & { current_editors?: Person[]; current_issue?: { id: number; cover_number: string } | null };

const n = (v: number) => v.toLocaleString("fi-FI").replace(/\s/g, " ");
const personName = (p: Person) => p.alt_name || (p.name.includes(", ") ? p.name.split(", ").reverse().join(" ") : p.name);
const host = (url: string) => { try { return new URL(url).host.replace(/^www\./, ""); } catch { return url; } };

/** A magazine in the identity style, under trial for admins (magazines.md). */
export const MagazinePageNew = () => {
    const { magazineId } = useParams();
    const [params, setParams] = useSearchParams();
    const covers = params.get("nakyma") === "kannet";
    const user = useMemo(() => getCurrenUser(), []);
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const showGlobalToast = useGlobalToast();
    const toast = useRef<Toast>(null);
    const [form, setForm] = useState<"magazine" | "new-magazine" | "issue" | null>(null);

    // The current page's query key, so switching pages doesn't load the magazine twice.
    const { data: raw, error, refetch } = useQuery({
        queryKey: ["magazine", magazineId],
        queryFn: () => getMagazine(magazineId ?? null, user),
    });
    const data = raw as MagazineData | undefined;
    useEffect(() => { if (data?.name) document.title = data.name; }, [data?.name]);

    const { mutate: remove } = useMutation({
        mutationFn: (id: number) => deleteApiContent(`magazines/${id}`),
        onSuccess: (response: HttpStatusResponse) => {
            queryClient.invalidateQueries({ queryKey: ["magazine", magazineId] });
            if (response.status === 200) {
                showGlobalToast({ severity: "success", summary: "Lehti poistettu" });
                navigate(-1);
            } else {
                toast.current?.show({ severity: "error", summary: "Lehden poisto ei onnistunut" });
            }
        },
        onError: () => toast.current?.show({ severity: "error", summary: "Lehden poisto ei onnistunut" }),
    });

    if (error) return <LoadError error={error} notFoundTitle="Lehteä ei löytynyt" onRetry={() => refetch()} />;

    const issues = data?.issues ?? [];
    const years = issueYears(issues);
    const span = yearSpan(issues.map(i => i.year));
    const editors = data?.current_editors ?? [];
    const closeForm = () => {
        setForm(null);
        queryClient.invalidateQueries({ queryKey: ["magazine", magazineId] });
    };

    return (
        <main className="mg" data-magazine-page="uusi">
            <Toast ref={toast} />
            {isAdmin(user) && data && (
                <>
                    <ConfirmDialog />
                    <SpeedDial className="fixed-dial" direction="up" showIcon="pi pi-plus" hideIcon="pi pi-times" buttonClassName="p-button-primary"
                        model={[
                            { label: "Uusi lehti", icon: "fa-solid fa-circle-plus", command: () => setForm("new-magazine") },
                            { label: "Uusi numero", icon: "fa-solid fa-file-circle-plus", command: () => setForm("issue") },
                            { label: "Muokkaa", icon: "fa-solid fa-pen-to-square", command: () => setForm("magazine") },
                            {
                                label: "Poista", icon: "fa-solid fa-trash", command: () => confirmDialog({
                                    message: "Haluatko varmasti poistaa lehden?", header: "Varmistus", icon: "pi pi-exclamation-triangle",
                                    acceptClassName: "p-button-danger", accept: () => remove(data.id),
                                    reject: () => toast.current?.show({ severity: "info", summary: "Lehteä ei poistettu" }),
                                }),
                            },
                        ]} />
                    <FormDialog maximizable blockScroll className="w-full xl:w-6" header={form === "new-magazine" ? <FormTitle action="Uusi lehti" /> : <FormTitle action="Muokkaa lehteä" name={data.name} />}
                        visible={form === "magazine" || form === "new-magazine"} onHide={closeForm}>
                        <MagazineForm id={form === "magazine" ? String(data.id) : null} onSubmitCallback={closeForm} />
                    </FormDialog>
                    <FormDialog maximizable blockScroll className="w-full xl:w-6" header={<FormTitle action="Uusi numero" name={data.name} />} visible={form === "issue"} onHide={() => setForm(null)}>
                        <IssueForm issueid={null} magazineid={data.id} onSubmitCallback={closeForm} />
                    </FormDialog>
                </>
            )}

            <nav className="mg-crumbs" aria-label="Murupolku"><Link to="/magazines">Lehdet</Link> /</nav>
            {!data ? <p className="mg-empty" role="status">Haetaan…</p> : (
                <>
                    <div className="mg-top">
                        <header className="mg-head">
                            <h1>{data.name}</h1>
                            {data.type?.name && <span className="mg-kind">{data.type.name}</span>}
                            <p className="mg-facts">
                                {data.publisher && <>Julkaisija <Link to={`/publishers/${data.publisher.id}`}>{data.publisher.name}</Link>. </>}
                                {issues.length > 0
                                    ? <b>{n(issues.length)} {issues.length === 1 ? "numero" : "numeroa"}{span ? ` ${span.first === span.last ? span.first : `${span.first}–${span.last}`}` : ""}.</b>
                                    : "Numeroita ei ole vielä luetteloitu."}
                                {data.issn && <> ISSN {data.issn}.</>}
                            </p>
                            {editors.length > 0 && data.current_issue && (
                                <p className="mg-facts">
                                    Päätoimittaja {editors.map((p, i) => <span key={p.id}>{i > 0 && " & "}<Link to={`/people/${p.id}`}>{personName(p)}</Link></span>)}{" "}
                                    (viimeisin tieto: <Link to={`/issues/${data.current_issue.id}`}>numero {data.current_issue.cover_number}</Link>)
                                </p>
                            )}
                            {data.description && <div className="mg-desc html-content" dangerouslySetInnerHTML={safeHtml(data.description)} />}
                        </header>
                        {(data.link || issues.length > 0) && (
                            <aside className="mg-side" aria-label="Linkit ja sisältö">
                                {data.link && (
                                    <>
                                        <h2>Linkit</h2>
                                        <p><a href={data.link} target="_blank" rel="noopener noreferrer">Kotisivu</a><small>{host(data.link)}</small></p>
                                    </>
                                )}
                                {issues.length > 0 && (
                                    <>
                                        {/* the new short story index takes the magazine from the URL (short-index.md, 2026-11-28) */}
                                        <h2>Sisältö</h2>
                                        <p><Link to={`/shortstoryindex?lehti=${data.id}`}>Kaikki lehden novellit ja artikkelit</Link></p>
                                    </>
                                )}
                            </aside>
                        )}
                    </div>

                    {issues.length > 0 && (
                        <section aria-labelledby="mg-issues-h">
                            <div className="mg-sechead">
                                <h2 id="mg-issues-h">Numerot<small>{n(issues.length)}</small></h2>
                                {/* text first (Lista), covers as an option, in the URL */}
                                <span className="mg-view" role="group" aria-label="Näkymä">
                                    <button type="button" aria-pressed={!covers} onClick={() => setParams({}, { replace: true })}>Lista</button>
                                    <button type="button" aria-pressed={covers} onClick={() => setParams({ nakyma: "kannet" }, { replace: true })}>Kannet</button>
                                </span>
                            </div>
                            {!covers ? (
                                <ul className="mg-years">
                                    {years.map(y => (
                                        <li className="mg-year" key={y.year}>
                                            <b>{y.year || "?"}</b>
                                            <span className="mg-nums">
                                                {y.issues.map(i => (
                                                    <Link key={i.id} to={`/issues/${i.id}`} title={`${data.name} ${i.cover_number}${i.title ? `: ${i.title}` : ""}`}
                                                        aria-label={`${data.name} ${i.cover_number}`}>
                                                        {shortIssueNumber(i.cover_number, y.year)}
                                                    </Link>
                                                ))}
                                            </span>
                                            <small>{y.issues.length === 1 ? "1 numero" : `${y.issues.length} numeroa`}</small>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="mg-covers">
                                    {years.map(y => [
                                        <h3 key={`h${y.year}`}>{y.year || "?"}</h3>,
                                        ...y.issues.map(i => (
                                            <Link key={i.id} to={`/issues/${i.id}`}>
                                                {/* the number under each cover (magazines.md); the full name for screen readers */}
                                                {i.images?.[0]
                                                    ? <img src={thumbUrl(i.images[0])} alt={`${data.name} ${i.cover_number}`} loading="lazy" />
                                                    : <span className="mg-nocover">Ei kantta</span>}
                                                <span aria-hidden={!!i.images?.[0]}>{shortIssueNumber(i.cover_number, y.year)}</span>
                                            </Link>
                                        )),
                                    ])}
                                </div>
                            )}
                        </section>
                    )}
                </>
            )}
        </main>
    );
};
