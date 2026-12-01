import "./my-feedback.css";

import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { InputTextarea } from "primereact/inputtextarea";
import { Button } from "primereact/button";

import { getCurrenUser } from "@services/auth-service";
import { coverUrl, thumbUrl } from "@utils/cover-url";
import { accountPath } from "@features/user/utils/return-path";
import { addEntry, FeedbackError, myFeedback, myFeedbackOne, uploadFeedbackImage } from "./feedback-api";
import { prepareFeedbackImage } from "./prepare-feedback-image";
import { COUNTS_KEY } from "./feedback-provider";
import { FeedbackEntry, KIND_LABEL, USER_STATUS_LABEL } from "./types";

const MAX_IMAGES = 3;
const when = (iso: string) => new Date(iso).toLocaleString("fi-FI", { dateStyle: "short", timeStyle: "short" });

const Entry = ({ entry }: { entry: FeedbackEntry }) => (
    <li className={`fbm-entry${entry.from_admin ? " fbm-admin" : ""}`}>
        <p className="fbm-who">{entry.from_admin ? `Ylläpito (${entry.author ?? "ylläpitäjä"})` : "Sinä"}, {when(entry.created)}</p>
        <p className="fbm-text">{entry.text}</p>
        {entry.images.length > 0 && (
            <p className="fbm-pics">{entry.images.map(i => (
                <a key={i.id} href={coverUrl({ image_src: i.image_src, thumb_src: i.thumb_src ?? undefined })} target="_blank" rel="noopener noreferrer"><img src={thumbUrl({ image_src: i.image_src, thumb_src: i.thumb_src ?? undefined })} alt="Liitekuva" /></a>
            ))}</p>
        )}
    </li>
);

const Conversation = ({ id }: { id: number }) => {
    const queryClient = useQueryClient();
    const one = useQuery({ queryKey: ["feedback", "mine", id], queryFn: () => myFeedbackOne(id) });
    const [text, setText] = useState("");
    const [files, setFiles] = useState<File[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [sending, setSending] = useState(false);
    const input = useRef<HTMLInputElement>(null);
    // opening marks the replies seen: the counts and the list follow
    useEffect(() => {
        if (!one.data) return;
        void queryClient.invalidateQueries({ queryKey: COUNTS_KEY });
        void queryClient.invalidateQueries({ queryKey: ["feedback", "mine"], exact: true });
    }, [one.data, queryClient]);

    const send = async () => {
        if (text.trim().length < 10) { setError("Kirjoita vähintään 10 merkkiä."); return; }
        setSending(true);
        setError(null);
        try {
            const entry = await addEntry(id, text.trim());
            const failed: string[] = [];
            for (const f of files) {
                try {
                    await uploadFeedbackImage(id, await prepareFeedbackImage(f), { entryId: entry.id });
                } catch {
                    failed.push(f.name);
                }
            }
            setText("");
            setFiles([]);
            if (failed.length) setError(`Vastaus lähetettiin, mutta ${failed.length === 1 ? "kuvaa" : "kuvia"} ${failed.join(", ")} ei saatu lähetettyä.`);
            await queryClient.invalidateQueries({ queryKey: ["feedback", "mine"] });
        } catch (err) {
            setError(err instanceof FeedbackError ? err.message : "Vastauksen lähetys epäonnistui.");
        } finally {
            setSending(false);
        }
    };

    if (one.isError) return <p className="fbm-err" role="alert">Viestiä ei saatu haettua.</p>;
    if (!one.data) return <p className="fbm-status" role="status">Haetaan…</p>;
    const fb = one.data;
    return (
        <div className="fbm-thread">
            {fb.page_url && <p className="fbm-page">Sivu: <Link to={fb.page_url}>{fb.page_title || fb.page_url}</Link></p>}
            <ol className="fbm-entries">{fb.entries.map(e => <Entry key={e.id} entry={e} />)}</ol>
            <form className="fbm-reply" onSubmit={e => { e.preventDefault(); void send(); }}>
                <label htmlFor="fbm-reply-text">Vastaa</label>
                <InputTextarea id="fbm-reply-text" value={text} onChange={e => setText(e.target.value)} rows={3} autoResize maxLength={5000}
                    className="w-full" />
                {error && <p className="fbm-err" role="alert">{error}</p>}
                <div className="fbm-actions">
                    {files.map(f => (
                        <span key={f.name + f.size} className="fbm-file">{f.name}
                            <Button type="button" icon="pi pi-times" text rounded severity="secondary" aria-label={`Poista kuva ${f.name}`}
                                onClick={() => setFiles(prev => prev.filter(x => x !== f))} />
                        </span>
                    ))}
                    {files.length < MAX_IMAGES && <Button type="button" label="Lisää kuva" icon="pi pi-image" outlined onClick={() => input.current?.click()} />}
                    <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={e => {
                        const added = [...(e.target.files ?? [])];
                        setFiles(prev => [...prev, ...added].slice(0, MAX_IMAGES));
                        e.target.value = "";
                    }} />
                    <Button type="submit" label={sending ? "Lähetetään…" : "Lähetä vastaus"} disabled={sending} aria-busy={sending} />
                </div>
            </form>
        </div>
    );
};

/** Omat viestit (feedback.md 2): a signed-in user's messages to the admins and the replies, in the site. */
export const MyFeedbackPage = () => {
    const user = useMemo(() => getCurrenUser(), []);
    const location = useLocation();
    const [params, setParams] = useSearchParams();
    const open = Number(params.get("viesti")) || null;
    const list = useQuery({ queryKey: ["feedback", "mine"], queryFn: myFeedback, enabled: !!user });
    useEffect(() => { document.title = "Omat viestit"; }, []);

    if (!user) {
        return (
            <main className="fbm">
                <h1>Omat viestit</h1>
                <p>Kirjaudu sisään nähdäksesi omat viestisi. <Link to={accountPath("/login", location.pathname)}>Kirjaudu sisään</Link></p>
            </main>
        );
    }
    return (
        <main className="fbm">
            <h1>Omat viestit</h1>
            <p className="fbm-lede">Viestisi ylläpidolle ja ylläpidon vastaukset. Uuden viestin voit lähettää valikon kohdasta <b>Palaute</b>.</p>
            {list.isError && <p className="fbm-err" role="alert">Viestejä ei saatu haettua.</p>}
            {list.data && list.data.length === 0 && <p>Et ole vielä lähettänyt viestejä.</p>}
            <ul className="fbm-list">
                {(list.data ?? []).map(r => (
                    <li key={r.id} data-feedback={r.id} className={r.id === open ? "fbm-open" : undefined}>
                        <p className="fbm-meta">
                            <span>{KIND_LABEL[r.kind]}{r.page_title ? ` · ${r.page_title}` : ""}</span>
                            <span>{when(r.last_activity)} · <b className={`fbm-st fbm-st-${r.status}`}>{USER_STATUS_LABEL[r.status]}</b>
                                {r.unseen_replies > 0 && <span className="fbm-new"> · uusi vastaus</span>}</span>
                        </p>
                        <Link to={`?viesti=${r.id}`} onClick={e => { e.preventDefault(); setParams(r.id === open ? {} : { viesti: String(r.id) }); }}
                            aria-expanded={r.id === open}>{r.first_line}</Link>
                        {r.id === open && <Conversation id={r.id} />}
                    </li>
                ))}
            </ul>
        </main>
    );
};
