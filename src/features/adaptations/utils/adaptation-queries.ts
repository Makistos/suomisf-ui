import type { QueryClient } from "@tanstack/react-query";

/**
 * After an adaptation save, remove or add: the Sovitukset listing and the adaptations of every work and series page
 * (["work", id, "adaptations", …]) are refetched or marked stale. A series' film shows on its works' pages, and a work's
 * link joins its series' line on the series page and in the listing. The owner's own page is refreshed by its onChanged.
 */
export const refreshAdaptationViews = (client: QueryClient) => Promise.all([
    client.invalidateQueries({ queryKey: ["adaptations"] }),
    client.invalidateQueries({ predicate: q => q.queryKey[2] === "adaptations" }),
]);
