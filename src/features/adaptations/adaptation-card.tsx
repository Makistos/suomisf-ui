import "./sovitukset.css";

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { InputNumber } from "primereact/inputnumber";
import { SelectButton } from "primereact/selectbutton";
import { Checkbox } from "primereact/checkbox";

import { putApiContent } from "@services/user-service";
import { getCurrenUser } from "@services/auth-service";
import type { AdaptationOwner, AdaptationVia, EditableAdaptationLine, OverrideField } from "./types";
import { ownerPath, VIA_WORDS } from "./owner";
import { EMPTY_FIELDS, fieldsOf, hasSeries, isOverridden, overridesFor, sourceText, type EditFields } from "./utils/adaptation-edit";
import { showsChannels } from "./utils/adaptation-rows";
import { errorText } from "./utils/adaptation-errors";

const KIND_OPTIONS = [
    { label: "Elokuva", value: "film" },
    { label: "Tv-sarja", value: "tv" },
    { label: "Tv-jakso", value: "ep" },
    { label: "Kuunnelma", value: "rad" },
    { label: "Ei tietoa", value: "" },
];

/** postApiContent / putApiContent reject with { status }: 409 means another admin changed the line. */
export const statusOf = (e: unknown) => (e as { status?: number })?.status;

/** A work's line shown through its series or story (`via`): its details and the links held there are edited on that page. */
const isLocked = (line: EditableAdaptationLine | null) => !!line?.via;
export const hasOwnLinks = (line: EditableAdaptationLine) => line.links.some(l => l.own);

/** "Muokkaa kirjasarjan sivulla" ("… novellin sivulla"), a link to the page holding the inherited links. */
export const EditElsewhere = ({ via }: { via: AdaptationVia | null | undefined }) => {
    const text = VIA_WORDS[via?.kind ?? "bookseries"].editThere;
    return via ? <Link className="sv-ed-elsewhere" to={`/${ownerPath(via)}`}>{text}</Link> : <span className="sv-ed-elsewhere">{text}</span>;
};

/** "Lähde: …" beside a field, and ↺ while the field differs from it (not on a locked line). */
const Hint = ({ field, label, fields, source, onReset, locked }:
    { field: OverrideField; label: string; fields: EditFields; source: EditFields; onReset: (field: OverrideField) => void; locked: boolean }) => (
    <span className="sv-ed-hint">
        {sourceText(field, source)}
        {!locked && isOverridden(field, fields, source) && (
            <Button type="button" icon="pi pi-undo" text size="small" className="sv-ed-reset"
                aria-label={`Palauta lähteen tieto: ${label}`} tooltip="Palauta lähteen tieto" onClick={() => onReset(field)} />
        )}
    </span>
);

interface CardProps {
    owner: AdaptationOwner;
    line: EditableAdaptationLine | null;
    onSaved: (lines: EditableAdaptationLine[]) => void;
    onStale: (message: string) => void;
    onCancel: () => void;
    onRemove: () => void;
}

/**
 * One adaptation's form: its links and the details typed by hand, each beside what the source says. On a work, a line holding a
 * link of its series (or story) shows those links and the details read-only: they are edited on that page, so the save sends the
 * inherited links and the stored overrides back unchanged (the backend refuses anything else).
 */
