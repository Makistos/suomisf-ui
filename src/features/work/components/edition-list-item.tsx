import { useCallback, useMemo, useState } from "react";
import { FileUpload, FileUploadHandlerEvent } from "primereact/fileupload";
import axios from "axios";

import { Edition, EditionDetails, EditionPrice } from "@features/edition";
import { combineEditions } from "@features/edition/utils/combine-editions";
import { deleteEditionImage } from "@api/edition/delete-edition-image";
import { getCurrenUser } from "@services/auth-service";
import authHeader from "@services/auth-header";
import { isAdmin } from "@features/user";
import { ImageView } from "@utils/image-view";
import { prepareCoverUpload } from "@utils/prepare-cover-upload";
import { Work } from "../types";

/** A readable reason for a failed cover upload. */
const uploadErrorMessage = (err: unknown): string => {
    if (axios.isAxiosError(err)) {
        if (err.response?.status === 413) {
            return 'Kuva on liian suuri.';
        }
        const msg = err.response?.data?.msg;
        if (typeof msg === 'string' && msg) return msg;
        return err.response ? `Palvelin vastasi ${err.response.status}.` : 'Yhteysvirhe.';
    }
    return err instanceof Error ? err.message : 'Tuntematon virhe.';
};

export const EditionListItem = ({ editions, work, onSubmitCallback, onUpload, onUploadError, highlightEditionId, editionPrice }: {
    editions: Edition[];
    work?: Work;
    onSubmitCallback: any;
    onUpload: any;
    onUploadError: (message: string) => void;
    highlightEditionId?: string | null;
    editionPrice?: EditionPrice;
}) => {
    const user = useMemo(() => { return getCurrenUser() }, []);
    const [currIdx, setCurrIdx] = useState(0);
    const edition = combineEditions(editions, user);

    const customSave = useCallback(async (event: FileUploadHandlerEvent) => {

        // Get the edition ID from the currently displayed image
        if (!edition) return;

        //const currentImage = edition.images[currIdx];
        //const targetEditionId = currentImage ? currentImage.edition_id : edition.id;
        const uploadUrl = `editions/${edition.id}/images`;

        try {
            // Phone photos are large and may not be JPEG.
            const file = await prepareCoverUpload(event.files[0]);
            const form = new FormData();
            form.append('file', file, file.name);
            await axios.post(import.meta.env.VITE_API_URL + uploadUrl, form, {
                headers: authHeader()
            });
            onUpload();
        } catch (err) {
            onUploadError(uploadErrorMessage(err));
        } finally {
            // Basic FileUpload: allow choosing a file again.
            event.options.clear();
        }
    }, [onUpload, onUploadError, edition]);

    // Check if this edition should be highlighted
    const shouldHighlight = highlightEditionId && editions.some(e => e.id.toString() === highlightEditionId);

    const deleteImage = useCallback((itemId: number | string, imageId: number) => {
        deleteEditionImage(itemId, imageId);
        onUpload();
    }, [onUpload]);

    if (!work || !edition) return null;

    return (
        <div className={`col-12 edition-list-item ${shouldHighlight ? 'highlighted-edition' : ''}`}>
            <div className="flex flex-column sm:flex-row gap-3 align-items-start">
                <div className="flex-1 min-w-0">
                    <EditionDetails edition={edition} card work={work}
                        onSubmitCallback={onSubmitCallback}
                        editionPrice={editionPrice} />
                </div>
                <div className="flex-shrink-0 flex justify-content-center sm:justify-content-end align-items-center">
                    {edition.images.length > 0 ?
                        <ImageView
                            itemId={edition.id}
                            alt={`${edition.title}, kansikuva`}
                            images={[...edition.images].sort((a, b) => a.id - b.id)}
                            idx={currIdx}
                            saveFunc={customSave}
                            deleteFunc={deleteImage}
                            onUpload={onUpload}
                            idxCb={setCurrIdx}
                            editionCount={editions.length} />
                        : isAdmin(user) &&
                        <FileUpload
                            id={"editionimage_" + edition.id}
                            mode="basic"
                            accept="image/*"
                            name="image"
                            uploadLabel="Lisää kuva"
                            auto
                            customUpload
                            uploadHandler={customSave}
                            onUpload={onUpload}
                        />
                    }
                </div>
            </div>
        </div>
    );
};
