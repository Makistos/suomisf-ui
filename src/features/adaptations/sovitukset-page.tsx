import "./sovitukset.css";

import { useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { Sidebar } from "primereact/sidebar";
import { Button } from "primereact/button";

import { getApiContent } from "@services/user-service";
import { getCurrenUser } from "@services/auth-service";
import { thumbUrl } from "@utils/cover-url";
import { useDocumentTitle } from "../../components/document-title";
import { CoverGallery, type CoverGalleryHandle, type GalleryItem } from "../work/new/cover-gallery";
import type { AdaptationItem, AdaptationWork } from "./types";
import { AdaptationLineView } from "./adaptation-line";
import { TmdbCredit } from "./tmdb-credit";
import {
    countLines, filterItems, groupByAuthor, readFilters, writeFilters,
    type AdaptationFilters, type AuthorGroup, type StoryBlock,
} from "./utils/adaptation-rows";
import type { YearRange } from "@features/person/utils/list-state";

const fetchAdaptations = async (): Promise<AdaptationItem[]> =>
    (await getApiContent("adaptations", getCurrenUser())).data;

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * A year range as two number fields, applied when focus leaves both (or on Enter): moving from "alkaen" to "asti" is
 * not yet a change, so a typed range is one step in the history. Keyed by the URL's range (see Filters), so Back and
 * Forward show the range of that step.
 */
const YearRangeField = ({ label, value, onChange }: { label: string; value: YearRange | null; onChange: (r: YearRange | null) => void }) => {
    const [from, setFrom] = useState(value ? String(value.from) : "");
    const [to, setTo] = useState(value ? String(value.to) : "");
    const apply = () => {
        const f = Number(from), t = Number(to);
        const next = from || to ? { from: from ? f : 0, to: to ? t : 9999 } : null;
        if (JSON.stringify(next) !== JSON.stringify(value)) onChange(next);
    };
    const key = (e: React.KeyboardEvent) => { if (e.key === "Enter") apply(); };
    return (
        <fieldset className="sv-years" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) apply(); }}>
            <legend>{label}</legend>
            <input type="number" inputMode="numeric" aria-label={`${label} alkaen`} placeholder="alkaen" value={from}
                onChange={e => setFrom(e.target.value)} onKeyDown={key} />
            <span aria-hidden="true">–</span>
            <input type="number" inputMode="numeric" aria-label={`${label} asti`} placeholder="asti" value={to}
                onChange={e => setTo(e.target.value)} onKeyDown={key} />
        </fieldset>
    );
};

type Update = (changes: Partial<AdaptationFilters>, opts?: { replace?: boolean }) => void;

const Filters = ({ f, update, genres }: { f: AdaptationFilters; update: Update; genres: { label: string; value: string }[] }) => (
    <>
        <InputText value={f.kirjailija} placeholder="Kirjailija…" aria-label="Kirjailija"
            onChange={e => update({ kirjailija: e.target.value }, { replace: true })} />
        <InputText value={f.ohjaaja} placeholder="Ohjaaja…" aria-label="Ohjaaja"
            onChange={e => update({ ohjaaja: e.target.value }, { replace: true })} />
        <Dropdown className="sv-genre" value={f.genre} options={genres} optionLabel="label" optionValue="value" showClear
            placeholder="Genre" aria-label="Genre" ariaLabel="Genre" onChange={e => update({ genre: e.value ?? null })} />
        <YearRangeField key={`t${JSON.stringify(f.teosvuosi)}`} label="Teoksen vuosi" value={f.teosvuosi}
            onChange={r => update({ teosvuosi: r })} />
        <YearRangeField key={`s${JSON.stringify(f.sovitusvuosi)}`} label="Sovituksen vuosi" value={f.sovitusvuosi}
            onChange={r => update({ sovitusvuosi: r })} />
    </>
);

type Covered = Pick<AdaptationWork, "id" | "title"> & { cover?: AdaptationWork["cover"] };

const CoverOrPlaceholder = ({ work, onCover }: { work: Covered | undefined; onCover: (id: number) => void }) =>
    work?.cover ? (
        <button type="button" className="sv-cover-btn" aria-label={`Suurenna kansikuva: ${work.title}`} onClick={() => onCover(work.id)}>
            <img className="sv-thumb" src={thumbUrl(work.cover)} alt="" loading="lazy" />
        </button>
    ) : <span className="sv-thumb sv-none" />;

