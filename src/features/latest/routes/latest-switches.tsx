import { lazy } from "react";

import { LatestAdditions } from "./latest-additions";
import { Changes } from "@features/changes/routes/changes-page";
import { PageVersionSwitch } from "@components/page-version-switch";
import { CHANGES_PAGE_VERSION_KEY, LATEST_PAGE_VERSION_KEY } from "@utils/page-version";

// Loaded only when an admin opens them: visitors never download them.
const LatestPageNew = lazy(() => import("../new/latest-page-new").then(m => ({ default: m.LatestPageNew })));
const ChangesPageNew = lazy(() => import("../new/changes-page-new").then(m => ({ default: m.ChangesPageNew })));

/** /latest: the current page, or for admins who chose it the new one under trial. */
export const LatestSwitch = () => (
    <PageVersionSwitch storageKey={LATEST_PAGE_VERSION_KEY} pageName="uusimpien sivu" current={<LatestAdditions />} next={<LatestPageNew />} />
);
/** /changes */
export const ChangesSwitch = () => (
    <PageVersionSwitch storageKey={CHANGES_PAGE_VERSION_KEY} pageName="muutossivu" current={<Changes />} next={<ChangesPageNew />} />
);
