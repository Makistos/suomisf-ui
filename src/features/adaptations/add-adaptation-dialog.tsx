import "./sovitukset.css";

import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";

import { postApiContent } from "@services/user-service";
import { getCurrenUser } from "@services/auth-service";
import type { AdaptationLine, AdaptationOwner, AdaptationVia } from "./types";
import { capital, ownerPath, OWNER_WORDS, VIA_WORDS } from "./owner";
import { adaptationTitle, adaptationYears, episodeOf, showsChannels } from "./utils/adaptation-rows";
import { LINK_LABEL } from "./adaptation-line";
import { refreshAdaptationViews } from "./utils/adaptation-queries";
import { suggestionsOf, suggestionText, type AdaptationSuggestion } from "./utils/adaptation-suggestions";
import { errorText } from "./utils/adaptation-errors";
import { AdaptationCard } from "./adaptation-card";

const KIND_WORDS = { film: "elokuva", tv: "tv-sarja", ep: "tv-jakso", rad: "kuunnelma" } as const;

/** POST works/:id/adaptations/wikidata's answer (backend app/impl_adaptations.py wikidata_adaptation). */
interface AddPreview {
    qid: string;
    kind: "film" | "tv" | "ep" | "rad";
    title_fi: string | null;
    orig_title: string;
    series?: string | null;
    year_start: number | null;
    year_end: number | null;
    running: boolean;
    directors: string[];
    channels: string[];
    existing: boolean;
    links_to_add: { source: AdaptationLine["links"][number]["source"]; url: string }[];
    tag_to_add: "elokuva" | "tv-sarja" | "kuunnelma" | null;
    saved: boolean;
    /** The work already shows the film through its series (or a story), `via`: nothing is added, it is edited there. */
    inherited?: boolean;
    via?: AdaptationVia | null;
}


/**
 * Lisää sovitus (sovitukset.md): a Wikidata id or a fi/en Wikipedia address in, the item's details and the links the owner (a work,
 * a book series or a short story) lacks as a preview, then Tallenna adds them (and the elokuva / tv-sarja tag). The backend reads Wikidata again
 * on save. Lisää linkillä instead shows the Muokkaa sovituksia card for a new line (an item not in Wikidata): its type picks the tag.
 */
