/**
 * Lisää sovitus given a book or story item: the backend refuses it (400) with the films and TV series based on it, read
 * from the item's derivative works (backend impl_adaptations._not_an_adaptation), for the dialog to offer as buttons.
 */
export type AdaptationSuggestion = { qid: string; label: string; year: number | null; kind: "elokuva" | "tv-sarja" | "tv-jakso" | "kuunnelma" };

const isSuggestion = (s: unknown): s is AdaptationSuggestion => {
    const x = s as Partial<AdaptationSuggestion> | null;
    return typeof x?.qid === "string" && typeof x.label === "string"
        && (x.kind === "elokuva" || x.kind === "tv-sarja" || x.kind === "tv-jakso" || x.kind === "kuunnelma") && (x.year === null || typeof x.year === "number");
};

/** postApiContent rejects with { response: the server's answer as JSON text }: its data.suggestions; [] for anything else. */
export const suggestionsOf = (e: unknown): AdaptationSuggestion[] => {
    try {
        const list: unknown = JSON.parse((e as { response: string }).response)?.data?.suggestions;
        return Array.isArray(list) ? list.filter(isSuggestion) : [];
    } catch {
        return [];
    }
};

/** "Rita Hayworth – avain pakoon (1994, elokuva)"; without a year "Frank Herbert's Dune (tv-sarja)". */
export const suggestionText = (s: AdaptationSuggestion) => `${s.label} (${[s.year, s.kind].filter(Boolean).join(", ")})`;
