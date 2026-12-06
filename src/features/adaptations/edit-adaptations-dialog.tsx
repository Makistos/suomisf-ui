import "./sovitukset.css";

import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { InputNumber } from "primereact/inputnumber";
import { SelectButton } from "primereact/selectbutton";
import { Checkbox } from "primereact/checkbox";

import { getApiContent, postApiContent, putApiContent } from "@services/user-service";
import { getCurrenUser } from "@services/auth-service";
import type { EditableAdaptationLine, OverrideField } from "./types";
import { AdaptationLineView } from "./adaptation-line";
import { AddAdaptationDialog, errorText } from "./add-adaptation-dialog";
import { EMPTY_FIELDS, fieldsOf, isOverridden, overridesFor, sourceText, type EditFields } from "./utils/adaptation-edit";
import { adaptationLineText } from "./utils/adaptation-rows";

const KIND_OPTIONS = [
    { label: "Elokuva", value: "film" },
    { label: "Tv-sarja", value: "tv" },
    { label: "Ei tietoa", value: "" },
];

/** postApiContent / putApiContent reject with { status }: 409 means another admin changed the line. */
const statusOf = (e: unknown) => (e as { status?: number })?.status;

/** "Lähde: …" beside a field, and ↺ while the field differs from it. */
const Hint = ({ field, label, fields, source, onReset }:
    { field: OverrideField; label: string; fields: EditFields; source: EditFields; onReset: (field: OverrideField) => void }) => (
    <span className="sv-ed-hint">
        {sourceText(field, source)}
        {isOverridden(field, fields, source) && (
            <Button type="button" icon="pi pi-undo" text size="small" className="sv-ed-reset"
                aria-label={`Palauta lähteen tieto: ${label}`} tooltip="Palauta lähteen tieto" onClick={() => onReset(field)} />
        )}
    </span>
);

interface CardProps {
    workId: number | string;
    line: EditableAdaptationLine | null;
    onSaved: (lines: EditableAdaptationLine[]) => void;
    onStale: (message: string) => void;
    onCancel: () => void;
    onRemove: () => void;
}

