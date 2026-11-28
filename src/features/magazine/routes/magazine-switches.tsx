import { lazy } from "react";

import { MagazinesPage } from "./magazines-page";
import { MagazinePage } from "./magazine-page";
import { IssuePage } from "@features/issue/routes/issue-page";
import { PageVersionSwitch } from "@components/page-version-switch";
import { ISSUE_PAGE_VERSION_KEY, MAGAZINE_PAGE_VERSION_KEY, MAGAZINES_PAGE_VERSION_KEY } from "@utils/page-version";

// Loaded only when an admin opens them: visitors never download them.
const MagazinesPageNew = lazy(() => import("../new/magazines-page-new").then(m => ({ default: m.MagazinesPageNew })));
const MagazinePageNew = lazy(() => import("../new/magazine-page-new").then(m => ({ default: m.MagazinePageNew })));
const IssuePageNew = lazy(() => import("@features/issue/new/issue-page-new").then(m => ({ default: m.IssuePageNew })));

/** /magazines: the current list, or for admins who chose it the new one under trial. */
export const MagazinesPageSwitch = () => (
    <PageVersionSwitch storageKey={MAGAZINES_PAGE_VERSION_KEY} pageName="lehtiluettelo" current={<MagazinesPage />} next={<MagazinesPageNew />} />
);
/** /magazines/:id */
export const MagazinePageSwitch = () => (
    <PageVersionSwitch storageKey={MAGAZINE_PAGE_VERSION_KEY} pageName="lehden sivu" current={<MagazinePage />} next={<MagazinePageNew />} />
);
/** /issues/:id */
export const IssuePageSwitch = () => (
    <PageVersionSwitch storageKey={ISSUE_PAGE_VERSION_KEY} pageName="numerosivu" current={<IssuePage id={null} />} next={<IssuePageNew />} />
);
