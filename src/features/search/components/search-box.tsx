import "./search-box.css";

import { KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AutoComplete } from "primereact/autocomplete";
import { Checkbox } from "primereact/checkbox";

import { getApiContent } from "@services/user-service";
import { getCurrenUser } from "@services/auth-service";
import { SEARCH_MIN_LENGTH, searchItemIcon, searchItemPath, searchResultsPath } from "../utils/search-items";
import { byline, groupSuggestions, hitFacts, highlight, SearchHit, SearchHits, SUGGESTION_LIMIT } from "../utils/search-hits";

// The last row of the suggestions: it opens the results page.
const ALL = "__all";
type Option = SearchHit;
interface Group { label: string; items: Option[] }

const n = (v: number) => v.toLocaleString("fi-FI").replace(/\s/g, " ");

export const Marked = ({ text, term }: { text: string; term: string }) => (
    <>{highlight(text, term).map((s, i) => (s.match ? <mark key={i}>{s.text}</mark> : <span key={i}>{s.text}</span>))}</>
);

/**
 * The main menu's search (search.md, public to everyone, 2026-11-28): suggestions grouped by type, three each, one line per hit
 * with the match marked, and "Näytä kaikki N tulosta", which opens the results page like Enter. A hit opens inside the app.
 */
export const SearchBox = () => {
    const navigate = useNavigate();
    const user = useMemo(() => getCurrenUser(), []);
    const [value, setValue] = useState<string | Option | null>(null);
    const [groups, setGroups] = useState<Group[] | null>(null);
    // Names and titles only: a remembered preference, on by default.
    const [titlesOnly, setTitlesOnly] = useState(() => localStorage.getItem("searchTitlesOnly") !== "0");
    const [term, setTerm] = useState("");
    // Term just sent to the results page with Enter: its suggestions (debounced, maybe still pending) must not pop up over the page.
    const submitted = useRef<string | null>(null);
    // Only the newest request's answer is shown.
    const request = useRef(0);

    const load = async (query: string, titles: boolean) => {
        const mine = ++request.current;
        const res = await getApiContent(`searchhits?q=${encodeURIComponent(query)}&limit=${SUGGESTION_LIMIT}${titles ? "&titles=1" : ""}`, user);
        if (mine !== request.current) return;
        if (submitted.current === query) { setGroups([]); return; }
        const data = res.data as SearchHits;
        const found: Group[] = groupSuggestions(data.hits).map(g => ({ label: g.label, items: g.items }));
        if (data.total > 0) found.push({ label: "", items: [{ id: 0, type: ALL, header: `Näytä kaikki ${n(data.total)} tulosta` }] });
        setGroups(found);
    };

    // The same term again when "Vain nimet" changes.
    useEffect(() => {
        if (term.trim().length >= SEARCH_MIN_LENGTH) load(term, titlesOnly).catch(() => setGroups([]));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [titlesOnly]);

    const openResults = (query: string) => {
        submitted.current = query;
        request.current++;
        setValue(null);
        setGroups(null);
        navigate(searchResultsPath(query, titlesOnly));
    };

    const select = (item: Option) => {
        if (item.type === ALL) { openResults(term.trim()); return; }
        const path = searchItemPath(item);
        setValue(null);
        setGroups(null);
        if (path) navigate(path);
    };

    // Enter on typed text (not on a highlighted suggestion, which the AutoComplete selects itself and marks with preventDefault).
    const onKeyDown = (e: KeyboardEvent) => {
        if (e.key !== "Enter" || e.defaultPrevented) return;
        const typed = typeof value === "string" ? value.trim() : "";
        if (typed.length < SEARCH_MIN_LENGTH) return;
        e.preventDefault();
        openResults(typed);
    };

    const item = (h: Option) => h.type === ALL ? (
        <div className="sbx-all"><span>{h.header}</span><kbd>Enter</kbd></div>
    ) : (
        <div className="sbx-item">
            <i className={`fa ${searchItemIcon(h.type)}`} aria-hidden="true" />
            <span className="sbx-title"><Marked text={h.header} term={term} /></span>
            <span className="sbx-by">{[byline(h), hitFacts(h)].filter(Boolean).join(" · ")}</span>
        </div>
    );

    return (
        <div className="relative w-full sbx" onKeyDown={onKeyDown}>
            <AutoComplete
                className="w-full"
                inputClassName="w-full"
                panelClassName="sbx-panel"
                placeholder="Etsi"
                aria-label="Etsi"
                minLength={SEARCH_MIN_LENGTH}
                value={value}
                onChange={e => {
                    if (typeof e.value === "string") { submitted.current = null; setTerm(e.value); }
                    setValue(e.value);
                }}
                onSelect={e => select(e.value)}
                completeMethod={e => {
                    if (submitted.current === e.query) { setGroups([]); return; }
                    setTerm(e.query);
                    load(e.query, titlesOnly).catch(() => setGroups([]));
                }}
                suggestions={groups ?? []}
                optionGroupLabel="label"
                optionGroupChildren="items"
                optionGroupTemplate={(g: Group) => (g.label ? <span>{g.label}</span> : null)}
                field="header"
                itemTemplate={item}
                delay={500}
                scrollHeight="460px"
                inputStyle={{ paddingRight: "5rem" }}
            />
            <span className="absolute flex align-items-center gap-1 white-space-nowrap text-600"
                style={{ right: "0.5rem", top: "50%", transform: "translateY(-50%)" }}>
                <Checkbox inputId="searchTitlesOnly" checked={titlesOnly} className="search-titles-checkbox"
                    onChange={e => {
                        const on = !!e.checked;
                        setTitlesOnly(on);
                        localStorage.setItem("searchTitlesOnly", on ? "1" : "0");
                    }} />
                <label htmlFor="searchTitlesOnly" className="text-xs cursor-pointer">Vain nimet</label>
            </span>
        </div>
    );
};
