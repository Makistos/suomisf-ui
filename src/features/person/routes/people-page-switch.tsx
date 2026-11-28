import { lazy } from "react";

import { PeoplePage } from "./people-page";
import { PageVersionSwitch } from "@components/page-version-switch";
import { PEOPLE_PAGE_VERSION_KEY } from "@utils/page-version";

// Loaded only when an admin opens it: visitors never download it.
const PeopleListNew = lazy(() => import("../list/people-list-new").then(m => ({ default: m.PeopleListNew })));

/** /people: the current list, or for admins who chose it the new one under trial. */
export const PeoplePageSwitch = () => (
    <PageVersionSwitch storageKey={PEOPLE_PAGE_VERSION_KEY} pageName="henkilöluettelo" current={<PeoplePage />} next={<PeopleListNew />} />
);