export const AdaptationCard = ({ owner, line, onSaved, onStale, onCancel, onRemove }: CardProps) => {
    const user = useMemo(() => getCurrenUser(), []);
    const source = line ? line.source_data : EMPTY_FIELDS;
    const locked = isLocked(line);
    // greyed: the links the series (or story) holds; the work's own copy of one of them may still be removed
    const inherited = line ? line.links.filter(l => l.inherited) : [];
    const [dropped, setDropped] = useState<string[]>([]);
    const kept = inherited.filter(l => !(l.own && dropped.includes(l.url))).map(l => l.url);
    const [links, setLinks] = useState<string[]>(line ? line.links.filter(l => !l.inherited).map(l => l.url) : [""]);
    const [fields, setFields] = useState<EditFields>(line ? fieldsOf(line) : EMPTY_FIELDS);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const id = line ? line.key.replace(/[^a-zA-Z0-9]/g, "-") : "new";
    const set = <K extends OverrideField>(field: K, value: EditFields[K]) => setFields(f => ({ ...f, [field]: value }));
    const reset = (field: OverrideField) => set(field, source[field]);
    const who: OverrideField = showsChannels(fields.kind) ? "channels" : "directors";

    const hint = { fields, source, onReset: reset, locked };

    const save = async () => {
        setBusy(true);
        setError(null);
        try {
            const body = {
                key: line?.key ?? null,
                links: [...kept, ...links.map(l => l.trim()).filter(Boolean)],
                overrides: locked && line ? line.overrides : overridesFor(fields, source),
            };
            const resp = await putApiContent(`${ownerPath(owner)}/adaptations`, body, user);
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
                {inherited.map((l, i) => (
                    <div key={l.url} className="sv-ed-linkrow sv-ed-inherited">
                        <InputText value={l.url} disabled
                            aria-label={`${VIA_WORDS[line?.via?.kind ?? "bookseries"].link} linkki ${i + 1}`} />
                        {l.own && !dropped.includes(l.url) && (
                            <Button type="button" icon="pi pi-trash" text severity="danger" aria-label="Poista teoksen oma linkki"
                                tooltip="Poista teoksen oma linkki" onClick={() => setDropped(d => [...d, l.url])} />
                        )}
                        {l.own && dropped.includes(l.url) && <span className="sv-ed-plain">Teoksen oma linkki poistetaan</span>}
                    </div>
                ))}
                {/* not in .sv-ed-note: its opacity would take the link below contrast */}
                {inherited.length > 0 && <p className="sv-ed-plain"><EditElsewhere via={line?.via} /></p>}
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
            {locked && <p className="sv-ed-plain">Tiedot: <EditElsewhere via={line?.via} /></p>}
            <div className="sv-ed-grid">
                <span id={`${id}-kind`} className="sv-ed-label">Tyyppi</span>
                {/* five choices: buttons, not a dropdown (PrimeReact's Dropdown trigger has no name for axe) */}
                <SelectButton value={fields.kind ?? ""} options={KIND_OPTIONS} optionLabel="label" optionValue="value" allowEmpty={false}
                    disabled={locked} aria-labelledby={`${id}-kind`} onChange={e => {
                        const kind = e.value === "" ? null : e.value;
                        // Käynnissä (a series) and Sarja (an episode) are hidden for other types: their values must not stay
                        // behind as overrides
                        setFields(f => ({ ...f, kind, running: kind === "tv" ? f.running : source.running,
                            series: hasSeries(kind) ? f.series : source.series }));
                    }} />
                <Hint field="kind" label="Tyyppi" {...hint} />

                <label htmlFor={`${id}-fi`}>Suomeksi</label>
                <InputText id={`${id}-fi`} disabled={locked} value={fields.title_fi ?? ""} onChange={e => set("title_fi", e.target.value)} />
                <Hint field="title_fi" label="Suomeksi" {...hint} />

                <label htmlFor={`${id}-orig`}>Alkuperäinen</label>
                <InputText id={`${id}-orig`} disabled={locked} value={fields.orig_title ?? ""} onChange={e => set("orig_title", e.target.value)} />
                <Hint field="orig_title" label="Alkuperäinen" {...hint} />

                {hasSeries(fields.kind) && <>
                    <label htmlFor={`${id}-series`}>Sarja</label>
                    <InputText id={`${id}-series`} disabled={locked} value={fields.series ?? ""} onChange={e => set("series", e.target.value)} />
                    <Hint field="series" label="Sarja" {...hint} />
                </>}

                <label htmlFor={`${id}-who`}>{who === "channels" ? "Kanavat" : "Ohjaajat"}</label>
                {/* names separated by commas (PrimeReact's Chips fails axe); trimmed when sent */}
                <InputText id={`${id}-who`} disabled={locked} value={fields[who].join(",")} aria-describedby={`${id}-who-note`}
                    onChange={e => set(who, e.target.value === "" ? [] : e.target.value.split(","))} />
                <Hint field={who} label={who === "channels" ? "Kanavat" : "Ohjaajat"} {...hint} />
                <span />
                <span id={`${id}-who-note`} className="sv-ed-note">Useampi pilkulla erotettuna.</span>
                <span />

                <label htmlFor={`${id}-start`}>Vuodet</label>
                <span className="sv-ed-years">
                    <InputNumber inputId={`${id}-start`} disabled={locked} value={fields.year_start} useGrouping={false} min={1870} max={2100}
                        aria-label="Ensimmäinen vuosi" onValueChange={e => set("year_start", e.value ?? null)} />
                    <span aria-hidden="true">–</span>
                    <InputNumber disabled={locked} value={fields.year_end} useGrouping={false} min={1870} max={2100} aria-label="Viimeinen vuosi"
                        onValueChange={e => set("year_end", e.value ?? null)} />
                    {fields.kind === "tv" && (
                        <span className="sv-ed-running">
                            <Checkbox inputId={`${id}-running`} disabled={locked} checked={fields.running} onChange={e => set("running", !!e.checked)} />
                            <label htmlFor={`${id}-running`}>Käynnissä</label>
                        </span>
                    )}
                </span>
                <span className="sv-ed-hint">
                    {sourceText("year_start", source)}{source.year_end ? `–${source.year_end}` : ""}
                    {!locked && (["year_start", "year_end", "running"] as OverrideField[]).some(f => isOverridden(f, fields, source)) && (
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
                {line && hasOwnLinks(line) && <Button type="button" label="Poista sovitus" icon="pi pi-trash" severity="danger" outlined onClick={onRemove} />}
                <span className="sv-ed-spacer" />
                <Button type="button" label="Peruuta" text onClick={onCancel} />
                <Button type="submit" label="Tallenna" icon="pi pi-check" loading={busy}
                    disabled={busy || (kept.length === 0 && links.every(l => !l.trim()))} />
            </div>
        </form>
    );
};
