import "../../work/bookindex/book-index-new.css";
import "./latest-new.css";

import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useInfiniteQuery } from "@tanstack/react-query";

import { getApiContent } from "@services/user-service";
import { getCurrenUser } from "@services/auth-service";
import { thumbUrl } from "@utils/cover-url";
import { EditionRows } from "@features/edition/rows/edition-rows";
import type { EditionRow } from "@features/edition/rows/edition-rows-utils";
import { StoryRows } from "@features/short/rows/story-rows";
import type { StoryRowData } from "@features/short/rows/story-rows-utils";
import { IndexRow, WorkRow } from "../../work/bookindex/work-row";
import { lifeYears, roleNames } from "../../person/list/people-list-state";
import { LATEST_TABS, LatestTab, PAGE, parseLatestTab } from "./latest-state";

type Person = { id: number; name: string; alt_name: string | null; dob: number | null; dod: number | null; nationality: { name: string } | null; roles: number[] };
type Cover = { id: number; image_src: string; thumb_src?: string };
type CoverRow = { edition: { id: number; title: string; pubyear: number | null; images: Cover[]; work?: { author_str?: string | null } | null } };

const fetchJson = async <T,>(url: string): Promise<T> => (await getApiContent(url, getCurrenUser())).data;

/** Each tab's endpoint, in order of addition (newest first), 20 at a time. */
const fetchPage = async (tab: LatestTab, page: number): Promise<unknown[]> => {
    switch (tab) {
        case "teokset": return (await fetchJson<{ works: IndexRow[] }>(`bookindex?sort=added&rows=${PAGE}&page=${page}`)).works;
        case "painokset": return (await fetchJson<{ editions: EditionRow[] }>(`latesteditions?rows=${PAGE}&page=${page}`)).editions;
        case "novellit": return (await fetchJson<{ shorts: StoryRowData[] }>(`shortindex?sort=added&rows=${PAGE}&page=${page}`)).shorts;
        case "henkilot": return (await fetchJson<{ people: Person[] }>(`peopleindex?sort=added&rows=${PAGE}&page=${page}`)).people;
        // the covers' current endpoint has no offset: the next 20 are the newest 20 × pages, minus what is shown
        case "kannet": return (await fetchJson<CoverRow[]>(`latest/covers/${PAGE * page}`)).slice(PAGE * (page - 1));
    }
};

const natural = (s: string | null | undefined) => (s ?? "").split(" & ").map(p => (p.includes(", ") ? p.split(", ").reverse().join(" ") : p)).join(" & ");

export const LatestSwitch = ({ current }: { current: "latest" | "changes" }) => (
    <nav className="lt-switch" aria-label="Uusimmat ja muutokset">
        <Link to="/latest" aria-current={current === "latest" ? "page" : undefined}>Uusimmat lisäykset</Link>
        <Link to="/changes" aria-current={current === "changes" ? "page" : undefined}>Muutokset</Link>
    </nav>
);

/** The latest additions in the identity style, under trial for admins (latest-changes.md). */
export const LatestPageNew = () => {
    const [params, setParams] = useSearchParams();
    const tab = parseLatestTab(params);
    const { data, isError, isFetching, fetchNextPage, refetch } = useInfiniteQuery({
        queryKey: ["latest", tab],
        queryFn: ({ pageParam }) => fetchPage(tab, pageParam),
        initialPageParam: 1,
        getNextPageParam: (last, pages) => (last.length === PAGE ? pages.length + 1 : undefined),
    });
    useEffect(() => { document.title = "Uusimmat lisäykset"; }, []);
    const rows = data?.pages.flat() ?? [];
    const hasMore = (data?.pages.at(-1)?.length ?? 0) === PAGE;

    return (
        <main className="lt bn" data-latest-page="uusi">
            <header className="lt-head">
                <LatestSwitch current="latest" />
                <h1>Uusimmat lisäykset</h1>
                <p>Tietokantaan viimeksi lisätyt, uusin ensin.</p>
            </header>
            <div className="lt-tabs" role="tablist" aria-label="Mitä on lisätty">
                {LATEST_TABS.map(t => (
                    <button key={t.tab} type="button" role="tab" aria-selected={tab === t.tab} aria-controls="lt-panel" id={`lt-tab-${t.tab}`}
                        onClick={() => setParams(t.tab === "teokset" ? {} : { tyyppi: t.tab })}>{t.label}</button>
                ))}
            </div>
            <section id="lt-panel" role="tabpanel" aria-labelledby={`lt-tab-${tab}`} aria-busy={isFetching}>
                {isError ? (
                    <div className="lt-err" role="alert">Lisäyksiä ei saatu haettua.<button type="button" onClick={() => refetch()}>Yritä uudelleen</button></div>
                ) : !data ? <p className="lt-empty" role="status">Haetaan…</p> : tab === "teokset" ? (
                    <ul className="bn-rows">{(rows as IndexRow[]).map(w => <WorkRow key={w.id} w={w} showAuthor />)}</ul>
                ) : tab === "painokset" ? (
                    <EditionRows editions={rows as EditionRow[]} byYear={false} showPublisher />
                ) : tab === "novellit" ? (
                    <StoryRows shorts={rows as StoryRowData[]} maxPlaces={3} showType={s => s.type?.id !== 1} />
                ) : tab === "henkilot" ? (
                    <ul className="lt-people">{(rows as Person[]).map(p => (
                        <li key={p.id}>
                            <div>
                                <Link to={`/people/${p.id}`}>{p.alt_name || natural(p.name) || `nimetön henkilö (id ${p.id})`}</Link>
                                <small>{[lifeYears(p.dob, p.dod), p.nationality?.name].filter(Boolean).join(" · ")}</small>
                            </div>
                            <span className="lt-roles">{roleNames(p.roles)}</span>
                        </li>
                    ))}</ul>
                ) : (
                    <ul className="lt-covers">{(rows as CoverRow[]).map(c => {
                        const img = c.edition.images?.[0];
                        return (
                            <li key={`${c.edition.id}-${img?.id}`}>
                                <Link to={`/editions/${c.edition.id}`}>
                                    {img && <img src={thumbUrl(img)} alt="" loading="lazy" />}
                                    {c.edition.title}
                                </Link>
                                <small>{[natural(c.edition.work?.author_str), c.edition.pubyear].filter(Boolean).join(", ")}</small>
                            </li>
                        );
                    })}</ul>
                )}
                {data && hasMore && (
                    <button type="button" className="lt-more" disabled={isFetching} onClick={() => fetchNextPage()}>Näytä seuraavat {PAGE}</button>
                )}
            </section>
        </main>
    );
};
