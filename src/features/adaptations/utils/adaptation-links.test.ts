import { describe, expect, it } from 'vitest';
import type { AdaptationLine } from '../types';
import { canonicalAdaptationLink, withoutAdaptationLinks } from './adaptation-links';
// shared with the backend (suomisf tests/fixtures/adaptations/): both sides must give the same address
import wikipediaVectors from './__fixtures__/wikipedia_canonical_vectors.json';

const line = (urls: string[]): AdaptationLine => ({
    key: 'tmdb:movie/841', kind: 'film', title_fi: null, orig_title: 'Dune', year_start: 1984, year_end: null, running: false,
    directors: [], channels: [], read: true, tmdb_data: true,
    links: urls.map(url => ({ source: url.includes('imdb') ? 'imdb' as const : 'tmdb' as const, url })),
});

describe('canonicalAdaptationLink', () => {
    it("gives the source's own address, as the backend does", () => {
        expect(canonicalAdaptationLink('https://www.themoviedb.org/movie/841-dune?language=fi')).toBe('https://www.themoviedb.org/movie/841');
        expect(canonicalAdaptationLink('themoviedb.org/tv/1399/')).toBe('https://www.themoviedb.org/tv/1399');
        expect(canonicalAdaptationLink('https://m.imdb.com/fi/title/tt0087182/?ref_=nv')).toBe('https://www.imdb.com/title/tt0087182/');
    });
    it('Elonet and Internet Archive too', () => {
        expect(canonicalAdaptationLink('elonet.finna.fi/Record/kavi.elonet_elokuva_115493/')).toBe('https://elonet.finna.fi/Record/kavi.elonet_elokuva_115493');
        expect(canonicalAdaptationLink('http://www.archive.org/details/lost_world/')).toBe('https://archive.org/details/lost_world');
        expect(canonicalAdaptationLink('https://elonet.finna.fi/Record/kavi.elonet_henkilo_1')).toBeNull();
        expect(canonicalAdaptationLink('https://archive.org/search?query=x')).toBeNull();
    });
    it('a Wikidata item too', () => {
        expect(canonicalAdaptationLink('http://www.wikidata.org/entity/Q114819')).toBe('https://www.wikidata.org/wiki/Q114819');
    });
    it('anything else is not one', () => {
        expect(canonicalAdaptationLink('https://www.wikidata.org/wiki/Special:Search')).toBeNull();
        expect(canonicalAdaptationLink('https://www.imdb.com/name/nm0000186/')).toBeNull();
    });
});

describe('canonicalAdaptationLink: Wikipedia, as the backend does', () => {
    it.each(wikipediaVectors.map(v => [v.url, v.canonical] as const))('%s', (url, canonical) => {
        expect(canonicalAdaptationLink(url)).toBe(canonical);
    });
});

describe('withoutAdaptationLinks', () => {
    const links = [
        { link: 'https://www.themoviedb.org/movie/841-dune', description: 'TMDb' },
        { link: 'https://www.imdb.com/title/tt0087182/', description: 'IMDb' },
        { link: 'https://www.wikidata.org/wiki/Q114819', description: 'Wikidata' },
        { link: 'https://www.wikidata.org/wiki/Q190192', description: 'Wikidata, kirja' },
        { link: 'https://fi.wikipedia.org/wiki/Dyyni', description: 'Wikipedia' },
        { link: 'https://www.imdb.com/title/tt9999999/', description: 'IMDb, toinen' },
    ];
    it('leaves out a Wikipedia article on a line, in any spelling; the book article stays', () => {
        const wp = [
            { link: 'https://fi.m.wikipedia.org/wiki/Dyyni (vuoden 1984 elokuva)#Juoni', description: 'Wikipedia' },
            { link: 'https://fi.wikipedia.org/wiki/Dyyni_(romaani)', description: 'Wikipedia, kirja' },
        ];
        const lines = [line(['https://fi.wikipedia.org/wiki/Dyyni_(vuoden_1984_elokuva)'])];
        expect(withoutAdaptationLinks(wp, lines).map(l => l.description)).toEqual(['Wikipedia, kirja']);
    });
    it('leaves out the TMDb, IMDb and Wikidata links the Sovitukset section shows, keeps the rest', () => {
        const lines = [line(['https://www.themoviedb.org/movie/841', 'https://www.wikidata.org/wiki/Q114819', 'https://www.imdb.com/title/tt0087182/'])];
        // the book's own Wikidata item is not an adaptation line, so it stays
        expect(withoutAdaptationLinks(links, lines).map(l => l.description)).toEqual(['Wikidata, kirja', 'Wikipedia', 'IMDb, toinen']);
    });
    it('Elonet and Internet Archive links on a line leave the list too', () => {
        const withExt = [
            { link: 'https://elonet.finna.fi/Record/kavi.elonet_elokuva_115493', description: 'Elonet' },
            { link: 'https://archive.org/details/lost_world', description: 'Internet Archive' },
            { link: 'https://fi.wikipedia.org/wiki/Dyyni', description: 'Wikipedia' },
        ];
        const lines = [{ ...line([]), links: [
            { source: 'elonet' as const, url: 'https://elonet.finna.fi/Record/kavi.elonet_elokuva_115493' },
            { source: 'archive' as const, url: 'https://archive.org/details/lost_world' },
        ] }];
        expect(withoutAdaptationLinks(withExt, lines).map(l => l.description)).toEqual(['Wikipedia']);
    });
    it('without adaptation lines (a work not tagged elokuva / tv-sarja) every link stays', () => {
        expect(withoutAdaptationLinks(links, [])).toEqual(links);
    });
});
