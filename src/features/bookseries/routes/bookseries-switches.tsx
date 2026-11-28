import { lazy } from "react";

import { BookseriesListPage } from "./bookseries-list-page";
import { BookseriesPage } from "./bookseries-page";
import { PageVersionSwitch } from "@components/page-version-switch";
import { BOOKSERIES_LIST_VERSION_KEY, BOOKSERIES_PAGE_VERSION_KEY } from "@utils/page-version";

// Loaded only when an admin opens them: visitors never download them.
const BookseriesListNew = lazy(() => import("../new/bookseries-list-new").then(m => ({ default: m.BookseriesListNew })));
const BookseriesPageNew = lazy(() => import("../new/bookseries-page-new").then(m => ({ default: m.BookseriesPageNew })));

/** /bookseries: the current list, or for admins who chose it the new one under trial. */
export const BookseriesListSwitch = () => (
    <PageVersionSwitch storageKey={BOOKSERIES_LIST_VERSION_KEY} pageName="kirjasarjaluettelo" current={<BookseriesListPage />} next={<BookseriesListNew />} />
);
/** /bookseries/:id */
export const BookseriesPageSwitch = () => (
    <PageVersionSwitch storageKey={BOOKSERIES_PAGE_VERSION_KEY} pageName="kirjasarjan sivu" current={<BookseriesPage id={null} />} next={<BookseriesPageNew />} />
);
