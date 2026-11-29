import "./suggestion-new.css";

import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import axios from "axios";

import { getCurrenUser } from "@services/auth-service";
import { getApiContent } from "@services/user-service";
import { thumbUrl } from "@utils/cover-url";
import { HoverCard } from "@components/work-card/hover-card";
import type { Genre } from "@features/genre";
import type { Country } from "../../../types/country";
import type { Work } from "@features/work/types";
import {
    Choices, choiceCount, choicesToParams, decadeOptions, LENGTHS, ListKey, NO_CHOICES, Option, parseChoices, pickerOptions, searchBody,
    SUGGESTIONS, TAG_TYPE, toggle,
} from "./suggestion-state";

interface TagOption { id: number; name: string; type: { id: number }; workcount: number }
interface Facets { tags: Record<string, number>; genres: number[]; nationalities: number[]; decades: number[]; lengths: string[]; total: number }

const n = (v: number) => v.toLocaleString("fi-FI").replace(/\s/g, " ");
const api = (path: string) => import.meta.env.VITE_API_URL + path;
const get = async <T,>(path: string): Promise<T> => (await getApiContent(path, getCurrenUser())).data;
const post = async <T,>(body: Record<string, unknown>): Promise<T> => (await axios.post(api("searchworks"), body)).data;

/** One group of chips: the chosen first, the most common next, a name search when there are more. */
const Picker = ({ legend, options, chosen, onChange, limit = 12, available, help }: {
    legend: string; options: Option[]; chosen: number[]; onChange: (v: number[]) => void; limit?: number;
    available?: (v: number) => boolean; help?: string;
}) => {
    const [query, setQuery] = useState("");
    const [all, setAll] = useState(false);
    const { picked, shown, more } = pickerOptions(options, chosen, query, all ? 500 : limit, available);
    // a name search only when there are more choosable options than chips
    const searchable = query !== "" || options.filter(o => !available || available(o.value)).length > limit;
    const chip = (o: Option, on: boolean) => (
        <button key={o.value} type="button" className="sg-chip" aria-pressed={on} onClick={() => onChange(toggle(chosen, o.value))}>
            {o.label}{o.count !== undefined && <span> {n(o.count)}</span>}
        </button>
    );
    return (
        <fieldset className="sg-group">
            <legend>{legend}</legend>
            {help && <p className="sg-help">{help}</p>}
            {searchable && (
                <input type="search" className="sg-find" value={query} onChange={e => setQuery(e.target.value)}
                    placeholder="Hae nimellä" aria-label={`Hae: ${legend}`} />
            )}
            <div className="sg-chips">
                {picked.map(o => chip(o, true))}
                {shown.map(o => chip(o, false))}
                {shown.length === 0 && picked.length === 0 && <span className="sg-none">Ei vaihtoehtoja näillä valinnoilla.</span>}
            </div>
            {(more > 0 || all) && !query && (
                <button type="button" className="sg-more" onClick={() => setAll(a => !a)}>{all ? "Näytä vähemmän" : `Näytä kaikki (${n(more + shown.length)})`}</button>
            )}
        </fieldset>
    );
};

/** Kirjaehdotukset in the identity style, under trial for admins (suggestions.md): every choice in view, suggestions beside them. */
/** One suggestion; hovering the cover (or focusing the title) opens the work card (work-popup.md). */
const SuggestionCard = ({ w }: { w: Work }) => {
    const title = useRef<HTMLAnchorElement>(null);
    const img = w.editions?.[0]?.images?.[0];
    return (
        <li>
            <HoverCard workId={w.id} fallback={{ title: w.title, author: w.author_str }} titleRef={title}>
                {/* the cover repeats the title link: one stop for the keyboard and screen readers */}
                <Link to={`/works/${w.id}`} className="sg-cover" tabIndex={-1} aria-hidden="true">
                    {img?.image_src ? <img src={thumbUrl(img)} alt="" loading="lazy" /> : <span aria-hidden="true">{w.title}</span>}
                </Link>
            </HoverCard>
            <Link to={`/works/${w.id}`} className="sg-t" ref={title}>{w.title}</Link>
            <span className="sg-by">{w.author_str}</span>
            <span className="sg-meta">
                {[w.pubyear, ...((w.genres ?? []) as Genre[]).map(g => g.abbr)].filter(Boolean).join(" · ")}
                {w.has_awards && <span className="sg-award"> · Palkittu</span>}
            </span>
        </li>
    );
};