export const AddAdaptationDialog = ({ owner, visible, onHide, onAdded, byLink = true }:
    {
        owner: AdaptationOwner; visible: boolean; onHide: () => void; onAdded: () => void;
        /** Offer "Lisää linkillä" (an item not in Wikidata); Muokkaa sovituksia has its own. */
        byLink?: boolean;
    }) => {
    const words = OWNER_WORDS[owner.kind];
    const user = useMemo(() => getCurrenUser(), []);
    const queryClient = useQueryClient();
    const [qid, setQid] = useState("");
    const [preview, setPreview] = useState<AddPreview | null>(null);
    const [error, setError] = useState<string | null>(null);
    // a book item's films and series, offered with its refusal
    const [suggestions, setSuggestions] = useState<AdaptationSuggestion[]>([]);
    const [busy, setBusy] = useState(false);
    // the Muokkaa sovituksia card for a new line: TMDb, IMDb, Elonet or Internet Archive links and the details by hand
    const [linkMode, setLinkMode] = useState(false);

    const send = async (save: boolean, text = qid): Promise<AddPreview | null> => {
        setBusy(true);
        setError(null);
        setSuggestions([]);
        try {
            return (await postApiContent(`${ownerPath(owner)}/adaptations/wikidata`, { qid: text, save }, user)).response as unknown as AddPreview;
        } catch (e) {
            setError(errorText(e));
            setSuggestions(suggestionsOf(e));
            setPreview(null);
            return null;
        } finally {
            setBusy(false);
        }
    };
    const fetchPreview = async (text = qid) => setPreview(await send(false, text));
    // a suggestion goes into the field and is previewed at once, as Hae would
    const pick = (s: AdaptationSuggestion) => {
        setQid(s.qid);
        void fetchPreview(s.qid);
    };
    const save = async () => {
        if (await send(true)) {
            void refreshAdaptationViews(queryClient);
            onAdded();
            close();
        }
    };
    const close = () => {
        setQid("");
        setPreview(null);
        setError(null);
        setSuggestions([]);
        setLinkMode(false);
        onHide();
    };
    const nothingToAdd = preview !== null && preview.links_to_add.length === 0 && !preview.tag_to_add;

    let details: string | null = null;
    if (preview) {
        const asLine = { ...preview, links: [], key: "", read: true, tmdb_data: false } as AdaptationLine;
        const who = (showsChannels(preview.kind) ? preview.channels : preview.directors).join(", ");
        // "jakso sarjasta X" already says it is an episode
        details = [adaptationTitle(asLine), episodeOf(asLine) || KIND_WORDS[preview.kind], adaptationYears(asLine), who]
            .filter(Boolean).join(" · ");
    }

    return (
        <Dialog header="Lisää sovitus" visible={visible} onHide={close} className={linkMode ? "w-full md:w-50rem" : "w-full md:w-30rem"} blockScroll
            footer={linkMode ? undefined : <Button type="button" label="Tallenna" icon="pi pi-check" disabled={!preview || nothingToAdd || busy} onClick={save} />}>
            {linkMode ? (
                <>
                    {error && <p className="sv-add-error" role="alert">{error}</p>}
                    <section className="sv-ed-card" aria-label="Uusi sovitus">
                        <AdaptationCard owner={owner} line={null} onStale={setError} onCancel={() => setLinkMode(false)} onRemove={() => {}}
                            onSaved={() => {
                                void refreshAdaptationViews(queryClient);
                                onAdded();
                                close();
                            }} />
                    </section>
                </>
            ) : <>
            <form className="sv-add" onSubmit={e => { e.preventDefault(); void fetchPreview(); }}>
                <label htmlFor="sv-add-qid">Wikidata-tunniste tai Wikipedia-osoite</label>
                <div className="sv-add-row">
                    {/* locked while a request runs: the preview and Tallenna are always about the same id */}
                    <InputText id="sv-add-qid" value={qid} placeholder="Q114819 tai https://fi.wikipedia.org/wiki/…" disabled={busy}
                        onChange={e => { setQid(e.target.value); setPreview(null); }} />
                    <Button type="submit" label="Hae" icon="pi pi-search" outlined disabled={!qid.trim() || busy} loading={busy && !preview} />
                </div>
                <p className="sv-add-hint">Elokuvan, tv-sarjan, tv-sarjan jakson tai kuunnelman Wikidata-tunniste tai -osoite, tai sen suomen- tai englanninkielisen
                    Wikipedia-sivun osoite. {capital(words.to)} lisätään suomenkielinen Wikipedia-sivu tai, jos sellaista
                    ei ole, englanninkielinen.</p>
            </form>
            {error && <p className="sv-add-error" role="alert">{error}</p>}
            {suggestions.length > 0 && (
                <div className="sv-add-suggest" role="group" aria-label="Siihen perustuvat">
                    {suggestions.map(s => (
                        <Button key={s.qid} type="button" label={suggestionText(s)} size="small" outlined disabled={busy}
                            onClick={() => pick(s)} />
                    ))}
                </div>
            )}
            {preview && (
                <div className="sv-add-preview">
                    <p className="sv-add-title">{details}</p>
                    {preview.inherited
                        ? <p>{VIA_WORDS[preview.via?.kind ?? "bookseries"].shown}</p>
                        : preview.existing && <p>Sovitus on jo {words.on}: lisätään vain puuttuvat linkit.</p>}
                    {preview.links_to_add.length > 0
                        ? <p>Lisätään linkit: {preview.links_to_add.map(l => LINK_LABEL[l.source]).join(", ")}</p>
                        : !preview.inherited && <p>Kaikki linkit ovat jo {words.on}.</p>}
                    {preview.tag_to_add && <p>{capital(words.to)} lisätään asiasana {preview.tag_to_add}.</p>}
                    {nothingToAdd && <p>Ei lisättävää.</p>}
                </div>
            )}
            {byLink && (
                <p className="sv-add-hint">Ei Wikidatassa eikä Wikipediassa?{" "}
                    <Button type="button" label="Lisää linkillä" icon="pi pi-link" size="small" text disabled={busy}
                        onClick={() => { setError(null); setSuggestions([]); setLinkMode(true); }} />
                    {" "}(TMDb, IMDb, Elonet tai Internet Archive; tiedot voi kirjoittaa itse).</p>
            )}
            </>}
        </Dialog>
    );
};

/** The "Lisää sovitus" button with its dialog; onAdded refreshes the owner's page. */
export const AddAdaptationButton = ({ owner, onAdded, className }: { owner: AdaptationOwner; onAdded: () => void; className?: string }) => {
    const [open, setOpen] = useState(false);
    return (
        <>
            <Button type="button" label="Lisää sovitus" icon="pi pi-video" size="small" outlined className={className} onClick={() => setOpen(true)} />
            <AddAdaptationDialog owner={owner} visible={open} onHide={() => setOpen(false)} onAdded={onAdded} />
        </>
    );
};
