import { lazy } from "react";

import { Awards } from "./awards-page";
import { AwardPage } from "./award-page";
import { PageVersionSwitch } from "@components/page-version-switch";
import { AWARD_PAGE_VERSION_KEY, AWARDS_PAGE_VERSION_KEY } from "@utils/page-version";

// Loaded only when an admin opens them: visitors never download them.
const AwardsPageNew = lazy(() => import("../new/awards-page-new").then(m => ({ default: m.AwardsPageNew })));
const AwardPageNew = lazy(() => import("../new/award-page-new").then(m => ({ default: m.AwardPageNew })));

/** /awards: the current list, or for admins who chose it the new one under trial. */
export const AwardsPageSwitch = () => (
    <PageVersionSwitch storageKey={AWARDS_PAGE_VERSION_KEY} pageName="palkintoluettelo" current={<Awards />} next={<AwardsPageNew />} />
);
/** /awards/:id */
export const AwardPageSwitch = () => (
    <PageVersionSwitch storageKey={AWARD_PAGE_VERSION_KEY} pageName="palkintosivu" current={<AwardPage id={null} />} next={<AwardPageNew />} />
);
