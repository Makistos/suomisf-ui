import "./sovitukset.css";

import { useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { getApiContent } from "@services/user-service";
import { getCurrenUser } from "@services/auth-service";
import { CoverGallery, type CoverGalleryHandle } from "../work/new/cover-gallery";
import type { AdaptationItem } from "./types";
import { AdaptationBlocks, adaptationCovers, type OnCover } from "./adaptation-blocks";
import { TmdbCredit } from "./tmdb-credit";
import { blocksOf } from "./utils/adaptation-rows";

/** A person's Sovitukset items (GET people/:id/adaptations): [] while loading, on error and for none; `loading` until answered. */
export const usePersonAdaptations = (personId: number | undefined): { items: AdaptationItem[]; loading: boolean } => {
    const { data, isPending, isError } = useQuery({
        // under the page's ["person", id] key, so the page's refresh reaches it
        queryKey: ["person", String(personId), "adaptations"],
        queryFn: async (): Promise<AdaptationItem[]> => (await getApiContent(`people/${personId}/adaptations`, getCurrenUser())).data,
        enabled: personId !== undefined,
    });
    return { items: data ?? [], loading: isPending && !isError };
};

/** Each adaptation once, however many of the person's books share it. */
export const adaptationCount = (items: AdaptationItem[]) => new Set(items.flatMap(i => i.lines.map(l => l.key))).size;

/** "2 sovitusta". */
export const personAdaptationCount = (items: AdaptationItem[]) => {
    const n = adaptationCount(items);
    return `${n} ${n === 1 ? "sovitus" : "sovitusta"}`;
};

/**
 * The person page's Sovitukset tab (issue #112): the films and series of the person's books and stories in the Sovitukset
 * page's rows, one list without author headings; nothing without items. Adaptations are edited on the work, series or story
 * page.
 */
export const PersonAdaptations = ({ items }: { items: AdaptationItem[] }) => {
    const blocks = useMemo(() => blocksOf(items), [items]);
    const covers = useMemo(() => adaptationCovers(items), [items]);
    const gallery = useRef<CoverGalleryHandle>(null);
    // by the image: a series block may show the series' cover or a shared book's
    const onCover: OnCover = src => gallery.current?.open(covers, Math.max(0, covers.findIndex(c => c.image.image_src === src)));
    if (items.length === 0) return null;
    return (
        <div className="sv sv-embed">
            <AdaptationBlocks blocks={blocks} onCover={onCover} />
            {/* a div: the TMDb credit is a <p> */}
            <div className="sv-embed-foot">
                {items.some(i => i.lines.some(l => l.tmdb_data)) && <TmdbCredit short />}
                <Link to="/sovitukset">Kaikki sovitukset →</Link>
            </div>
            {covers.length > 0 && <CoverGallery ref={gallery} initial={covers} />}
        </div>
    );
};
