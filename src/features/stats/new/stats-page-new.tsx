import "./stats-new.css";

import { useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

import { getCurrenUser } from "@services/auth-service";
import { isAdmin } from "@features/user";
import { TABS } from "../tabs/stats-tabs";

/**
 * The statistics in the identity style, under trial for admins: the same tabs and charts as the current page (docs/stats-plan.md,
 * done 2026-10-13) in the identity frame, the open tab in the URL as before (?tab=…), so links to a tab keep working.
 */
export const StatsPageNew = () => {
    const [params, setParams] = useSearchParams();
    const admin = useMemo(() => isAdmin(getCurrenUser()), []);
    const tabs = TABS.filter(t => !t.adminOnly || admin);
    const active = tabs.find(t => t.key === params.get("tab")) ?? tabs[0];
    useEffect(() => { document.title = "Tilastot"; }, []);

    return (
        <main className="st" data-stats-page="uusi">
            <header className="st-head">
                <h1>Tilastot</h1>
                <p>Bibliografian julkaisut, sisältö, henkilöt, kustantajat, novellit, lehdet ja palkinnot luvuin ja kaavioin.</p>
            </header>
            <div className="st-tabs" role="tablist" aria-label="Tilastojen aiheet">
                {tabs.map(t => (
                    <button key={t.key} type="button" role="tab" id={`st-tab-${t.key}`} aria-selected={t.key === active.key} aria-controls="st-panel"
                        onClick={() => setParams({ tab: t.key }, { replace: true })}>{t.header}</button>
                ))}
            </div>
            {/* key: each tab mounts fresh and fetches its own data when opened, as on the current page */}
            <section id="st-panel" role="tabpanel" aria-labelledby={`st-tab-${active.key}`} key={active.key}>
                {active.content()}
            </section>
        </main>
    );
};
