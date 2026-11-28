import { lazy } from "react";

import { PubseriesListPage } from "./pubseries-list-page";
import { PubseriesPage } from "./pubseries-page";
import { PageVersionSwitch } from "@components/page-version-switch";
import { PUBSERIES_LIST_VERSION_KEY, PUBSERIES_PAGE_VERSION_KEY } from "@utils/page-version";

// Loaded only when an admin opens them: visitors never download them.
const PubseriesListNew = lazy(() => import("../new/pubseries-list-new").then(m => ({ default: m.PubseriesListNew })));
const PubseriesPageNew = lazy(() => import("../new/pubseries-page-new").then(m => ({ default: m.PubseriesPageNew })));

/** /pubseries: the current list, or for admins who chose it the new one under trial. */
export const PubseriesListSwitch = () => (
    <PageVersionSwitch storageKey={PUBSERIES_LIST_VERSION_KEY} pageName="sarjaluettelo" current={<PubseriesListPage />} next={<PubseriesListNew />} />
);
/** /pubseries/:id */
export const PubseriesPageSwitch = () => (
    <PageVersionSwitch storageKey={PUBSERIES_PAGE_VERSION_KEY} pageName="sarjasivu" current={<PubseriesPage id={null} />} next={<PubseriesPageNew />} />
);