/** One adaptation's form: its links and the details typed by hand, each beside what the source says. */
const AdaptationCard = ({ workId, line, onSaved, onStale, onCancel, onRemove }: CardProps) => {
    const user = useMemo(() => getCurrenUser(), []);
    const source = line ? line.source_data : EMPTY_FIELDS;
    const [links, setLinks] = useState<string[]>(line ? line.links.map(l => l.url) : [""]);
    const [fields, setFields] = useState<EditFields>(line ? fieldsOf(line) : EMPTY_FIELDS);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const id = line ? line.key.replace(/[^a-zA-Z0-9]/g, "-") : "new";
    const set = <K extends OverrideField>(field: K, value: EditFields[K]) => setFields(f => ({ ...f, [field]: value }));
    const reset = (field: OverrideField) => set(field, source[field]);
    const who: OverrideField = fields.kind === "tv" ? "channels" : "directors";

    const hint = { fields, source, onReset: reset };

    const save = async () => {
        setBusy(true);
        setError(null);
        try {
            const body = { key: line?.key ?? null, links: links.map(l => l.trim()).filter(Boolean), overrides: overridesFor(fields, source) };
            const resp = await putApiContent(`works/${workId}/adaptations`, body, user);
            onSaved(resp.response as unknown as EditableAdaptationLine[]);
        } catch (e) {
            if (statusOf(e) === 409) onStale(errorText(e));
            else setError(errorText(e));
        } finally {
            setBusy(false);
        }
    };

    return (
        <form className="sv-ed-form" onSubmit={e => { e.preventDefault(); void save(); }}>
            <fieldset className="sv-ed-links">
                <legend>Linkit</legend>
                {links.map((url, i) => (
                    <div key={i} className="sv-ed-linkrow">
                        <InputText value={url} aria-label={`Linkki ${i + 1}`} placeholder="https://www.themoviedb.org/movie/…"
                            onChange={e => setLinks(ls => ls.map((x, j) => (j === i ? e.target.value : x)))} />
                        <Button type="button" icon="pi pi-trash" text severity="danger" aria-label={`Poista linkki ${i + 1}`}
                            onClick={() => setLinks(ls => ls.filter((_, j) => j !== i))} />
                    </div>
                ))}
                <Button type="button" label="Linkki" icon="pi pi-plus" text size="small" onClick={() => setLinks(ls => [...ls, ""])} />
                <p className="sv-ed-note">TMDb, Wikipedia (suomi tai englanti), Wikidata, IMDb, Elonet tai Internet Archive.</p>
            </fieldset>
            <div className="sv-ed-grid">
                <span id={`${id}-kind`} className="sv-ed-label">Tyyppi</span>
                {/* three choices: buttons, not a dropdown (PrimeReact's Dropdown trigger has no name for axe) */}
                <SelectButton value={fields.kind ?? ""} options={KIND_OPTIONS} optionLabel="label" optionValue="value" allowEmpty={false}
                    aria-labelledby={`${id}-kind`} onChange={e => {
                        const kind = e.value === "" ? null : e.value;
                        // Käynnissä is hidden for anything but a series: its value must not stay behind as an override
                        setFields(f => ({ ...f, kind, running: kind === "tv" ? f.running : source.running }));
                    }} />
                <Hint field="kind" label="Tyyppi" {...hint} />

                <label htmlFor={`${id}-fi`}>Suomeksi</label>
                <InputText id={`${id}-fi`} value={fields.title_fi ?? ""} onChange={e => set("title_fi", e.target.value)} />
                <Hint field="title_fi" label="Suomeksi" {...hint} />

                <label htmlFor={`${id}-orig`}>Alkuperäinen</label>
                <InputText id={`${id}-orig`} value={fields.orig_title ?? ""} onChange={e => set("orig_title", e.target.value)} />
                <Hint field="orig_title" label="Alkuperäinen" {...hint} />

                <label htmlFor={`${id}-who`}>{who === "channels" ? "Kanavat" : "Ohjaajat"}</label>
                {/* names separated by commas (PrimeReact's Chips fails axe); trimmed when sent */}
                <InputText id={`${id}-who`} value={fields[who].join(",")} aria-describedby={`${id}-who-note`}
                    onChange={e => set(who, e.target.value === "" ? [] : e.target.value.split(","))} />
                <Hint field={who} label={who === "channels" ? "Kanavat" : "Ohjaajat"} {...hint} />
                <span />
                <span id={`${id}-who-note`} className="sv-ed-note">Useampi pilkulla erotettuna.</span>
                <span />

                <label htmlFor={`${id}-start`}>Vuodet</label>
                <span className="sv-ed-years">
                    <InputNumber inputId={`${id}-start`} value={fields.year_start} useGrouping={false} min={1870} max={2100}
                        aria-label="Ensimmäinen vuosi" onValueChange={e => set("year_start", e.value ?? null)} />
                    <span aria-hidden="true">–</span>
                    <InputNumber value={fields.year_end} useGrouping={false} min={1870} max={2100} aria-label="Viimeinen vuosi"
                        onValueChange={e => set("year_end", e.value ?? null)} />
                    {fields.kind === "tv" && (
                        <span className="sv-ed-running">
                            <Checkbox inputId={`${id}-running`} checked={fields.running} onChange={e => set("running", !!e.checked)} />
                            <label htmlFor={`${id}-running`}>Käynnissä</label>
                        </span>
                    )}
                </span>
                <span className="sv-ed-hint">
                    {sourceText("year_start", source)}{source.year_end ? `–${source.year_end}` : ""}
                    {(["year_start", "year_end", "running"] as OverrideField[]).some(f => isOverridden(f, fields, source)) && (
                        <Button type="button" icon="pi pi-undo" text size="small" className="sv-ed-reset"
                            aria-label="Palauta lähteen tieto: Vuodet" tooltip="Palauta lähteen tieto"
                            onClick={() => setFields(f => ({ ...f, year_start: source.year_start, year_end: source.year_end, running: source.running }))} />
                    )}
                </span>
            </div>
            {line && line.work_count > 1 && (
                <p className="sv-ed-note">Muutokset näkyvät kaikilla teoksilla, joilla on tämä sovitus ({line.work_count}).</p>
            )}
            {error && <p className="sv-add-error" role="alert">{error}</p>}
            <div className="sv-ed-actions">
                {line && <Button type="button" label="Poista sovitus" icon="pi pi-trash" severity="danger" outlined onClick={onRemove} />}
                <span className="sv-ed-spacer" />
                <Button type="button" label="Peruuta" text onClick={onCancel} />
                <Button type="submit" label="Tallenna" icon="pi pi-check" loading={busy}
                    disabled={busy || links.every(l => !l.trim())} />
            </div>
        </form>
    );
};

/**
 * Muokkaa sovituksia (sovitukset.md): the work's adaptations, each with its links and details typed by hand; Lisää sovitus and
 * adding by link on top; removing asks first (and, for the last one, whether the elokuva / tv-sarja tag goes too).
 */
