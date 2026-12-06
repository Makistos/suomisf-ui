import "./sovitukset.css";

import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";

import { postApiContent } from "@services/user-service";
import { getCurrenUser } from "@services/auth-service";
import { ownerPath, type AdaptationLine, type AdaptationOwner, type AdaptationVia } from "./types";
import { adaptationTitle, adaptationYears } from "./utils/adaptation-rows";
import { LINK_LABEL } from "./adaptation-line";
import { refreshAdaptationViews } from "./utils/adaptation-queries";

/** The owner in the dialogs' sentences: "teoksella", "kirjasarjalle", "tältä novellilta". */
export const OWNER_WORDS = {
    work: { on: "teoksella", to: "teokselle", from: "teokselta" },
    bookseries: { on: "kirjasarjalla", to: "kirjasarjalle", from: "kirjasarjalta" },
    story: { on: "novellilla", to: "novellille", from: "novellilta" },
} as const;

export const capital = (s: string) => s[0].toUpperCase() + s.slice(1);

/** POST works/:id/adaptations/wikidata's answer (backend app/impl_adaptations.py wikidata_adaptation). */
interface AddPreview {
    qid: string;
    kind: "film" | "tv";
    title_fi: string | null;
    orig_title: string;
    year_start: number | null;
    year_end: number | null;
    running: boolean;
    directors: string[];
    channels: string[];
    existing: boolean;
    links_to_add: { source: AdaptationLine["links"][number]["source"]; url: string }[];
    tag_to_add: "elokuva" | "tv-sarja" | null;
    saved: boolean;
    /** The work already shows the film through its series (or a story), `via`: nothing is added, it is edited there. */
    inherited?: boolean;
    via?: AdaptationVia | null;
}


/** postApiContent rejects with { response: the server's answer as JSON text, status }: its data.msg is the reason. */
export const errorText = (e: unknown) => {
    try {
        const msg = JSON.parse((e as { response: string }).response)?.data?.msg;
        if (typeof msg === "string" && msg) return msg;
    } catch { /* not JSON: the general message */ }
    return "Haku epäonnistui. Yritä uudelleen.";
};

/**
 * Lisää sovitus (sovitukset.md): a Wikidata id or a fi/en Wikipedia address in, the item's details and the links the owner (a work
 * or a book series) lacks as a preview, then Tallenna adds them (and the elokuva / tv-sarja tag). The backend reads Wikidata again
 * on save.
 */
export const AddAdaptationDialog = ({ owner, visible, onHide, onAdded }:
    { owner: AdaptationOwner; visible: boolean; onHide: () => void; onAdded: () => void }) => {
    const words = OWNER_WORDS[owner.kind];
    const user = useMemo(() => getCurrenUser(), []);
    const queryClient = useQueryClient();
    const [qid, setQid] = useState("");
    const [preview, setPreview] = useState<AddPreview | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const send = async (save: boolean): Promise<AddPreview | null> => {
        setBusy(true);
        setError(null);
        try {
            return (await postApiContent(`${ownerPath(owner)}/adaptations/wikidata`, { qid, save }, user)).response as unknown as AddPreview;
        } catch (e) {
            setError(errorText(e));
            setPreview(null);
            return null;
        } finally {
            setBusy(false);
        }
    };
    const fetchPreview = async () => setPreview(await send(false));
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
        onHide();
    };
    const nothingToAdd = preview !== null && preview.links_to_add.length === 0 && !preview.tag_to_add;

    let details: string | null = null;
    if (preview) {
        const asLine = { ...preview, links: [], key: "", read: true, tmdb_data: false } as AdaptationLine;
        const who = (preview.kind === "tv" ? preview.channels : preview.directors).join(", ");
        details = [adaptationTitle(asLine), preview.kind === "tv" ? "tv-sarja" : "elokuva", adaptationYears(asLine), who]
            .filter(Boolean).join(" · ");
    }

    return (
        <Dialog header="Lisää sovitus" visible={visible} onHide={close} className="w-full md:w-30rem" blockScroll
            footer={<Button type="button" label="Tallenna" icon="pi pi-check" disabled={!preview || nothingToAdd || busy} onClick={save} />}>
            <form className="sv-add" onSubmit={e => { e.preventDefault(); void fetchPreview(); }}>
                <label htmlFor="sv-add-qid">Wikidata-tunniste tai Wikipedia-osoite</label>
                <div className="sv-add-row">
                    {/* locked while a request runs: the preview and Tallenna are always about the same id */}
                    <InputText id="sv-add-qid" value={qid} placeholder="Q114819 tai https://fi.wikipedia.org/wiki/…" disabled={busy}
                        onChange={e => { setQid(e.target.value); setPreview(null); }} />
                    <Button type="submit" label="Hae" icon="pi pi-search" outlined disabled={!qid.trim() || busy} loading={busy && !preview} />
                </div>
                <p className="sv-add-hint">Elokuvan tai tv-sarjan Wikidata-tunniste tai -osoite, tai sen suomen- tai englanninkielisen
                    Wikipedia-sivun osoite. {capital(words.to)} lisätään suomenkielinen Wikipedia-sivu tai, jos sellaista
                    ei ole, englanninkielinen.</p>
            </form>
            {error && <p className="sv-add-error" role="alert">{error}</p>}
            {preview && (
                <div className="sv-add-preview">
                    <p className="sv-add-title">{details}</p>
                    {preview.inherited
                        ? (preview.via?.kind === "story"
                            ? <p>Sovitus näkyy jo novellin kautta. Muokkaa sitä novellin sivulla.</p>
                            : <p>Sovitus näkyy jo kirjasarjan kautta. Muokkaa sitä kirjasarjan sivulla.</p>)
                        : preview.existing && <p>Sovitus on jo {words.on}: lisätään vain puuttuvat linkit.</p>}
                    {preview.links_to_add.length > 0
                        ? <p>Lisätään linkit: {preview.links_to_add.map(l => LINK_LABEL[l.source]).join(", ")}</p>
                        : !preview.inherited && <p>Kaikki linkit ovat jo {words.on}.</p>}
                    {preview.tag_to_add && <p>{capital(words.to)} lisätään asiasana {preview.tag_to_add}.</p>}
                    {nothingToAdd && <p>Ei lisättävää.</p>}
                </div>
            )}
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
