import "./sovitukset.css";

import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { getApiContent } from "@services/user-service";
import { getCurrenUser } from "@services/auth-service";
import type { AdaptationLine, AdaptationOwner } from "./types";
import { ownerPath, ownerQueryKey } from "./owner";
import { AdaptationLineView } from "./adaptation-line";
import { TmdbCredit } from "./tmdb-credit";

/**
 * The owner's adaptation lines (GET works/:id/adaptations, bookseries/:id/adaptations, shorts/:id/adaptations); [] while loading, on error and for
 * none. `owner.id` is the page's own id (the route's string), so the page's invalidation of [page key, id] after a save
 * refreshes these lines too. A work's lines include those of its series and their parents (`via`).
 */
export const useOwnerAdaptations = (owner: AdaptationOwner | null): AdaptationLine[] => {
    const { data } = useQuery({
        queryKey: owner ? [...ownerQueryKey(owner), "adaptations"] : ["owner-adaptations-none"],
        queryFn: async (): Promise<AdaptationLine[]> => (await getApiContent(`${ownerPath(owner!)}/adaptations`, getCurrenUser())).data,
        enabled: !!owner?.id,
    });
    return data ?? [];
};

/** "2 sovitusta": each adaptation once. */
export const adaptationCount = (lines: AdaptationLine[]) => {
    const n = new Set(lines.map(l => l.key)).size;
    return `${n} ${n === 1 ? "sovitus" : "sovitusta"}`;
};

/**
 * A work's, a series' or a story's Sovitukset: its lines (a work's inherited ones say where from), the TMDb credit when a line's
 * details came from TMDb, and a link to the Sovitukset page. Nothing without lines. "identity" adds the section heading
 * (new pages); "old" is the old page's tab. `action`: admin controls beside the heading (Muokkaa sovituksia, Lisää sovitus).
 */
export const OwnerAdaptations = ({ lines, variant, action }: { lines: AdaptationLine[]; variant: "identity" | "old"; action?: ReactNode }) => {
    if (lines.length === 0) return null;
    return (
        <div className="sv sv-embed">
            {variant === "identity"
                ? <div className="sv-embed-hrow"><h2 id="sovitukset-h" className="sv-embed-h">Sovitukset</h2>{action}</div>
                : action && <div className="sv-embed-hrow">{action}</div>}
            {lines.map(l => <AdaptationLineView key={l.key} line={l} />)}
            <p className="sv-embed-foot">
                {lines.some(l => l.tmdb_data) && <TmdbCredit short />}
                <Link to="/sovitukset">Kaikki sovitukset →</Link>
            </p>
        </div>
    );
};