export const EditAdaptationsDialog = ({ workId, visible, onHide, onChanged }:
    { workId: number | string; visible: boolean; onHide: () => void; onChanged: () => void }) => {
    const user = useMemo(() => getCurrenUser(), []);
    const queryClient = useQueryClient();
    // under ["work", workId]: the page's invalidation after a save refreshes the form too
    const queryKey = ["work", workId, "adaptations", "edit"];
    const { data: lines = null, error: loadError, refetch } = useQuery({
        queryKey,
        queryFn: async (): Promise<EditableAdaptationLine[]> => (await getApiContent(`works/${workId}/adaptations/edit`, user)).data,
        enabled: visible,
    });
    const [open, setOpen] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [adding, setAdding] = useState(false);
    const [removing, setRemoving] = useState<EditableAdaptationLine | null>(null);
    const [removeTag, setRemoveTag] = useState(true);

    const saved = (next: EditableAdaptationLine[]) => {
        queryClient.setQueryData(queryKey, next);
        setOpen(null);
        setError(null);
        onChanged();
    };
    const stale = (message: string) => {
        setError(message);
        setOpen(null);
        void refetch();
    };
    const remove = async () => {
        if (!removing) return;
        const last = (lines?.length ?? 0) === 1;
        try {
            const resp = await postApiContent(`works/${workId}/adaptations/remove`, { key: removing.key, remove_tag: last && removeTag }, user);
            saved(resp.response as unknown as EditableAdaptationLine[]);
        } catch (e) {
            if (statusOf(e) === 409) stale(errorText(e));
            else setError(errorText(e));
        } finally {
            setRemoving(null);
            setRemoveTag(true);
        }
    };
    const close = () => {
        setOpen(null);
        setError(null);
        onHide();
    };

    return (
        <Dialog header="Muokkaa sovituksia" visible={visible} onHide={close} className="w-full md:w-50rem" blockScroll>
            <div className="sv-ed-tools">
                <Button type="button" label="Lisää Wikidatasta / Wikipediasta" icon="pi pi-plus" size="small" outlined onClick={() => setAdding(true)} />
                <Button type="button" label="Lisää linkillä" icon="pi pi-link" size="small" outlined disabled={open === "new"}
                    onClick={() => setOpen("new")} />
            </div>
            {(error || loadError) && <p className="sv-add-error" role="alert">{error ?? errorText(loadError)}</p>}
            {open === "new" && (
                <section className="sv-ed-card" aria-label="Uusi sovitus">
                    <AdaptationCard workId={workId} line={null} onSaved={saved} onStale={stale} onCancel={() => setOpen(null)} onRemove={() => {}} />
                </section>
            )}
            {lines?.length === 0 && <p>Teoksella ei ole sovituksia.</p>}
            {lines?.map(line => (
                <section key={line.key} className="sv-ed-card" aria-label={adaptationLineText(line)}>
                    <div className="sv-ed-head">
                        <AdaptationLineView line={line} />
                        {open !== line.key && <Button type="button" label="Muokkaa" size="small" text onClick={() => setOpen(line.key)} />}
                    </div>
                    {open === line.key && (
                        <AdaptationCard workId={workId} line={line} onSaved={saved} onStale={stale} onCancel={() => setOpen(null)}
                            onRemove={() => setRemoving(line)} />
                    )}
                </section>
            ))}
            <AddAdaptationDialog workId={workId} visible={adding} onHide={() => setAdding(false)}
                onAdded={onChanged} />
            <Dialog header="Poista sovitus?" visible={removing !== null} onHide={() => setRemoving(null)} className="w-full md:w-30rem"
                footer={<>
                    <Button type="button" label="Peruuta" text onClick={() => setRemoving(null)} />
                    <Button type="button" label="Poista" icon="pi pi-trash" severity="danger" onClick={() => void remove()} />
                </>}>
                {removing && <p>Sovituksen linkit poistetaan tältä teokselta: {adaptationLineText(removing)}. Muut teokset eivät muutu.</p>}
                {removing && lines?.length === 1 && (
                    <span className="sv-ed-running">
                        <Checkbox inputId="sv-ed-remove-tag" checked={removeTag} onChange={e => setRemoveTag(!!e.checked)} />
                        <label htmlFor="sv-ed-remove-tag">Poista teokselta myös tagi elokuva / tv-sarja</label>
                    </span>
                )}
            </Dialog>
        </Dialog>
    );
};

/** The "Muokkaa sovituksia" button with its dialog; onChanged refreshes the work. */
export const EditAdaptationsButton = ({ workId, onChanged }: { workId: number | string; onChanged: () => void }) => {
    const [open, setOpen] = useState(false);
    return (
        <>
            <Button type="button" label="Muokkaa sovituksia" icon="pi pi-pencil" size="small" outlined onClick={() => setOpen(true)} />
            <EditAdaptationsDialog workId={workId} visible={open} onHide={() => setOpen(false)} onChanged={onChanged} />
        </>
    );
};
