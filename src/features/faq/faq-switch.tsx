import { lazy } from "react";

import { FAQ } from "../../faq";
import { PageVersionSwitch } from "@components/page-version-switch";
import { FAQ_PAGE_VERSION_KEY } from "@utils/page-version";

const FaqPageNew = lazy(() => import("./faq-page-new").then(m => ({ default: m.FaqPageNew })));

/** /faq: the current page, or for admins who chose it the new one under trial. */
export const FaqSwitch = () => (
    <PageVersionSwitch storageKey={FAQ_PAGE_VERSION_KEY} pageName="tietosivu" current={<FAQ />} next={<FaqPageNew />} />
);
