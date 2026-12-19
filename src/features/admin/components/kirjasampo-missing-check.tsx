import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "primereact/button";
import { ProgressBar } from "primereact/progressbar";
import { ProgressSpinner } from "primereact/progressspinner";
import { Tag } from "primereact/tag";

import { getCurrenUser } from "@services/auth-service";
import { getApiContent, postApiContent } from "@services/user-service";

interface Finding {
    id: number;
    work: { id: number; title: string; author_str: string | null };
    url: string;
    kirjasampo_title: string | null;
    // Found by a title search (the work has no author), not by its author.
    title_only: boolean;
    // The work has a Kirjasampo link now.
    linked: boolean;
    // The work still has the tag puuttuu_kirjasammosta.
    tagged: boolean;
}

interface Check {
    id: number;
    status: "running" | "done" | "stopped";
    started_at: string;
    finished_at: string | null;
    started_by: { id: number; name: string } | null;
    total: number;
    done: number;
    current: string | null;
    findings: Finding[];
    people_linked: { id: number; name: string }[];
}

interface Summary {
    id: number;
    status: "done" | "stopped";
    started_at: string;
    finished_at: string | null;
    total: number;
    done: number;
    findings: number;
}

interface Status {
    running: boolean;
    latest: Check | null;
    last_finished: Summary | null;
    // What a check started now covers.
    to_check: { works: number; authors: number; without_author: number };
}

const STATUS_KEY = ["kirjasampo-check"];
// A running check moves one item a minute or so.
const POLL_MS = 30_000;

const when = (iso: string | null) =>
    iso ? new Date(iso).toLocaleString("fi-FI", { day: "numeric", month: "numeric", hour: "numeric", minute: "2-digit" }) : "";
const time = (iso: string | null) =>
    iso ? new Date(iso).toLocaleTimeString("fi-FI", { hour: "numeric", minute: "2-digit" }) : "";

const LastRun = ({ run }: { run: Summary | null }) => {
    if (!run) return <p>Tarkistusta ei ole vielä tehty.</p>;
    return (
        <p>
            Edellinen tarkistus: {when(run.started_at)}–{time(run.finished_at)}
            {run.status === "stopped" ? " (keskeytetty)" : ""}, {run.done} / {run.total} tarkistettu, {run.findings} löytyi.
        </p>
    );
};

const ToCheck = ({ counts }: { counts: Status["to_check"] }) => (
    <p>
        Tarkistettavana {counts.works} teosta ja {counts.authors} tekijää.
        {counts.without_author > 0 && ` Tekijättömiä teoksia ${counts.without_author}; ne haetaan nimellä.`}
    </p>
);

const Findings = ({ check, busy, onApply }: { check: Check; busy: boolean; onApply: (f: Finding) => void }) => (
    <section className="mt-4">
        <h3 className="text-lg">Löytyneet ({check.findings.length})</h3>
        {check.findings.length === 0 ? (
            <p>{check.status === "running" ? "Ei vielä löytöjä." : "Kirjasammosta ei löytynyt yhtään merkityistä teoksista."}</p>
        ) : (
            <ul className="pl-4">
                {check.findings.map(f => {
                    const work = <Link to={`/works/${f.work.id}`}>{f.work.title}</Link>;
                    const handled = f.linked && !f.tagged;
                    return (
                        <li key={f.id} className="mb-2">
                            {handled ? <del>{work}</del> : work}
                            {f.work.author_str && <span>, {f.work.author_str}</span>}
                            {": "}
                            <a href={f.url} target="_blank" rel="noopener noreferrer">
                                {f.kirjasampo_title ?? f.url}
                            </a>
                            {f.title_only && <Tag className="ml-2" severity="warning" value="vain nimi" title="Löytyi nimellä; tekijää ei tarkistettu." />}
                            {handled ? (
                                <span className="ml-2 text-sm">(käsitelty)</span>
                            ) : (
                                <Button
                                    className="ml-2"
                                    size="small"
                                    outlined
                                    label="Lisää linkki ja poista asiasana"
                                    aria-label={`Lisää linkki ja poista asiasana: ${f.work.title}`}
                                    title={f.title_only ? "Löytyi vain nimellä: tarkista ensin Kirjasammosta, että teos on sama." : undefined}
                                    disabled={busy}
                                    onClick={() => onApply(f)}
                                />
                            )}
                        </li>
                    );
                })}
            </ul>
        )}
        {check.people_linked.length > 0 && (
            <p>
                Kirjasampo-linkki tallennettiin henkilöille ({check.people_linked.length}):{" "}
                {check.people_linked.map((p, i) => (
                    <span key={p.id}>{i > 0 && ", "}<Link to={`/people/${p.id}`}>{p.name}</Link></span>
                ))}
            </p>
        )}
    </section>
);

