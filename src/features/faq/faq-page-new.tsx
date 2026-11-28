import "./faq-new.css";

import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import { FAQ_ENTRIES } from "./faq-data";

/** Tietoja sivustosta in the identity style, under trial for admins (misc.md 5–6): the questions beside the answers, an anchor each. */
export const FaqPageNew = () => {
    const { hash } = useLocation();
    const [current, setCurrent] = useState(FAQ_ENTRIES[0].id);
    useEffect(() => { document.title = "Tietoja sivustosta"; }, []);

    // /faq#laitos opens at that answer once the page has rendered
    useEffect(() => {
        if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start" });
    }, [hash]);

    // The question list marks the answer being read: the last one whose heading has passed the top third of the screen. At the
    // bottom of the page the last answers can't reach that line, so the one asked for (#…) or the last one is marked there.
    useEffect(() => {
        let frame = 0;
        const update = () => {
            frame = 0;
            const line = window.innerHeight * 0.3;
            let id = FAQ_ENTRIES[0].id;
            for (const e of FAQ_ENTRIES) {
                const el = document.getElementById(e.id);
                if (el && el.getBoundingClientRect().top <= line) id = e.id;
            }
            const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2 && window.scrollY > 0;
            if (atEnd) {
                const asked = window.location.hash.slice(1);
                const below = FAQ_ENTRIES.findIndex(e => e.id === asked) >= FAQ_ENTRIES.findIndex(e => e.id === id);
                id = asked && below ? asked : FAQ_ENTRIES[FAQ_ENTRIES.length - 1].id;
            }
            setCurrent(id);
        };
        const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("hashchange", onScroll);
        return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("hashchange", onScroll); cancelAnimationFrame(frame); };
    }, []);

    return (
        <main className="faq" data-faq-page="uusi">
            <nav className="faq-crumbs" aria-label="Murupolku"><Link to="/">Etusivu</Link> / Tietoja sivustosta</nav>
            <header className="faq-head">
                <h1>Tietoja sivustosta</h1>
                <p>Usein kysyttyä: mistä tiedot tulevat, mitä termit tarkoittavat ja miten virheistä ilmoitetaan.</p>
            </header>
            <div className="faq-body">
                <nav className="faq-toc" aria-labelledby="faq-toc">
                    <h2 id="faq-toc">Kysymykset</h2>
                    <ol>
                        {FAQ_ENTRIES.map(e => (
                            <li key={e.id}><a href={`#${e.id}`} aria-current={current === e.id ? "location" : undefined}>{e.question}</a></li>
                        ))}
                    </ol>
                </nav>
                <div className="faq-answers">
                    {FAQ_ENTRIES.map(e => (
                        <section key={e.id} id={e.id} aria-labelledby={`${e.id}-q`}>
                            <h2 id={`${e.id}-q`}>{e.question} <a className="faq-anchor" href={`#${e.id}`} aria-label={`Linkki vastaukseen: ${e.question}`}>#</a></h2>
                            {e.answer}
                            {e.terms && <dl>{e.terms.map(([term, def]) => <div key={term}><dt>{term}</dt><dd>{def}</dd></div>)}</dl>}
                            {e.after}
                        </section>
                    ))}
                </div>
            </div>
        </main>
    );
};