export const SuggestionPageNew = () => {
    const user = useMemo(() => getCurrenUser(), []);
    const userId = user?.id ?? null;
    const [params, setParams] = useSearchParams();
    const choices = parseChoices(params);
    const key = choicesToParams(choices).toString();
    // Sekoita: the shown ones are left out of the next ten (not in the URL: a reload simply draws again)
    const [round, setRound] = useState(0);
    const [seen, setSeen] = useState<number[]>([]);
    const [year] = useState(() => new Date().getFullYear());
    // on a phone the choices fold behind a button above the suggestions (closed at first); a wide screen always shows them
    const [open, setOpen] = useState(false);
    useEffect(() => { document.title = "Kirjaehdotukset"; }, []);

    const set = (c: Partial<Choices>) => {
        setSeen([]);
        setParams(choicesToParams({ ...choices, ...c }), { replace: true });
    };

    const genres = useQuery({ queryKey: ["genres"], queryFn: () => get<Genre[]>("genres"), staleTime: Infinity });
    const countries = useQuery({ queryKey: ["countries"], queryFn: () => get<Country[]>("countries"), staleTime: Infinity });
    const tags = useQuery({ queryKey: ["tagsquick"], queryFn: () => get<TagOption[]>("tagsquick"), staleTime: Infinity });

    const facets = useQuery({
        queryKey: ["suggestion-facets", key, userId],
        queryFn: () => post<Facets>(searchBody(choices, userId, { facets: true })), placeholderData: keepPreviousData, staleTime: Infinity,
    });
    // decades counted without the decade choice, so several decades stay choosable (a work has one)
    const decadeFacets = useQuery({
        queryKey: ["suggestion-facets", choicesToParams({ ...choices, decades: [] }).toString(), userId],
        queryFn: () => post<Facets>(searchBody({ ...choices, decades: [] }, userId, { facets: true })), placeholderData: keepPreviousData, staleTime: Infinity,
    });
    const works = useQuery({
        queryKey: ["suggestions", key, userId, round],
        queryFn: () => post<Work[]>(searchBody(choices, userId, { random: true, count: SUGGESTIONS, ...(seen.length ? { exclude: seen } : {}) })),
        placeholderData: keepPreviousData, staleTime: Infinity,
    });
    const shuffle = () => { setSeen((works.data ?? []).map(w => w.id)); setRound(r => r + 1); };

    const f = facets.data;
    const tagCount = (id: number) => f?.tags[String(id)] ?? 0;
    const tagOptions = (type: number): Option[] => (tags.data ?? []).filter(t => t.type?.id === type && t.workcount > 0)
        .map(t => ({ value: t.id, label: t.name, count: f ? tagCount(t.id) : t.workcount }));
    const tagAvailable = (id: number) => !f || tagCount(id) > 0;
    const countryOptions: Option[] = (countries.data ?? []).slice()
        .sort((a, b) => (a.name === "Suomi" ? -1 : b.name === "Suomi" ? 1 : a.name.localeCompare(b.name, "fi")))
        .map(c => ({ value: c.id, label: c.name }));
    const tagName = (id: number) => tags.data?.find(t => t.id === id)?.name ?? String(id);
    const decades = decadeOptions(year);

    // the chosen values as removable chips, in the order of the choices
    const chosen: { label: string; remove: () => void }[] = [
        ...choices.genres.map(id => ({ label: genres.data?.find(g => g.id === id)?.name ?? String(id), remove: () => set({ genres: toggle(choices.genres, id) }) })),
        ...(["subgenres", "styles", "subjects", "locations", "eras", "actors", "lists"] as ListKey[]).flatMap(k =>
            choices[k].map(id => ({ label: tagName(id), remove: () => set({ [k]: toggle(choices[k], id) }) }))),
        ...choices.nationalities.map(id => ({ label: countries.data?.find(c => c.id === id)?.name ?? String(id), remove: () => set({ nationalities: toggle(choices.nationalities, id) }) })),
        ...choices.decades.map(d => ({ label: decades.find(o => o.value === d)?.label ?? String(d), remove: () => set({ decades: toggle(choices.decades, d) }) })),
        ...(choices.length ? [{ label: LENGTHS.find(l => l.value === choices.length)!.label, remove: () => set({ length: null }) }] : []),
        ...(choices.awardOnly ? [{ label: "Palkitut", remove: () => set({ awardOnly: false }) }] : []),
        ...(userId && choices.ownedOnly ? [{ label: "Vain omistamani", remove: () => set({ ownedOnly: false }) }] : []),
        ...(userId && choices.hideRead ? [{ label: "Ei lukemiani", remove: () => set({ hideRead: false }) }] : []),
    ];
    const count = choiceCount(choices);
    const total = f?.total;
    const list = works.data ?? [];
    const extraCount = choices.subjects.length + choices.locations.length + choices.eras.length + choices.actors.length + choices.lists.length;

    const filters = (
        <>
            <fieldset className="sg-group">
                <legend>Genre</legend>
                <div className="sg-chips">
                    {(genres.data ?? []).filter(g => !f || f.genres.includes(g.id) || choices.genres.includes(g.id)).map(g => (
                        <button key={g.id} type="button" className="sg-chip" aria-pressed={choices.genres.includes(g.id)}
                            onClick={() => set({ genres: toggle(choices.genres, g.id) })}>{g.name}</button>
                    ))}
                </div>
            </fieldset>
            <Picker legend="Alagenre" options={tagOptions(TAG_TYPE.ALAGENRE)} chosen={choices.subgenres} available={tagAvailable} onChange={v => set({ subgenres: v })} />
            <Picker legend="Tyyli" options={tagOptions(TAG_TYPE.TYYLI)} chosen={choices.styles} available={tagAvailable} onChange={v => set({ styles: v })} />
            <Picker legend="Kirjailijan kotimaa" options={countryOptions} chosen={choices.nationalities} limit={10}
                available={id => !f || f.nationalities.includes(id)} onChange={v => set({ nationalities: v })} />
            <fieldset className="sg-group">
                <legend>Alkuperäinen julkaisuaika</legend>
                <p className="sg-help">Teoksen ilmestymisvuosi, ei suomennoksen.</p>
                <div className="sg-chips">
                    {decades.filter(d => !decadeFacets.data || decadeFacets.data.decades.includes(d.value) || choices.decades.includes(d.value)).map(d => (
                        <button key={d.value} type="button" className="sg-chip" aria-pressed={choices.decades.includes(d.value)}
                            onClick={() => set({ decades: toggle(choices.decades, d.value) })}>{d.label}</button>
                    ))}
                </div>
            </fieldset>
            <fieldset className="sg-group">
                <legend>Pituus</legend>
                <div className="sg-chips">
                    {LENGTHS.filter(l => !f || f.lengths.includes(l.value) || choices.length === l.value).map(l => (
                        <button key={l.value} type="button" className="sg-chip" aria-pressed={choices.length === l.value}
                            onClick={() => set({ length: choices.length === l.value ? null : l.value })}>{l.label}</button>
                    ))}
                </div>
            </fieldset>
            <fieldset className="sg-group sg-checks">
                <legend>Muut</legend>
                <label><input type="checkbox" checked={choices.awardOnly} onChange={e => set({ awardOnly: e.target.checked })} /> Vain palkitut teokset</label>
                {userId && <label><input type="checkbox" checked={choices.ownedOnly} onChange={e => set({ ownedOnly: e.target.checked })} /> Vain omistamani teokset</label>}
                {userId && <label><input type="checkbox" checked={choices.hideRead} onChange={e => set({ hideRead: e.target.checked })} /> Piilota jo lukemani</label>}
            </fieldset>
            <details className="sg-extra" open={extraCount > 0 || undefined}>
                <summary>Lisää rajauksia{extraCount > 0 && ` (${extraCount})`}: aihe, tapahtumapaikka ja -aika, toimija, lista</summary>
                <Picker legend="Aihe" options={tagOptions(TAG_TYPE.AIHE)} chosen={choices.subjects} available={tagAvailable} onChange={v => set({ subjects: v })} />
                <Picker legend="Tapahtumapaikka" options={tagOptions(TAG_TYPE.PAIKKA)} chosen={choices.locations} available={tagAvailable} onChange={v => set({ locations: v })} />
                <Picker legend="Tapahtuma-aika" options={tagOptions(TAG_TYPE.AIKA)} chosen={choices.eras} available={tagAvailable} onChange={v => set({ eras: v })} />
                <Picker legend="Toimija" options={tagOptions(TAG_TYPE.TOIMIJA)} chosen={choices.actors} available={tagAvailable} onChange={v => set({ actors: v })} />
                <Picker legend="Lista" options={tagOptions(TAG_TYPE.LISTA)} chosen={choices.lists} available={tagAvailable} onChange={v => set({ lists: v })} />
            </details>
        </>
    );

    return (
        <main className="sg" data-suggestion-page="uusi">
            <header className="sg-head">
                <h1>Kirjaehdotukset</h1>
                <p>Rajaa mieltymystesi mukaan: ehdotukset ja jäljellä olevat vaihtoehdot päivittyvät heti. Saman ryhmän valinnoista riittää yksi, eri ryhmien valintojen pitää täyttyä kaikkien.</p>
            </header>
            <div className="sg-layout">
                <aside className="sg-filters" aria-label="Rajaukset">
                    <button type="button" className="sg-fold" aria-expanded={open} aria-controls="sg-choices" onClick={() => setOpen(o => !o)}>
                        Rajaukset{count > 0 && ` (${count})`}
                    </button>
                    <div id="sg-choices" className="sg-choices" data-open={open}>
                        {genres.data && countries.data && tags.data ? filters : <p className="sg-empty" role="status">Haetaan vaihtoehtoja…</p>}
                    </div>
                </aside>
                <section className="sg-results" aria-labelledby="sg-title" aria-busy={works.isFetching}>
                    <div className="sg-bar">
                        <div>
                            <h2 id="sg-title">Ehdotukset</h2>
                            <p role="status">{total === undefined ? "Haetaan…" : total === 0 ? "Yksikään teos ei sovi valintoihin." : `${n(total)} teosta sopii valintoihin; tässä ${Math.min(SUGGESTIONS, total)} niistä satunnaisesti.`}</p>
                        </div>
                        {list.length > 0 && total !== undefined && total > SUGGESTIONS && <button type="button" className="sg-shuffle" onClick={shuffle}>Sekoita</button>}
                    </div>
                    <div className="sg-chosen" role="group" aria-label="Valinnat">
                        {chosen.map((c, i) => (
                            <button key={`${i}-${c.label}`} type="button" className="sg-chip sg-x" onClick={c.remove} aria-label={`Poista valinta ${c.label}`}>{c.label} ×</button>
                        ))}
                        {/* always in view, so it is clear where to start over (#101) */}
                        <button type="button" className="sg-clear" onClick={() => set(NO_CHOICES)} disabled={chosen.length === 0}>Aloita alusta</button>
                    </div>
                    {works.isError || facets.isError ? (
                        <div className="sg-err" role="alert">Ehdotuksia ei saatu haettua.<button type="button" onClick={() => { works.refetch(); facets.refetch(); }}>Yritä uudelleen</button></div>
                    ) : total === 0 ? (
                        <p className="sg-empty">Poista jokin valinta yltä, niin ehdotuksia löytyy taas.</p>
                    ) : (
                        <ul className="sg-cards">
                            {list.map(w => <SuggestionCard key={w.id} w={w} />)}
                        </ul>
                    )}
                </section>
            </div>
        </main>
    );
};
