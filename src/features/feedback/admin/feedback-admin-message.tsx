import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "primereact/button";
import { InputTextarea } from "primereact/inputtextarea";
import { confirmDialog } from "primereact/confirmdialog";

import { FormEditor } from "@components/forms/field/form-editor";
import { coverUrl, thumbUrl } from "@utils/cover-url";
import { addEntry, adminFeedback, deleteFeedback, FeedbackError, removePersonalData, updateFeedback, uploadFeedbackImage } from "../feedback-api";
import { prepareFeedbackImage } from "../prepare-feedback-image";
import { COUNTS_KEY } from "../feedback-provider";
import { FeedbackStatus, KIND_LABEL, STATUS_LABEL } from "../types";
import { mailtoHref } from "./feedback-admin-state";

const MAX_IMAGES = 3;
const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString("fi-FI", { dateStyle: "short", timeStyle: "short" }) : "");

/** The admins' discussion: the editor starts from what was saved (Quill keeps its first value, so it mounts with the message). */
const Notes = ({ initial, by, at, busy, onSave }: {
    initial: string; by: string | null; at: string | null; busy: boolean; onSave: (html: string) => void;
}) => {
    const notes = useForm<{ notes: string }>({ defaultValues: { notes: initial } });
    return (
        <>
            <FormEditor name="notes" methods={notes} label="Ylläpidon keskustelu (vain ylläpitäjät)" style={{ minHeight: "100px" }} disabled={false} />
            <p className="fba-notes-by">{at ? `viimeksi ${by ?? ""} ${when(at)}` : "ei vielä tallennettu"}</p>
            <div className="fba-buttons">
                <Button type="button" label="Tallenna keskustelu" disabled={busy} onClick={() => onSave(notes.getValues("notes") ?? "")} />
            </div>
        </>
    );
};

