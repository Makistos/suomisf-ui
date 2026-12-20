import { User } from "@features/user";
import { getApiContent } from "@services/user-service";

/**
 * Similar works (GET /api/works/<id>/similar), computed by the backend's
 * scripts/work_similarity.py. Admins only while the results are test
 * driven; see docs/work-similarity-plan.md in the backend. The dialog
 * shows each work's score and its parts so the weights can be judged.
 */

/** Tag type ids (tagtype.id), as used in reasons and signals.types. */
export const AIHE = 1;
const TAG_TYPE_NAMES: Record<string, string> = {
    "1": "Aihe", "2": "Alagenre", "3": "Tyyli", "4": "Toimija", "5": "Paikka", "6": "Aika",
};
/** Order of the tag types in the values row: strongest weight first. */
const TAG_TYPE_ORDER = ["1", "2", "3", "6", "4", "5"];

export interface SimilarReason {
    /** Tag type id, or "description" for a similar description. */
    type: number | "description";
    type_name: string;
    tags: { id: number; name: string }[];
}

/** The score's parts, 0–1, as the backend job stored them. */
export interface SimilarSignals {
    /** Weighted mean of T, D, G and Y before multipliers. */
    S?: number | null;
    /** Tags, rescaled (median pair 0, best pairs 1). */
    T?: number | null;
    /** Tags before rescaling. */
    T_raw?: number | null;
    /** Description, rescaled. */
    D?: number | null;
    /** Genre. */
    G?: number | null;
    /** Original year. */
    Y?: number | null;
    /** Share of the signals both works have. */
    coverage?: number | null;
    /** Per tag type id. */
    types?: Record<string, number>;
    same_series?: boolean;
    /** Series and age-group multipliers together (1 = none). */
    multiplier?: number;
    /** How much each signal adds to S (weight × value / available weights);
     * they add up to S. */
    parts?: Partial<Record<"T" | "D" | "G" | "Y", number>>;
    /** How much each tag type adds to parts.T, per tag type id. */
    type_parts?: Record<string, number>;
}

export interface SimilarWork {
    id: number;
    title: string;
    author_str: string | null;
    pubyear: number | null;
    image: { image_src: string; thumb_src?: string } | null;
    /** Strongest first. */
    reasons: SimilarReason[];
    /** The ranking score. */
    score?: number;
    signals?: SimilarSignals;
}

/** Reasons shown per work (plus shared themes, see shownReasons). */
const SHOWN_REASONS = 2;

/** "Yhteinen alagenre: korkea fantasia" or "Samankaltainen kuvaus".
 * Up to four shared themes (Aihe), two tags of other types. */
export const reasonText = (reason: SimilarReason): string =>
    reason.type === "description"
        ? "Samankaltainen kuvaus"
        : `Yhteinen ${reason.type_name.toLowerCase()}: `
          + reason.tags.slice(0, reason.type === AIHE ? 4 : 2).map(t => t.name).join(", ");

/**
 * The strongest reasons, plus the shared themes (Aihe) when there are two
 * or more of them: they are the most specific signal, but often come
 * third after the subgenre and the description.
 */
export const shownReasons = (reasons: SimilarReason[]): SimilarReason[] => {
    const shown = reasons.slice(0, SHOWN_REASONS);
    const themes = reasons.find(r => r.type === AIHE);
    if (themes && themes.tags.length >= 2 && !shown.includes(themes)) shown.push(themes);
    return shown;
};

/** 0.5 -> "0,50"; missing -> "–". */
export const formatValue = (value: number | null | undefined): string =>
    value === null || value === undefined
        ? "–"
        : value.toLocaleString("fi-FI", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const SIGNAL_NAMES: [keyof SimilarSignals & ("T" | "D" | "G" | "Y"), string][] = [
    ["T", "Asiasanat"], ["D", "Kuvaus"], ["G", "Genre"], ["Y", "Vuosi"],
];

/**
 * Each signal's share of S with its own value in brackets, adding up to S:
 * "Asiasanat 0,45 (0,93) · Kuvaus 0,25 (0,62) · Genre 0,12 (1,00) ·
 * Vuosi 0,01 (0,52) = 0,83". Without stored shares, the values only.
 */
export const partsText = (signals: SimilarSignals | undefined): string => {
    const s = signals ?? {};
    const shown = SIGNAL_NAMES.filter(([key]) => s[key] !== undefined && s[key] !== null);
    if (!s.parts) {
        return shown.map(([key, name]) => `${name} ${formatValue(s[key] as number)}`).join(" · ");
    }
    return shown
        .map(([key, name]) => `${name} ${formatValue(s.parts?.[key] ?? 0)} (${formatValue(s[key] as number)})`)
        .join(" · ") + ` = ${formatValue(s.S)}`;
};

/**
 * The tag types' shares of the tags' part, with each type's own value:
 * "Aihe 0,24 (0,56) · Alagenre 0,20 (0,56) · ei yhteisiä: Tyyli, Paikka".
 * Types that count but have no shared tags are named together at the end:
 * they add nothing but lower the tags' value.
 */
export const tagTypesText = (signals: SimilarSignals | undefined): string => {
    const counted = TAG_TYPE_ORDER.filter(t => signals?.types?.[t] !== undefined);
    const shared = counted.filter(t => (signals?.types?.[t] ?? 0) > 0);
    const none = counted.filter(t => !shared.includes(t));
    const items = shared.map(t => {
        const own = formatValue(signals?.types?.[t]);
        const part = signals?.type_parts?.[t];
        return part === undefined
            ? `${TAG_TYPE_NAMES[t]} ${own}`
            : `${TAG_TYPE_NAMES[t]} ${formatValue(part)} (${own})`;
    });
    if (none.length > 0) items.push(`ei yhteisiä: ${none.map(t => TAG_TYPE_NAMES[t]).join(", ")}`);
    return items.join(" · ");
};

/**
 * How the ranking score comes from S: "Pisteet 0,82 = 0,83 × kattavuus
 * 0,99", plus "× 0,25 sama sarja" or "× 0,50 ikäryhmä" when they apply.
 */
export const scoreText = (work: SimilarWork): string => {
    const s = work.signals ?? {};
    const parts = [`Pisteet ${formatValue(work.score)} = ${formatValue(s.S)}`];
    if (s.coverage !== undefined && s.coverage !== null) {
        parts.push(`kattavuus ${formatValue(0.5 + 0.5 * s.coverage)}`);
    }
    const multiplier = s.multiplier ?? 1;
    if (Math.abs(multiplier - 1) > 1e-6) {
        const age = s.same_series ? multiplier / 0.25 : multiplier;
        const labels = [s.same_series && "sama sarja", Math.abs(age - 1) > 1e-6 && "ikäryhmä"].filter(Boolean);
        parts.push(`${formatValue(multiplier)} ${labels.join(", ")}`);
    }
    return parts.join(" × ");
};

export const fetchSimilarWorks = async (workId: number, user: User | null): Promise<SimilarWork[]> => {
    const response = await getApiContent(`works/${workId}/similar?limit=8`, user);
    return response?.data ?? [];
};