/**
 * Checks whether Kirjasampo has added the works tagged
 * puuttuu_kirjasammosta. The check runs in the backend, one call to
 * kirjasampo.fi a minute, so it takes hours; every admin sees a running
 * check and its progress.
 */
export const KirjasampoMissingCheck = () => {
    const user = useMemo(() => getCurrenUser(), []);
    const queryClient = useQueryClient();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(false);
    const { data, isLoading, isError } = useQuery({
        queryKey: STATUS_KEY,
        queryFn: async (): Promise<Status> => getApiContent("kirjasampo/check", user).then(r => r.data),
        refetchInterval: query => (query.state.data?.running ? POLL_MS : false),
    });

    const post = async (url: string) => {
        setBusy(true);
        setError(false);
        try {
            await postApiContent(url, {}, user);
        } catch (e: unknown) {
            // 409: someone else started or stopped it; the reload shows that.
            if ((e as { status?: number })?.status !== 409) setError(true);
        } finally {
            await queryClient.invalidateQueries({ queryKey: STATUS_KEY });
            setBusy(false);
        }
    };

    if (isLoading) return <ProgressSpinner style={{ width: "2rem", height: "2rem" }} />;
    if (isError || !data) return <p>Tilan lataaminen epäonnistui.</p>;
    const latest = data.latest;

    return (
        <div>
            <p>
                Etsii Kirjasammosta teoksia, joilla on asiasana <i>puuttuu_kirjasammosta</i>: ensin tekijän
                Kirjasampo-sivulta, tekijättömät teokset nimellä. Kirjasampoon tehdään yksi haku minuutissa, joten
                tarkistus kestää useita tunteja. Tarkistus ei muuta teoksia: löydön napista teokselle lisätään
                Kirjasampo-linkki ja siltä poistetaan asiasana <i>puuttuu_kirjasammosta</i>.
            </p>
            <ToCheck counts={data.to_check} />
            {data.running && latest ? (
                <div className="mb-3">
                    <p className="font-bold mb-1">
                        Tarkistus käynnissä: {latest.done} / {latest.total}
                        {latest.current ? ` (${latest.current})` : ""}
                    </p>
                    <ProgressBar value={latest.total ? Math.round((100 * latest.done) / latest.total) : 0} style={{ height: "0.75rem" }} />
                    <p className="mt-1">
                        Aloittanut {latest.started_by?.name ?? "tuntematon"}, {when(latest.started_at)}.
                    </p>
                    <Button label="Keskeytä" icon="pi pi-stop" outlined disabled={busy} onClick={() => post("kirjasampo/check/stop")} />
                </div>
            ) : (
                <Button className="mb-3" label="Aloita tarkistus" icon="pi pi-search" disabled={busy} onClick={() => post("kirjasampo/check")} />
            )}
            {error && <p role="alert">Toiminto epäonnistui. Yritä uudelleen.</p>}
            <LastRun run={data.last_finished} />
            {latest && <Findings check={latest} busy={busy} onApply={f => post(`kirjasampo/check/findings/${f.id}/apply`)} />}
        </div>
    );
};
