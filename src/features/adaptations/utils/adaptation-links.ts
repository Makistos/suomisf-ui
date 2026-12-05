import type { AdaptationLine } from "../types";

const hostIs = (host: string, domain: string) => host === domain || host.endsWith(`.${domain}`);

/**
 * A TMDb movie or series link, a Wikidata item link or an IMDb title link as the source's own address, the same form the
 * backend gives the Sovitukset lines (app/adaptation_links.py canonical_url); null for any other link.
 */
export const canonicalAdaptationLink = (url: string): string | null => {
    let parsed: URL;
    try {
        parsed = new URL(url.includes("://") ? url : `https://${url}`);
    } catch {
        return null;
    }
    const host = parsed.hostname.toLowerCase();
    if (hostIs(host, "themoviedb.org")) {
        const m = parsed.pathname.match(/^\/(movie|tv)\/(\d+)(?:-[^/]*)?\/?$/);
        return m ? `https://www.themoviedb.org/${m[1]}/${m[2]}` : null;
    }
    if (hostIs(host, "wikidata.org")) {
        const m = parsed.pathname.match(/^\/(?:wiki|entity)\/(Q\d+)\/?$/);
        return m ? `https://www.wikidata.org/wiki/${m[1]}` : null;
    }
    if (hostIs(host, "imdb.com")) {
        const m = parsed.pathname.match(/^(?:\/[a-z]{2})?\/title\/(tt\d+)\/?$/);
        return m ? `https://www.imdb.com/title/${m[1]}/` : null;
    }
    return null;
};

/**
 * The work's links without the TMDb, Wikidata and IMDb links its Sovitukset section already shows. A Wikidata link to
 * the book itself is no adaptation line, so it stays.
 */
export const withoutAdaptationLinks = <L extends { link: string }>(links: L[], lines: AdaptationLine[]): L[] => {
    const shown = new Set(lines.flatMap(l => l.links.map(x => x.url)));
    if (shown.size === 0) return links;
    return links.filter(l => {
        const canonical = canonicalAdaptationLink(l.link);
        return !(canonical && shown.has(canonical));
    });
};
