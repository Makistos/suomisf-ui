import "./sovitukset.css";

import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { Checkbox } from "primereact/checkbox";

import { getApiContent, postApiContent } from "@services/user-service";
import { getCurrenUser } from "@services/auth-service";
import type { AdaptationOwner, EditableAdaptationLine } from "./types";
import { AdaptationLineView } from "./adaptation-line";
import { AddAdaptationDialog } from "./add-adaptation-dialog";
import { AdaptationCard, EditElsewhere, hasOwnLinks, statusOf } from "./adaptation-card";
import { errorText } from "./utils/adaptation-errors";
import { capital, ownerPath, ownerQueryKey, OWNER_WORDS } from "./owner";
import { adaptationLineText } from "./utils/adaptation-rows";
import { refreshAdaptationViews } from "./utils/adaptation-queries";

/**
 * Muokkaa sovituksia (sovitukset.md): the owner's adaptations (a work's, a book series' or a short story's), each with its links and details typed
 * by hand; Lisää sovitus and adding by link on top; removing asks first (and, for the last one, whether the elokuva / tv-sarja tag
 * goes too). On a work, a line that comes only from its series is listed greyed with a link to the series page.
 */
export const EditAdaptationsDialog = ({ owner, visible, onHide, onChanged }:
    { owner: AdaptationOwner; visible: boolean; onHide: () => void; onChanged: () => void }) => {
    const user = useMemo(() => getCurrenUser(), []);
    const queryClient = useQueryClient();
    const words = OWNER_WORDS[owner.kind];
    // under the page's key: its invalidation after a save refreshes the form too
    const queryKey = [...ownerQueryKey(owner), "adaptations", "edit"];
    const { data: lines = null, error: loadError, refetch } = useQuery({
        queryKey,
        queryFn: async (): Promise<EditableAdaptationLine[]> => (await getApiContent(`${ownerPath(owner)}/adaptations/edit`, user)).data,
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
        void refreshAdaptationViews(queryClient);
        onChanged();
    };
    const stale = (message: string) => {
        setError(message);
        setOpen(null);
        void refetch();
    };
    // the tag question comes with the owner's last line of its own (inherited lines need no tag on the work)
    const ownLines = lines?.filter(hasOwnLinks).length ?? 0;
    const remove = async () => {
        if (!removing) return;
        const last = ownLines === 1;
        try {
            const resp = await postApiContent(`${ownerPath(owner)}/adaptations/remove`, { key: removing.key, remove_tag: last && removeTag }, user);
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
                    <AdaptationCard owner={owner} line={null} onSaved={saved} onStale={stale} onCancel={() => setOpen(null)} onRemove={() => {}} />
                </section>
            )}
            {lines?.length === 0 && <p>{capital(words.on)} ei ole sovituksia.</p>}
            {lines?.map(line => (
                <section key={line.key} className={hasOwnLinks(line) ? "sv-ed-card" : "sv-ed-card sv-ed-inherited"}
                    aria-label={adaptationLineText(line)}>
                    <div className="sv-ed-head">
                        <AdaptationLineView line={line} />
                        {!hasOwnLinks(line) ? <EditElsewhere via={line.via} />
                            : open !== line.key && <Button type="button" label="Muokkaa" size="small" text onClick={() => setOpen(line.key)} />}
                    </div>
                    {open === line.key && (
                        <AdaptationCard owner={owner} line={line} onSaved={saved} onStale={stale} onCancel={() => setOpen(null)}
                            onRemove={() => setRemoving(line)} />
                    )}
                </section>
            ))}
            <AddAdaptationDialog owner={owner} visible={adding} onHide={() => setAdding(false)}
                onAdded={onChanged} byLink={false} />
            <Dialog header="Poista sovitus?" visible={removing !== null} onHide={() => setRemoving(null)} className="w-full md:w-30rem"
                footer={<>
                    <Button type="button" label="Peruuta" text onClick={() => setRemoving(null)} />
                    <Button type="button" label="Poista" icon="pi pi-trash" severity="danger" onClick={() => void remove()} />
                </>}>
                {removing && <p>Sovituksen linkit poistetaan tältä {words.from}: {adaptationLineText(removing)}.{" "}
                    {words.removed}</p>}
                {removing && ownLines === 1 && (
                    <span className="sv-ed-running">
                        <Checkbox inputId="sv-ed-remove-tag" checked={removeTag} onChange={e => setRemoveTag(!!e.checked)} />
                        <label htmlFor="sv-ed-remove-tag">Poista {words.from} myös tagi elokuva / tv-sarja / kuunnelma</label>
                    </span>
                )}
            </Dialog>
        </Dialog>
    );
};

/** The "Muokkaa sovituksia" button with its dialog; onChanged refreshes the owner's page. */
export const EditAdaptationsButton = ({ owner, onChanged }: { owner: AdaptationOwner; onChanged: () => void }) => {
    const [open, setOpen] = useState(false);
    return (
        <>
            <Button type="button" label="Muokkaa sovituksia" icon="pi pi-pencil" size="small" outlined onClick={() => setOpen(true)} />
            <EditAdaptationsDialog owner={owner} visible={open} onHide={() => setOpen(false)} onChanged={onChanged} />
        </>
    );
};
