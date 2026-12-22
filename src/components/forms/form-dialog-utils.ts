/** Pure helpers for FormDialog (docs/ui-redesign/pages/forms.md, step 1): which fields changed, how to say it, why a save failed. */

/** Names of fields without a visible `<label for>` in some forms. */
export const FIELD_LABELS: Record<string, string> = {
    contributions: "Tekijät", contributors: "Tekijät", links: "Linkit", tags: "Asiasanat", genres: "Genret", description: "Kuvaus",
    aliases: "Aliakset", work_type: "Tyyppi", type: "Tyyppi", binding: "Sidonta", awards: "Palkinnot", bio: "Kuvaus", notes: "Muistiinpanot",
    nationality: "Kansallisuus", language: "Kieli", bookseries: "Kirjasarja", pubseries: "Kustantajan sarja", publisher: "Kustantaja",
    shorts: "Novellit", omnibus: "Teokset", price: "Hinta",
};

const anyTrue = (v: unknown): boolean =>
    v === true || (Array.isArray(v) ? v.some(anyTrue) : !!v && typeof v === "object" && Object.values(v).some(anyTrue));

/** Top-level fields that react-hook-form marks changed (its dirtyFields: true, or arrays and objects holding a true). */
export const dirtyFieldNames = (dirtyFields: Record<string, unknown> | undefined): string[] =>
    Object.entries(dirtyFields ?? {}).filter(([, v]) => anyTrue(v)).map(([k]) => k);

/** "A", "A ja B", "A, B ja C". */
const finnishList = (items: string[]) => (items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} ja ${items.at(-1)}`);

/** The confirm's text, naming the changed fields (duplicates once). */
export const changesMessage = (labels: string[]) => {
    const names = [...new Set(labels.filter(Boolean))];
    if (names.length === 0) return "Jos suljet ikkunan, tallentamattomat muutokset katoavat.";
    if (names.length === 1) return `Muutit kenttää ${names[0]}. Jos suljet ikkunan, muutos katoaa.`;
    return `Muutit kenttiä ${finnishList(names)}. Jos suljet ikkunan, muutokset katoavat.`;
};

/** The failed save's sentence after "Tallennus epäonnistui:", ending in one full stop whatever the message ends with. */
export const failSentence = (message: string) =>
    `${message.trim().replace(/[.!?…]+$/, "")}. Muutoksesi ovat yhä tässä ikkunassa; yritä uudelleen.`;

/** A save answered with 401: the login has expired and could not be renewed. */
export const LOGIN_EXPIRED = "Kirjautuminen on vanhentunut.";
export const LOGIN_AGAIN = "Kirjaudu uudelleen";
export const isLoginExpired = (error: unknown) => (error as { status?: number } | null)?.status === 401;

/**
 * Why a save failed, in words: the server's own message when it sent one ({"msg": …} or a plain text), else its status.
 * The API helpers reject with {response: JSON of the server's {data, status}, status}; other errors carry a message.
 */
export const saveErrorMessage = (error: unknown): string => {
    const e = error as { response?: unknown; status?: number; message?: string } | null;
    if (isLoginExpired(e)) return `${LOGIN_EXPIRED} ${LOGIN_AGAIN}.`;
    if (e && typeof e.response === "string" && e.response) {
        try {
            const parsed = JSON.parse(e.response);
            const data = parsed?.data ?? parsed;
            const msg = typeof data === "string" ? data : data?.msg ?? data?.message;
            if (typeof msg === "string" && msg.trim() && !/^<!doctype|^<html/i.test(msg.trim())) return msg.trim();
        } catch { /* not JSON: fall through to the status */ }
    }
    if (e?.status) return `palvelin vastasi virheellä ${e.status}`;
    if (e && e.status === 0) return "palvelimeen ei saatu yhteyttä";
    if (e?.message) return e.message;
    return "tuntematon virhe";
};
