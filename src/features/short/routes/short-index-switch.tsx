import { lazy } from "react";

import { ShortSearchPage } from "./short-search-page";
import { PageVersionSwitch } from "@components/page-version-switch";
import { SHORTINDEX_PAGE_VERSION_KEY } from "@utils/page-version";

// Loaded only when an admin opens it: visitors never download it.
const ShortIndexNew = lazy(() => import("../index/short-index-new").then(m => ({ default: m.ShortIndexNew })));

/** /shortstoryindex: the current search, or for admins who chose it the new index under trial. */
export const ShortIndexSwitch = () => (
    <PageVersionSwitch storageKey={SHORTINDEX_PAGE_VERSION_KEY} pageName="novellihakemisto" current={<ShortSearchPage />} next={<ShortIndexNew />} />
);
