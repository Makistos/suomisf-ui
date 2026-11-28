import { lazy } from "react";

import SearchResultsPage from "./search-results-page";
import { PageVersionSwitch } from "@components/page-version-switch";
import { SEARCH_PAGE_VERSION_KEY } from "@utils/page-version";

// Loaded only when an admin opens it: visitors never download it.
const SearchResultsNew = lazy(() => import("../new/search-results-new").then(m => ({ default: m.SearchResultsNew })));

/** /search: the current results page, or for admins who chose it the new one under trial. The menu's search box is public. */
export const SearchSwitch = () => (
    <PageVersionSwitch storageKey={SEARCH_PAGE_VERSION_KEY} pageName="hakusivu" current={<SearchResultsPage />} next={<SearchResultsNew />} />
);
