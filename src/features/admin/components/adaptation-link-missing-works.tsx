import { useMemo, useState } from "react";
import { Button } from "primereact/button";
import { InputNumber } from "primereact/inputnumber";

import { getCurrenUser } from "@services/auth-service";
import { fetchIncompleteWorks, IncompleteWorksResult } from "../api/incomplete-works";
import { WorkResultList } from "./work-result-list";

/**
 * Sovitukset (docs/ui-redesign/pages/sovitukset.md): random works tagged elokuva or tv-sarja that have no TMDb, IMDb or
 * Wikidata link, so their Sovitukset section stays empty until one is added (missing_fields "adaptation_link"); a work
 * whose book series (or one above it) has such a link is left out, as the series' adaptation shows on its page.
 */
export const AdaptationLinkMissingWorks = () => {
    const user = useMemo(() => getCurrenUser(), []);
    const [count, setCount] = useState(10);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const [result, setResult] = useState<IncompleteWorksResult | null>(null);

    const search = async () => {
        setLoading(true);
        setError(false);
        try {
            setResult(await fetchIncompleteWorks(count, ["adaptation_link"], user));
        } catch {
            setError(true);
            setResult(null);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <p className="mt-0 mb-3 text-color-secondary">
                Teokset, joilla on asiasana elokuva, tv-sarja tai kuunnelma mutta ei TMDb-, IMDb- eikä Wikidata-linkkiä, ei teoksella eikä sen kirjasarjalla (tai sarjalla, johon se kuuluu).
                Linkin lisääminen tuo sovituksen tiedot teoksen sivulle ja Sovitukset-sivulle.
            </p>
            <div className="flex align-items-end gap-3 flex-wrap mb-4">
                <div className="flex flex-column gap-2">
                    <label htmlFor="adaptation-link-count" className="font-bold">Lukumäärä</label>
                    <InputNumber inputId="adaptation-link-count" value={count} onValueChange={e => setCount(e.value || 10)} min={1} max={100} />
                </div>
                <Button label="Hae teoksia" icon="pi pi-search" loading={loading} onClick={search} />
            </div>
            {error && <p className="text-red-500 m-0">Haku epäonnistui.</p>}
            {result && <WorkResultList result={result} />}
        </div>
    );
};
