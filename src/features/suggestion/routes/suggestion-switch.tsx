import { lazy } from "react";

import { SuggestionPage } from "./suggestion-page";
import { PageVersionSwitch } from "@components/page-version-switch";
import { SUGGESTION_PAGE_VERSION_KEY } from "@utils/page-version";

// Loaded only when an admin opens it: visitors never download it.
const SuggestionPageNew = lazy(() => import("../new/suggestion-page-new").then(m => ({ default: m.SuggestionPageNew })));

/** /suggestions: the current page, or for admins who chose it the new one under trial. */
export const SuggestionSwitch = () => (
    <PageVersionSwitch storageKey={SUGGESTION_PAGE_VERSION_KEY} pageName="ehdotussivu" current={<SuggestionPage />} next={<SuggestionPageNew />} />
);
