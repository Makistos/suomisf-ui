import type { AdaptationLine } from "../types";

const hostIs = (host: string, domain: string) => host === domain || host.endsWith(`.${domain}`);

/**
 * A Finnish or English Wikipedia article in Wikipedia's own address form (backend app/adaptation_links.py: the title with
 * underscores, no repeated or outer ones, the first letter in upper case, percent-encoded as MediaWiki's wfUrlencode).
 */
const wikipediaLink = (host: string, pathname: string): string | null => {
    const lang = host.match(/^(fi|en)\.(?:m\.)?wikipedia\.org$/)?.[1];
    if (!lang || !pathname.startsWith("/wiki/")) return null;
    let title: string;
    try {
        title = decodeURIComponent(pathname.slice("/wiki/".length));
    } catch {
        return null;
    }
    title = title.replace(/[ _]+/g, "_").replace(/^_+|_+$/g, "");
    if (!title) return null;
    title = title.charAt(0).toUpperCase() + title.slice(1);
    const encoded = encodeURIComponent(title)
        .replace(/'/g, "%27")
        .replace(/%3B|%40|%24|%2C|%2F|%3A/gi, m => decodeURIComponent(m));
    return `https://${lang}.wikipedia.org/wiki/${encoded}`;
};

/**
 * A TMDb movie or series, Wikipedia (fi/en) article, Wikidata item, IMDb title, Elonet film or Internet Archive item link as the source's own
 * address, the same form the backend gives the Sovitukset lines (app/adaptation_links.py canonical_url); null for any other link.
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
    if (hostIs(host, "wikipedia.org")) return wikipediaLink(host, parsed.pathname);
    if (hostIs(host, "wikidata.org")) {
        const m = parsed.pathname.match(/^\/(?:wiki|entity)\/(Q\d+)\/?$/);
        return m ? `https://www.wikidata.org/wiki/${m[1]}` : null;
    }
    if (hostIs(host, "elonet.finna.fi")) {
        const m = parsed.pathname.match(/^\/Record\/kavi\.elonet_elokuva_(\d+)\/?$/);
        return m ? `https://elonet.finna.fi/Record/kavi.elonet_elokuva_${m[1]}` : null;
    }
    if (hostIs(host, "archive.org")) {
        const m = parsed.pathname.match(/^\/details\/([A-Za-z0-9._-]+)\/?$/);
        return m ? `https://archive.org/details/${m[1]}` : null;
    }
    if (hostIs(host, "imdb.com")) {
        const m = parsed.pathname.match(/^(?:\/[a-z]{2})?\/title\/(tt\d+)\/?$/);
        return m ? `https://www.imdb.com/title/${m[1]}/` : null;
    }
    return null;
};

/**
 * The work's links without the adaptation links (TMDb, Wikipedia, Wikidata, IMDb, Elonet, IA) its Sovitukset section already shows. A
 * Wikipedia or Wikidata link to the book itself is no adaptation line, so it stays.
 */
export const withoutAdaptationLinks = <L extends { link: string }>(links: L[], lines: AdaptationLine[]): L[] => {
    const shown = new Set(lines.flatMap(l => l.links.map(x => x.url)));
    if (shown.size === 0) return links;
    return links.filter(l => {
        const canonical = canonicalAdaptationLink(l.link);
        return !(canonical && shown.has(canonical));
    });
};
