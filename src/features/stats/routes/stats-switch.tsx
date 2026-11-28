import { lazy } from "react";

import { StatsPage } from "./stats";
import { PageVersionSwitch } from "@components/page-version-switch";
import { STATS_PAGE_VERSION_KEY } from "@utils/page-version";

// Loaded only when an admin opens it: visitors never download it.
const StatsPageNew = lazy(() => import("../new/stats-page-new").then(m => ({ default: m.StatsPageNew })));

/** /stats: the current page, or for admins who chose it the new one under trial. */
export const StatsSwitch = () => (
    <PageVersionSwitch storageKey={STATS_PAGE_VERSION_KEY} pageName="tilastosivu" current={<StatsPage />} next={<StatsPageNew />} />
);
