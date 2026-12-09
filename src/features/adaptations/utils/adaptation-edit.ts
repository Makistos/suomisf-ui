import type { AdaptationLine, OverrideField, Overrides } from "../types";

/** Every field Muokkaa sovituksia edits, as the line or the source has it. */
export type EditFields = Required<Overrides>;

export const EMPTY_FIELDS: EditFields = {
    kind: null, title_fi: null, orig_title: null, series: null, directors: [], channels: [], year_start: null, year_end: null, running: false,
};

const FIELDS = Object.keys(EMPTY_FIELDS) as OverrideField[];

/** The values a line shows (the source's with any overrides), as the form starts from them. */
export const fieldsOf = (line: AdaptationLine): EditFields => ({
    kind: line.kind, title_fi: line.title_fi, orig_title: line.orig_title, series: line.series ?? null, directors: [...line.directors],
    channels: [...line.channels], year_start: line.year_start, year_end: line.year_end, running: line.running,
});

const clean = (f: EditFields): EditFields => ({
    ...f,
    title_fi: f.title_fi?.trim() || null,
    orig_title: f.orig_title?.trim() || null,
    series: f.series?.trim() || null,
    directors: f.directors.map(x => x.trim()).filter(Boolean),
    channels: f.channels.map(x => x.trim()).filter(Boolean),
});

const same = (a: unknown, b: unknown) =>
    Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((x, i) => x === b[i]) : (a ?? null) === (b ?? null);

/** Sarja shows for an episode and a radio play. */
export const hasSeries = (kind: EditFields["kind"]) => kind === "ep" || kind === "rad";

/** The overrides to send: only the fields that differ from the source (backend: the complete set; {} = all from the source). */
export const overridesFor = (fields: EditFields, source: EditFields): Overrides => {
    const typed = clean(fields);
    // Käynnissä shows only for a TV series and Sarja only for an episode or a radio play: a hidden field keeps the source's value
    if (typed.kind !== "tv") typed.running = source.running;
    if (!hasSeries(typed.kind)) typed.series = source.series;
    const result: Record<string, unknown> = {};
    for (const field of FIELDS) {
        if (!same(typed[field], source[field])) result[field] = typed[field];
    }
    return result as Overrides;
};

/** Whether the field differs from the source (it gets ↺ Palauta lähteen tieto). */
export const isOverridden = (field: OverrideField, fields: EditFields, source: EditFields) =>
    field in overridesFor(fields, source);

/** "Lähde: David Lynch", or "Lähteessä ei tietoa". */
export const sourceText = (field: OverrideField, source: EditFields): string => {
    const value = source[field];
    if (field === "running") return value ? "Lähde: käynnissä" : "Lähde: päättynyt tai ei tietoa";
    if (field === "kind") return value ? `Lähde: ${{ film: "elokuva", tv: "tv-sarja", ep: "tv-jakso", rad: "kuunnelma" }[value as "film" | "tv" | "ep" | "rad"]}` : "Lähteessä ei tietoa";
    if (Array.isArray(value)) return value.length ? `Lähde: ${value.join(", ")}` : "Lähteessä ei tietoa";
    return value === null || value === "" ? "Lähteessä ei tietoa" : `Lähde: ${value}`;
};
