import "./feedback.css";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { SelectButton } from "primereact/selectbutton";
import { Checkbox } from "primereact/checkbox";
import { InputTextarea } from "primereact/inputtextarea";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";

import { DialogChanges, FormDialog, SaveButton, useFormDialog } from "@components/forms/form-dialog";
import { describedBy, FormField } from "@components/forms/form-field";
import { useGlobalToast } from "@components/global-toast";
import { getCurrenUser } from "@services/auth-service";
import { getApiContent } from "@services/user-service";
import { feedbackPage, PAGE_KIND_LABEL } from "./feedback-page";
import { FeedbackError, sendFeedback, uploadFeedbackImage } from "./feedback-api";
import { prepareFeedbackImage } from "./prepare-feedback-image";
import { FeedbackKind, KIND_LABEL } from "./types";

const MAX_IMAGES = 3;
const TEXT_MIN = 10;
const TEXT_MAX = 5000;
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const KINDS: { value: FeedbackKind; label: string }[] = (["data", "bug", "other"] as FeedbackKind[])
    .map(value => ({ value, label: KIND_LABEL[value] }));

interface Picture { file: File; url: string }

const FeedbackForm = ({ onSent }: { onSent: (message: { severity: "success" | "warn"; summary: string }) => void }) => {
    const dialog = useFormDialog();
    const location = useLocation();
    const user = useMemo(() => getCurrenUser(), []);
    // the page and its title as they were when the dialog opened
    const page = useMemo(() => feedbackPage(location.pathname, location.search, document.title), [location.pathname, location.search]);
    const me = useQuery({
        queryKey: ["me"], queryFn: async () => (await getApiContent("me", user)).data as { email?: string | null },
        enabled: !!user, staleTime: 60_000,
    });
    const [kind, setKind] = useState<FeedbackKind | null>(page ? "data" : null);
    const [about, setAbout] = useState(!!page);
    const [text, setText] = useState("");
    const [typedEmail, setEmail] = useState("");
    const [emailTouched, setEmailTouched] = useState(false);
    // a signed-in user's address from the account, until they change it
    const email = emailTouched ? typedEmail : me.data?.email ?? "";
    const [trap, setTrap] = useState("");
    const [pictures, setPictures] = useState<Picture[]>([]);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [saving, setSaving] = useState(false);
    const fileInput = useRef<HTMLInputElement>(null);

    // the previews' object URLs are freed when a picture is removed and when the dialog closes
    const shown = useRef<Picture[]>([]);
    useEffect(() => { shown.current = pictures; }, [pictures]);
    useEffect(() => () => shown.current.forEach(p => URL.revokeObjectURL(p.url)), []);
    const removePicture = (picture: Picture) => {
        URL.revokeObjectURL(picture.url);
        setPictures(prev => prev.filter(x => x !== picture));
    };

    const addFiles = (files: FileList | null) => {
        if (!files) return;
        // copy now: clearing the input below empties the same FileList in Chromium before a deferred update reads it
        const added = [...files].slice(0, MAX_IMAGES - pictures.length).map(file => ({ file, url: URL.createObjectURL(file) }));
        setPictures(prev => [...prev, ...added]);
        if (fileInput.current) fileInput.current.value = "";
    };

    const validate = () => {
        const found: Record<string, string> = {};
        if (!kind) found.kind = "Valitse aihe.";
        const trimmed = text.trim();
        if (trimmed.length < TEXT_MIN) found.text = `Kirjoita vähintään ${TEXT_MIN} merkkiä.`;
        else if (trimmed.length > TEXT_MAX) found.text = "Viesti on liian pitkä (enintään 5 000 merkkiä).";
        if (email.trim() && !EMAIL.test(email.trim())) found.email = "Sähköpostiosoite ei kelpaa.";
        setErrors(found);
        return Object.keys(found).length === 0;
    };

    const send = async () => {
        if (!validate() || !kind) return;
        setSaving(true);
        dialog?.clearError();
        try {
            const sent = await sendFeedback({
                kind, text: text.trim(), website: trap,
                ...(email.trim() ? { email: email.trim() } : {}),
                ...(page && about ? { page_kind: page.kind, page_id: page.id, page_title: page.title, page_url: page.url } : {}),
            });
            const failed: string[] = [];
            const reasons = new Set<string>();
            // id 0: the server didn't save it (the bot trap): nothing to attach pictures to
            for (const p of sent.id ? pictures : []) {
                try {
                    const ready = await prepareFeedbackImage(p.file);
                    await uploadFeedbackImage(sent.id, ready, { token: sent.upload_token });
                } catch (err) {
                    failed.push(p.file.name);
                    if (err instanceof Error && err.message) reasons.add(err.message);
                }
            }
            const thanks = "Kiitos! Viesti on lähetetty ylläpidolle." + (user ? " Vastaus tulee Omiin viesteihin." : "");
            onSent(failed.length === 0
                ? { severity: "success", summary: thanks }
                : { severity: "warn", summary: `Viesti on lähetetty, mutta ${failed.length === 1 ? "kuvaa" : "kuvia"} ${failed.join(", ")} ei saatu lähetettyä`
                    + (reasons.size ? `: ${[...reasons].join(" ")}` : ".") });
        } catch (err) {
            setSaving(false);
            dialog?.fail(err instanceof FeedbackError ? err.message : "Viestin lähetys epäonnistui.");
        }
    };

    const emailHint = user
        ? "Voi olla tyhjä. Vastaukset tulevat Omiin viesteihin; osoitetta käytetään vain, jos ylläpito haluaa vastata sähköpostilla."
        : "Voi olla tyhjä. Jos haluat vastauksen, kirjoita osoitteesi; sitä käytetään vain vastaamiseen.";
    return (
        <form className="fb-form" onSubmit={e => { e.preventDefault(); void send(); }} noValidate>
            <DialogChanges changes={() => [
                ...(text.trim() ? ["Viesti"] : []), ...(pictures.length ? ["Kuvat"] : []),
                ...(emailTouched && email.trim() ? ["Sähköposti"] : []),
            ]} />
            <FormField id="fb-kind" label="Aihe" required group error={errors.kind}>
                <SelectButton value={kind} onChange={e => setKind(e.value)} options={KINDS} optionLabel="label" optionValue="value"
                    className="form-chips" aria-labelledby="fb-kind-label" />
            </FormField>
            {page && (
                <div className="field fb-about">
                    <Checkbox inputId="fb-about" checked={about} onChange={e => setAbout(!!e.checked)} />
                    <label htmlFor="fb-about">Koskee tätä sivua: <b>{page.title || page.url}</b> ({PAGE_KIND_LABEL[page.kind]})</label>
                </div>
            )}
            <FormField id="fb-text" label="Viesti" required error={errors.text}>
                <InputTextarea id="fb-text" value={text} onChange={e => setText(e.target.value)} rows={6} autoResize className="w-full"
                    maxLength={TEXT_MAX} aria-invalid={!!errors.text} aria-describedby={describedBy("fb-text", errors.text)} />
            </FormField>
            <FormField id="fb-email" label="Sähköposti" hint={emailHint} error={errors.email}>
                <InputText id="fb-email" type="email" value={email} className="w-full" autoComplete="email" maxLength={254}
                    onChange={e => { setEmail(e.target.value); setEmailTouched(true); }}
                    aria-invalid={!!errors.email} aria-describedby={describedBy("fb-email", errors.email, emailHint)} />
            </FormField>
            <FormField id="fb-pictures" label="Kuvat" group hint="Voi olla tyhjä. Enintään 3 kuvaa, jpg, png tai webp.">
                <div className="fb-pictures">
                    {pictures.map(p => (
                        <span key={p.url} className="fb-picture">
                            <img src={p.url} alt={p.file.name} />
                            <Button type="button" icon="pi pi-times" rounded text severity="secondary" aria-label={`Poista kuva ${p.file.name}`}
                                onClick={() => removePicture(p)} />
                        </span>
                    ))}
                    {pictures.length < MAX_IMAGES && (
                        <Button type="button" label="Lisää kuva" icon="pi pi-image" outlined onClick={() => fileInput.current?.click()} />
                    )}
                    <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden
                        onChange={e => addFiles(e.target.files)} />
                </div>
            </FormField>
            {/* the bot trap: people never see or reach it (S1) */}
            {/* a name autofill doesn't recognise, and the password managers' ignore marks: Chrome autofilled one named "website",
                which threw the visitor's message away */}
            <div className="fb-trap" aria-hidden="true">
                <label htmlFor="fb-extra">Jätä tyhjäksi</label>
                <input id="fb-extra" name="fb_extra" tabIndex={-1} autoComplete="off" data-bwignore="true" data-lpignore="true"
                    data-1p-ignore="true" data-form-type="other" value={trap} onChange={e => setTrap(e.target.value)} />
            </div>
            <SaveButton saving={saving} label="Lähetä" done="" onClick={() => void send()} />
        </form>
    );
};

/** Palaute (docs/ui-redesign/pages/feedback.md): a message to the admins, from anyone. */
export const FeedbackDialog = ({ onClose }: { onClose: () => void }) => {
    const showToast = useGlobalToast();
    return (
        <FormDialog visible onHide={onClose} header="Palaute ylläpidolle" blockScroll className="fb-dialog">
            <FeedbackForm onSent={message => { showToast({ ...message, life: message.severity === "warn" ? 8000 : 4000 }); onClose(); }} />
        </FormDialog>
    );
};
