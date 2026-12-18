import "../../user/new/user-new.css";

import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FormDialog } from "@components/forms/form-dialog";

import { getCurrenUser } from "@services/auth-service";
import { isAdmin } from "@features/user/utils/is-admin";
import { LoadError } from "@components/load-error";
import { RandomIncompleteWorks } from "../components/random-incomplete-works";
import { KirjasampoUnimportedWorks } from "../components/kirjasampo-unimported-works";
import { KirjasampoMissingCheck } from "../components/kirjasampo-missing-check";
import { AdaptationLinkMissingWorks } from "../components/adaptation-link-missing-works";
import { SimilarTags } from "../components/similar-tags";
import { WorkLinkSources } from "../components/work-link-sources";
import { FeedbackAdmin } from "@features/feedback/admin/feedback-admin";
import { useFeedback } from "@features/feedback/feedback-provider";

const WorkForm = lazy(() => import("@features/work/components/work-form").then(m => ({ default: m.WorkForm })));
const PersonForm = lazy(() => import("@features/person/components/person-form").then(m => ({ default: m.PersonForm })));

/** The tools, one visible at a time (decided); a new tool goes in this list. */
const TOOLS = [
    { slug: "palaute", title: "Palaute", about: "Käyttäjien ja vierailijoiden viestit ylläpidolle.", Tool: FeedbackAdmin },
    { slug: "keskeneraiset", title: "Satunnainen keskeneräinen teos", about: "Teoksia, joilta puuttuu tietoja, satunnaisessa järjestyksessä.", Tool: RandomIncompleteWorks },
    { slug: "kirjasampo", title: "Kirjasampo-asiasanat tuomatta", about: "Kirjasampoon linkitetyt teokset, joiden asiasanoja ei ole tuotu.", Tool: KirjasampoUnimportedWorks },
    { slug: "kirjasampo-puuttuvat", title: "Kirjasampo: puuttuvat", about: "Onko Kirjasampo lisännyt teokset, joilla on asiasana puuttuu_kirjasammosta?", Tool: KirjasampoMissingCheck },
    { slug: "sovituslinkit", title: "Sovitukset: linkit puuttuvat", about: "Elokuva-, tv-sarja- tai kuunnelma-asiasanan teokset ilman TMDb-, IMDb- tai Wikidata-linkkiä teoksella tai sen kirjasarjalla.", Tool: AdaptationLinkMissingWorks },
    { slug: "asiasanaparit", title: "Samankaltaiset asiasanat", about: "Ehdotetut asiasanaparit: yhdistä, hylkää tai merkitse liittyviksi.", Tool: SimilarTags },
    { slug: "linkkilahteet", title: "Teosten linkkien lähteet", about: "Mistä teosten linkit tulevat, lähteittäin.", Tool: WorkLinkSources },
] as const;

/** The admin page in the identity style, under trial (users-admin.md): the tool buttons above the chosen tool, only that one loads. */
export const AdminPageNew = () => {
    const user = useMemo(() => getCurrenUser(), []);
    const [params, setParams] = useSearchParams();
    const unread = useFeedback().counts?.unread ?? 0;
    const [form, setForm] = useState<"work" | "person" | null>(null);
    useEffect(() => { document.title = "Ylläpito"; }, []);
    if (!isAdmin(user)) return <LoadError notFoundTitle="Ei käyttöoikeutta" notFoundText="Sivu on vain ylläpitäjille." />;
    const chosen = TOOLS.find(t => t.slug === params.get("tyokalu")) ?? TOOLS[0];
    const Tool = chosen.Tool;

    return (
        <main className="usr" data-admin-page="uusi">
            <header className="usr-head">
                <h1>Ylläpito</h1>
                <div className="usr-actions" role="group" aria-label="Pikatoiminnot">
                    <button type="button" onClick={() => setForm("work")}>Uusi teos</button>
                    <button type="button" onClick={() => setForm("person")}>Uusi henkilö</button>
                    <Link to="/changes">Muutokset</Link>
                    <Link to="/users">Käyttäjät</Link>
                </div>
            </header>
            {/* the tool buttons above the tool (owner, 2026-11-28); the chosen button names the tool, so no heading repeats it */}
            <div className="usr-admin">
                <nav aria-label="Työkalut">
                    <ul className="usr-tools">
                        {TOOLS.map(t => (
                            <li key={t.slug}>
                                <button type="button" aria-current={t.slug === chosen.slug} onClick={() => setParams({ tyokalu: t.slug })}>
                                    <b>{t.title}{t.slug === "palaute" && unread > 0 && <span className="usr-count"> {unread}</span>}</b><span>{t.about}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </nav>
                <section className="usr-tool" aria-label={chosen.title}>
                    {/* key: a new tool starts fresh and loads only its own data */}
                    <Tool key={chosen.slug} />
                </section>
            </div>
            {form && (
                <FormDialog maximizable blockScroll className="w-full lg:w-6" header={form === "work" ? "Uusi teos" : "Uusi henkilö"} visible onHide={() => setForm(null)}>
                    <Suspense fallback={<p className="usr-empty">Ladataan…</p>}>
                        {form === "work" ? <WorkForm workId={null} onSubmitCallback={() => setForm(null)} /> : <PersonForm data={null} onSubmitCallback={() => setForm(null)} />}
                    </Suspense>
                </FormDialog>
            )}
        </main>
    );
};
