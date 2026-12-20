import { useLocation, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { getCurrenUser } from "@services/auth-service";
import { getApiContent } from "@services/user-service";

/** The work id of /works/:id, or of the work an /editions/:id printing belongs to. */
export function useEffectiveWorkId(
    idFromProps?: string | null,
    editionId?: string | null,
) {
    let isEditionId = false;
    const location = useLocation();
    if (location.pathname.includes('editions')) {
        isEditionId = true;
    }

    const { itemId } = useParams<{ itemId?: string }>();
    const resolvedWorkId = idFromProps ?? itemId;

    // Always call useQuery, but conditionally enable it
    const {
        data: fetchedWorkId,
        isLoading,
        error,
        refetch,
    } = useQuery({
        queryKey: ['workIdFromEdition', resolvedWorkId],
        queryFn: async (): Promise<string> => {
            const editionIdToUse = isEditionId ? itemId : editionId;
            if (!editionIdToUse) {
                throw new Error('editionId is required to resolve workId');
            }
            const user = getCurrenUser();
            const response = await getApiContent(`editions/${editionIdToUse}/work`, user);
            return String(response.data);
        },
        enabled: isEditionId,
    });

    // If we have a resolved workId from props or params, return it immediately
    if (resolvedWorkId && !isEditionId) {
        return {
            workId: resolvedWorkId,
            isLoading: false,
            error: null,
            highlightEditionId: null,
            refetch,
        };
    }

    // Otherwise return the fetched workId from edition
    return {
        workId: fetchedWorkId,
        isLoading,
        error,
        highlightEditionId: isEditionId ? itemId : null,
        refetch,
    };
}