const genreAbbrs = (w: Pick<AdaptationWork, "genres">) => [...new Set(w.genres.map(g => g.abbr))].join(", ");

/** "Kokoelmissa: Kauhun vuodenajat 1982, …": a story row's collections, each linked, with its year. */
const Collections = ({ story }: { story: StoryBlock["story"] }) => story.collections.length === 0 ? null : (
    <p className="sv-based sv-coll">Kokoelmissa:{" "}
        {story.collections.map((w, i) => (
            <span key={w.id}>{i > 0 && ", "}<Link to={`/works/${w.id}`}>{w.title}</Link>{w.pubyear ? ` ${w.pubyear}` : ""}</span>
        ))}
    </p>
);

const Group = ({ group, onCover }: { group: AuthorGroup; onCover: (id: number) => void }) => (
    <section className="sv-group" aria-label={group.label}>
        <h2 className="sv-author">{group.label}</h2>
        {group.blocks.map(b => b.kind === "story" ? (
            <div className="sv-work sv-story" key={`n${b.story.id}`}>
                <span className="sv-thumb sv-none" />
                <div>
                    <div className="sv-wt"><Link to={`/shorts/${b.story.id}`}>{b.story.title}</Link>{" "}
                        <span className="sv-meta">{[b.story.pubyear, "novelli", genreAbbrs(b.story)].filter(Boolean).join(" · ")}</span></div>
                    <Collections story={b.story} />
                    {b.lines.map(l => <AdaptationLineView key={l.key} line={l} />)}
                </div>
            </div>
        ) : b.kind === "work" ? (
            <div className="sv-work" key={`w${b.work.id}`}>
                <CoverOrPlaceholder work={b.work} onCover={onCover} />
                <div>
                    <div className="sv-wt"><Link to={`/works/${b.work.id}`}>{b.work.title}</Link>{" "}
                        <span className="sv-meta">{[b.work.pubyear, genreAbbrs(b.work)].filter(Boolean).join(" · ")}</span></div>
                    {b.lines.map(l => <AdaptationLineView key={l.key} line={l} />)}
                </div>
            </div>
        ) : (
            <div className="sv-series" key={`s${b.series.id}-${b.lines[0].key}`}>
                <CoverOrPlaceholder work={b.works.find(w => w.cover)} onCover={onCover} />
                <div>
                    <div className="sv-wt"><Link to={`/bookseries/${b.series.id}`}>{b.series.name}</Link>{" "}
                        <span className="sv-meta">{["kirjasarja", b.genres.join(", ")].filter(Boolean).join(" · ")}</span></div>
                    {b.lines.map(l => <AdaptationLineView key={l.key} line={l} />)}
                    <p className="sv-based">Perustuu teoksiin:{" "}
                        {b.works.map((w, i) => (
                            <span key={w.id}>{i > 0 && ", "}<Link to={`/works/${w.id}`}>{w.title}</Link>{w.pubyear ? ` ${w.pubyear}` : ""}</span>
                        ))}
                    </p>
                </div>
            </div>
        ))}
    </section>
);

/**
 * Sovitukset (docs/ui-redesign/pages/sovitukset.md): films and TV series connected to the bibliography's books, grouped by
 * author, then work or book series; filters in the URL.
 */
