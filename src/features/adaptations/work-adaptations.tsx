import "./sovitukset.css";

import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { getApiContent } from "@services/user-service";
import { getCurrenUser } from "@services/auth-service";
import type { AdaptationLine } from "./types";
import { AdaptationLineView } from "./adaptation-line";
import { TmdbCredit } from "./tmdb-credit";

/**
 * The work's adaptation lines (GET works/:id/adaptations); [] while loading, on error and for none.
 * `workId` is the page's own id (the route's string), so the page's invalidation of ["work", workId] after a save
 * refreshes these lines too.
 */
export const useWorkAdaptations = (workId: string | number | undefined): AdaptationLine[] => {
    const { data } = useQuery({
        queryKey: ["work", workId, "adaptations"],
        queryFn: async (): Promise<AdaptationLine[]> => (await getApiContent(`works/${workId}/adaptations`, getCurrenUser())).data,
        enabled: !!workId,
    });
    return data ?? [];
};

/** "2 sovitusta": each adaptation once. */
export const adaptationCount = (lines: AdaptationLine[]) => {
    const n = new Set(lines.map(l => l.key)).size;
    return `${n} ${n === 1 ? "sovitus" : "sovitusta"}`;
};

/**
 * A work's Sovitukset: its lines, the TMDb credit when a line's details came from TMDb, and a link to the Sovitukset page.
 * Nothing for a work without lines. "identity" adds the section heading (new work page); "old" is the old page's tab.
 */
/** `action`: an admin control beside the heading (Lisää sovitus). */
export const WorkAdaptations = ({ lines, variant, action }: { lines: AdaptationLine[]; variant: "identity" | "old"; action?: ReactNode }) => {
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