/** One message in the admin tool: the conversation, the reply (signed-in sender), statuses, the admins' discussion, removal. */
export const FeedbackAdminMessage = ({ id, onDeleted }: { id: number; onDeleted: () => void }) => {
    const queryClient = useQueryClient();
    const one = useQuery({ queryKey: ["feedback", "admin", "one", id], queryFn: () => adminFeedback(id) });
    const [reply, setReply] = useState("");
    const [files, setFiles] = useState<File[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const input = useRef<HTMLInputElement>(null);
    const fb = one.data;
    const loaded = !!fb;

    // opening marks it read: the list and the counts follow
    useEffect(() => {
        if (!loaded) return;
        void queryClient.invalidateQueries({ queryKey: ["feedback", "admin", "list"] });
        void queryClient.invalidateQueries({ queryKey: COUNTS_KEY });
    }, [loaded, queryClient]);

    const refresh = async () => {
        await queryClient.invalidateQueries({ queryKey: ["feedback", "admin"] });
        await queryClient.invalidateQueries({ queryKey: COUNTS_KEY });
    };
    const run = async (action: () => Promise<unknown>) => {
        setBusy(true);
        setError(null);
        try {
            await action();
            await refresh();
        } catch (err) {
            setError(err instanceof FeedbackError ? err.message : "Toiminto epäonnistui.");
        } finally {
            setBusy(false);
        }
    };
    const setStatus = (status: FeedbackStatus) => run(() => updateFeedback(id, { status }));
    const sendReply = () => run(async () => {
        if (reply.trim().length < 10) throw new FeedbackError("Kirjoita vähintään 10 merkkiä.");
        const entry = await addEntry(id, reply.trim());
        // the reply is sent once addEntry succeeds: a failed picture is named, never makes it look unsent (no double replies)
        const failed: string[] = [];
        for (const f of files) {
            try {
                await uploadFeedbackImage(id, await prepareFeedbackImage(f), { entryId: entry.id });
            } catch {
                failed.push(f.name);
            }
        }
        setReply("");
        setFiles([]);
        if (failed.length) {
            await refresh();
            throw new FeedbackError(`Vastaus lähetettiin, mutta ${failed.length === 1 ? "kuvaa" : "kuvia"} ${failed.join(", ")} ei saatu lähetettyä.`);
        }
    });
    const ask = (message: string, accept: () => void) => confirmDialog({
        message, header: "Varmistus", icon: "pi pi-exclamation-triangle", acceptLabel: "Poista", rejectLabel: "Peruuta",
        acceptClassName: "p-button-danger", accept,
    });

    if (one.isError) return <div className="fba-view"><p className="fba-err" role="alert">Viestiä ei saatu haettua.</p></div>;
    if (!fb) return <div className="fba-view"><p className="fba-muted" role="status">Haetaan…</p></div>;
    const canMarkReplied = !fb.user && !!fb.email && fb.status !== "replied";
    return (
        <div className="fba-view">
            <div className="fba-top">
                <p className="fba-meta">
                    <span className={`fba-status fba-st-${fb.status}`}>{STATUS_LABEL[fb.status]}</span>
                    {" · "}{KIND_LABEL[fb.kind]} · {when(fb.created)}
                </p>
                <span className="fba-buttons">
                    {canMarkReplied && <Button type="button" label="Merkitse vastatuksi" outlined disabled={busy} onClick={() => void setStatus("replied")} />}
                    {fb.status === "done"
                        ? <Button type="button" label="Avaa uudelleen" outlined disabled={busy} onClick={() => void setStatus("read")} />
                        : <Button type="button" label="Valmis" outlined disabled={busy} onClick={() => void setStatus("done")} />}
                </span>
            </div>
            {fb.page_url
                ? <h3 className="fba-page"><Link to={fb.page_url}>{fb.page_title || fb.page_url}</Link> <small>{fb.page_kind} · {fb.page_url}</small></h3>
                : <h3 className="fba-page">Ei sivua</h3>}
            <p className="fba-sender">Lähettäjä:{" "}
                {fb.user
                    ? <Link to={`/users/${fb.user.id}`}>{fb.user.name}</Link>
                    : <>vieras · {fb.email
                        ? <><a href={mailtoHref(fb.email)}>{fb.email}</a> (avaa oman sähköpostiohjelmasi)</>
                        : "ei sähköpostia"}</>}
            </p>
            {fb.personal_data_removed_at && (
                <p className="fba-muted">Henkilötiedot poistettu {when(fb.personal_data_removed_at)}{fb.personal_data_removed_by ? ` (${fb.personal_data_removed_by})` : ""}.</p>
            )}
            <ol className="fba-entries">
                {fb.entries.map(e => (
                    <li key={e.id} className={`fba-entry${e.from_admin ? " fba-admin" : ""}`}>
                        <p className="fba-who">{e.from_admin ? `Ylläpito (${e.author ?? "ylläpitäjä"})` : (e.author ?? "Vieras")}, {when(e.created)}</p>
                        {/* the sender's text is text, never HTML (S5) */}
                        <p className="fba-text">{e.text}</p>
                        {e.images.length > 0 && (
                            <p className="fba-pics">{e.images.map(i => (
                                <a key={i.id} href={coverUrl({ image_src: i.image_src, thumb_src: i.thumb_src ?? undefined })} target="_blank" rel="noopener noreferrer"><img src={thumbUrl({ image_src: i.image_src, thumb_src: i.thumb_src ?? undefined })} alt="Liitekuva" /></a>
                            ))}</p>
                        )}
                    </li>
                ))}
            </ol>
            {error && <p className="fba-err" role="alert">{error}</p>}
            {fb.user ? (
                <form className="fba-reply" onSubmit={e => { e.preventDefault(); void sendReply(); }}>
                    <label htmlFor={`fba-reply-${id}`}>Vastaa käyttäjälle</label>
                    <InputTextarea id={`fba-reply-${id}`} value={reply} onChange={e => setReply(e.target.value)} rows={3} autoResize className="w-full" maxLength={5000} />
                    <div className="fba-buttons">
                        {files.map(f => <span key={f.name + f.size} className="fba-muted">{f.name}</span>)}
                        {files.length < MAX_IMAGES && <Button type="button" label="Lisää kuva" icon="pi pi-image" outlined onClick={() => input.current?.click()} />}
                        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={e => {
                            const added = [...(e.target.files ?? [])];
                            setFiles(prev => [...prev, ...added].slice(0, MAX_IMAGES));
                            e.target.value = "";
                        }} />
                        <Button type="submit" label="Lähetä vastaus" disabled={busy} aria-busy={busy} />
                    </div>
                </form>
            ) : (
                <p className="fba-muted">Vierailijalle vastataan omasta sähköpostista; merkitse sitten vastatuksi.</p>
            )}
            <div className="fba-notes">
                <Notes initial={fb.admin_notes ?? ""} by={fb.admin_notes_by} at={fb.admin_notes_at} busy={busy}
                    onSave={html => void run(() => updateFeedback(id, { admin_notes: html }))} />
                <div className="fba-buttons">
                    <span className="fba-spacer" />
                    <Button type="button" label="Poista henkilötiedot" severity="danger" outlined disabled={busy || !!fb.personal_data_removed_at}
                        onClick={() => ask("Poistetaanko viestin sähköpostiosoite ja kuvat? Teksti, sivu ja keskustelu jäävät.",
                            () => void run(() => removePersonalData(id)))} />
                    <Button type="button" label="Poista viesti" severity="danger" outlined disabled={busy}
                        onClick={() => ask("Poistetaanko viesti kokonaan kuvineen?", () => void run(async () => {
                            await deleteFeedback(id);
                            onDeleted();
                        }))} />
                </div>
            </div>
        </div>
    );
};