export const SovituksetPage = () => {
    useDocumentTitle("Sovitukset");
    const [params, setParams] = useSearchParams();
    const f = useMemo(() => readFilters(params), [params]);
    // Built from the address bar, not from the last render: a change right after another (typing just after a chip
    // click) would otherwise bring back the earlier filters; React Router's own updater has the same stale search.
    const update: Update = (changes, opts) =>
        setParams(writeFilters({ ...readFilters(new URLSearchParams(window.location.search)), ...changes }), { replace: opts?.replace });
    const [sheet, setSheet] = useState(false);
    const { data: works = [], isLoading, error } = useQuery({ queryKey: ["adaptations"], queryFn: fetchAdaptations });

    const shown = useMemo(() => filterItems(works, f), [works, f]);
    const groups = useMemo(() => groupByAuthor(shown), [shown]);
    const counts = countLines(groups);
    // chip counts: the other filters on, this kind's adaptations
    const chipCount = (changes: Partial<AdaptationFilters>) => countLines(groupByAuthor(filterItems(works, { ...f, ...changes }))).adaptations;
    const genres = useMemo(() => [...new Map(works.flatMap(w => w.genres).map(g => [g.abbr, g])).values()]
        .sort((a, b) => a.name.localeCompare(b.name, "fi")).map(g => ({ label: g.name, value: g.abbr })), [works]);

    const covers: GalleryItem[] = useMemo(() => shown.flatMap(w => (w.owner_kind === "work" && w.cover
        ? [{ image: { id: w.id, image_src: w.cover.image_src, thumb_src: w.cover.thumb_src }, caption: w.title }] : [])), [shown]);
    const gallery = useRef<CoverGalleryHandle>(null);
    const onCover = (workId: number) => gallery.current?.open(covers, Math.max(0, covers.findIndex(c => c.image.id === workId)));

    const chips: [AdaptationFilters["tyyppi"], string][] = [[null, "Kaikki"], ["elokuvat", "Elokuvat"], ["tv", "Tv-sarjat"]];
    // what the adaptation is based on: works and book series are books
    const baseChips: [AdaptationFilters["pohja"], string][] = [[null, "Kaikki"], ["kirjat", "Kirjat"], ["novellit", "Novellit"]];
    // "1 novelli" only when stories are shown, "teosta" unless only stories are
    const shownCounts = [
        ...(counts.works > 0 || counts.stories === 0 ? [plural(counts.works, "teos", "teosta")] : []),
        ...(counts.stories > 0 ? [plural(counts.stories, "novelli", "novellia")] : []),
        plural(counts.adaptations, "sovitus", "sovitusta"),
    ];
    let body: ReactNode;
    if (isLoading) body = <p className="sv-loading" aria-busy="true">Ladataan…</p>;
    else if (error) body = <p role="alert">Sovituksia ei saatu haettua.</p>;
    else body = (
        <>
            <p className="sv-count">{shownCounts.join(", ")}</p>
            {groups.map(g => <Group key={g.sortKey} group={g} onCover={onCover} />)}
            {groups.length === 0 && <p className="sv-empty">Ei sovituksia näillä rajauksilla.</p>}
            {works.some(w => w.lines.some(l => l.tmdb_data)) && <TmdbCredit />}
        </>
    );
    return (
        <main className="sv">
            <nav className="sv-crumbs" aria-label="Murupolku"><Link to="/">Etusivu</Link> / Sovitukset</nav>
            <h1>Sovitukset</h1>
            <p className="sv-lede">Elokuvat ja tv-sarjat, jotka liittyvät bibliografian kirjoihin.</p>
            <div className="sv-chips" role="group" aria-label="Tyyppi">
                {chips.map(([value, label]) => (
                    <button key={label} type="button" aria-pressed={f.tyyppi === value} onClick={() => update({ tyyppi: value })}>
                        {label}<small>{chipCount({ tyyppi: value })}</small>
                    </button>
                ))}
            </div>
            <div className="sv-chips" role="group" aria-label="Pohja">
                {baseChips.map(([value, label]) => (
                    <button key={label} type="button" aria-pressed={f.pohja === value} onClick={() => update({ pohja: value })}>
                        {label}<small>{chipCount({ pohja: value })}</small>
                    </button>
                ))}
            </div>
            <div className="sv-filters"><Filters f={f} update={update} genres={genres} /></div>
            <Button type="button" className="sv-filter-btn" outlined size="small" icon="pi pi-sliders-h" label="Suodata" onClick={() => setSheet(true)} />
            <Sidebar visible={sheet} position="bottom" onHide={() => setSheet(false)} header="Suodata" className="h-auto">
                <div className="sv sv-sheet"><Filters f={f} update={update} genres={genres} /></div>
            </Sidebar>
            {body}
            {covers.length > 0 && <CoverGallery ref={gallery} initial={covers} />}
        </main>
    );
};
