import { describe, expect, it } from 'vitest';
import type { AdaptationItem, AdaptationLine, AdaptationSeries, AdaptationStory } from '../types';
import {
    adaptationLineText, adaptationTitle, adaptationYears, blocksOf, countLines, emptyFilters, filterItems, groupByAuthor, readFilters, writeFilters,
    type SeriesBlock, type StoryBlock, type WorkBlock,
} from './adaptation-rows';
// Hand-made in the shape of GET /api/adaptations (works 2949, 2950, 5332 Dyyni series 620; Hohto; Linnunradan käsikirja
// liftareille; Teemestarin kirja unread; two made-up works of different series sharing House of the Dragon).
import fixture from './testdata/adaptations.json';

const works = fixture as AdaptationItem[];
const line = (over: Partial<AdaptationLine>): AdaptationLine => ({
    key: 'tmdb:movie/1', kind: 'film', title_fi: null, orig_title: null, year_start: null, year_end: null, running: false,
    directors: [], channels: [], links: [], read: true, tmdb_data: true, ...over,
});

describe('adaptationLineText', () => {
    it('title, director or channel, years', () => {
        expect(adaptationLineText(line({ title_fi: 'Dyyni', orig_title: 'Dune', directors: ['David Lynch'], year_start: 1984 })))
            .toBe('Dyyni (Dune) · David Lynch · 1984');
        expect(adaptationLineText(line({ kind: 'tv', orig_title: 'Game of Thrones', channels: ['HBO'], year_start: 2011, year_end: 2019 })))
            .toBe('Game of Thrones · HBO · 2011–2019');
    });
    it('a radio play names its series and broadcaster', () => {
        expect(adaptationLineText(line({ kind: 'rad', title_fi: 'Maailmojen sota', orig_title: 'The War of the Worlds',
            series: 'The Mercury Theatre on the Air', channels: ['CBS Radio'], directors: ['Orson Welles'], year_start: 1938 })))
            .toBe('Maailmojen sota (The War of the Worlds) · jakso sarjasta The Mercury Theatre on the Air · CBS Radio · 1938');
        expect(adaptationLineText(line({ kind: 'rad', orig_title: "The Hitchhiker's Guide to the Galaxy", channels: ['BBC Radio 4'], year_start: 1978 })))
            .toBe("The Hitchhiker's Guide to the Galaxy · BBC Radio 4 · 1978");
    });
    it('an episode names its series; director and year as for a film', () => {
        expect(adaptationLineText(line({ kind: 'ep', orig_title: 'The Accomplice', series: 'Moment of Fear', year_start: 1960 })))
            .toBe('The Accomplice · jakso sarjasta Moment of Fear · 1960');
        expect(adaptationLineText(line({ kind: 'ep', title_fi: 'Kirous', orig_title: 'The Curse', series: 'Twilight Zone',
            directors: ['John Brahm'], channels: ['CBS'], year_start: 1961 })))
            .toBe('Kirous (The Curse) · jakso sarjasta Twilight Zone · John Brahm · 1961');
        expect(adaptationLineText(line({ kind: 'ep', orig_title: 'The Accomplice', series: null, year_start: 1960 })))
            .toBe('The Accomplice · 1960');
    });
    it('an IMDb-only line and an unread line say so', () => {
        expect(adaptationLineText(line({ key: 'imdb:tt0087182', kind: null, read: false }))).toBe('IMDb-linkki, ei tietoja');
        expect(adaptationLineText(line({ read: false }))).toBe('Tietoja ei ole vielä haettu');
    });
    it('an IMDb-only line with details typed by hand shows them', () => {
        expect(adaptationLineText(line({ key: 'imdb:tt0087182', orig_title: 'Dune', year_start: 1984, read: true, overridden: ['orig_title', 'year_start'] })))
            .toBe('Dune · 1984');
    });
});

describe('adaptationTitle and adaptationYears', () => {
    it('Finnish title with the original in brackets, as works', () => {
        expect(adaptationTitle(line({ title_fi: 'Dyyni: Osa kaksi', orig_title: 'Dune: Part Two' }))).toBe('Dyyni: Osa kaksi (Dune: Part Two)');
        expect(adaptationTitle(line({ title_fi: null, orig_title: 'The Shining' }))).toBe('The Shining');
        expect(adaptationTitle(line({ title_fi: 'Hohto', orig_title: 'Hohto' }))).toBe('Hohto');
        expect(adaptationTitle(line({}))).toBe('');
    });
    it('a year, a span, an open span while running', () => {
        expect(adaptationYears(line({ year_start: 1984 }))).toBe('1984');
        expect(adaptationYears(line({ kind: 'tv', year_start: 2011, year_end: 2019 }))).toBe('2011–2019');
        expect(adaptationYears(line({ kind: 'tv', year_start: 1981, year_end: 1981 }))).toBe('1981');
        expect(adaptationYears(line({ kind: 'tv', year_start: 2022, running: true }))).toBe('2022–');
        expect(adaptationYears(line({}))).toBe('');
    });
});

describe('groupByAuthor', () => {
    const groups = groupByAuthor(works);

    it('authors by surname as stored, labelled in natural order', () => {
        expect(groups.map(g => g.label)).toEqual(['Douglas Adams', 'Frank Herbert', 'Emmi Itäranta', 'Stephen King', 'Tiina Testaaja']);
    });

    it('an adaptation shared by works of one book series is one series block listing them', () => {
        const herbert = groups.find(g => g.label === 'Frank Herbert')!;
        const series = herbert.blocks.filter((b): b is SeriesBlock => b.kind === 'series');
        expect(series).toHaveLength(1);
        expect(series[0].series).toEqual({ id: 620, name: 'Dyyni' });
        expect(series[0].lines.map(l => l.key)).toEqual(['tmdb:movie/841']);
        // by year, then title: all 1965, so Dyyni before its parts
        expect(series[0].works.map(w => w.id)).toEqual([5332, 2949, 2950]);
        // 5332 keeps its own TV line as a work row; the parts have nothing left of their own
        const rows = herbert.blocks.filter((b): b is WorkBlock => b.kind === 'work');
        expect(rows.map(r => [r.work.id, r.lines.map(l => l.key)])).toEqual([[5332, ['tmdb:tv/19566']]]);
    });

    it('a series block shows the links of every book sharing it', () => {
        // 5332's Dune line has only the TMDb link; 2949's also the IMDb link
        const mixed = works.map(w => w.id !== 5332 || w.owner_kind !== 'work' ? w : {
            ...w, lines: w.lines.map(l => l.key !== 'tmdb:movie/841' ? l : { ...l, links: l.links.filter(x => x.source === 'tmdb') }),
        });
        const herbert = groupByAuthor([mixed.find(w => w.id === 5332)!, ...mixed.filter(w => w.id !== 5332)])
            .find(g => g.label === 'Frank Herbert')!;
        const series = herbert.blocks.find((b): b is SeriesBlock => b.kind === 'series')!;
        expect(series.lines[0].links.map(l => l.source)).toEqual(['tmdb', 'imdb']);
    });

    it('the same item on works of different series stays on each work', () => {
        const testaaja = groups.find(g => g.label === 'Tiina Testaaja')!;
        expect(testaaja.blocks.map(b => b.kind)).toEqual(['work', 'work']);
    });

    it('blocks in Finnish title order, series by their name', () => {
        const herbert = groups.find(g => g.label === 'Frank Herbert')!;
        expect(herbert.blocks.map(b => (b.kind === 'series' ? `S:${b.series.name}` : b.kind === 'work' ? b.work.title : b.story.title))).toEqual(['Dyyni', 'S:Dyyni']);
    });
});

describe('blocksOf', () => {
    // one person's items (the person page): Dyyni, its two parts and the 1984 film they share
    const dyyni = works.filter(w => w.owner_kind === 'work' && [2949, 2950, 5332].includes(w.id));
    const shape = (blocks: ReturnType<typeof blocksOf>) => blocks.map(b => b.kind === 'series'
        ? ['series', b.series.id, b.based.map(w => w.id), b.lines.map(l => l.key)]
        : b.kind === 'work' ? ['work', b.work.id, b.lines.map(l => l.key)] : ['story', b.story.id]);

    it('builds the shared series block', () => {
        expect(dyyni).toHaveLength(3);
        expect(shape(blocksOf(dyyni))).toEqual([
            ['work', 5332, ['tmdb:tv/19566']],
            ['series', 620, [5332, 2949, 2950], ['tmdb:movie/841']],
        ]);
    });

    it('ignores the author: a co-written book stays in the block', () => {
        const coWritten = dyyni.map(w => (w.id !== 2950 ? w : { ...w, author_str: 'Herbert, Frank & Anderson, Kevin J.' }));
        expect(groupByAuthor(coWritten)).toHaveLength(2);
        expect(shape(blocksOf(coWritten))).toEqual(shape(blocksOf(dyyni)));
    });

    it('groupByAuthor is blocksOf per author', () => {
        for (const g of groupByAuthor(works)) {
            const items = works.filter(w => (w.owner_kind === 'bookseries' ? w.authors[0] : w.author_str) === g.sortKey);
            expect(shape(g.blocks)).toEqual(shape(blocksOf(items)));
        }
    });
});

describe('filters', () => {
    const lineKeys = (f: Partial<ReturnType<typeof emptyFilters>>) =>
        filterItems(works, { ...emptyFilters(), ...f }).flatMap(w => w.lines.map(l => `${w.id}:${l.key}`));

    it('Tv-sarjat keeps single episodes too; Elokuvat does not', () => {
        const ep = [{ ...works[0], lines: [line({ key: 'wikidata:Q142121972', kind: 'ep' })] }];
        expect(filterItems(ep, { ...emptyFilters(), tyyppi: 'tv' })).toHaveLength(1);
        expect(filterItems(ep, { ...emptyFilters(), tyyppi: 'elokuvat' })).toHaveLength(0);
    });
    it('Kuunnelmat keeps radio plays only; it lives in the URL', () => {
        const rad = [{ ...works[0], lines: [line({ key: 'wikidata:Q24958', kind: 'rad' })] }];
        expect(filterItems(rad, { ...emptyFilters(), tyyppi: 'kuunnelmat' })).toHaveLength(1);
        expect(filterItems(rad, { ...emptyFilters(), tyyppi: 'tv' })).toHaveLength(0);
        expect(filterItems(works, { ...emptyFilters(), tyyppi: 'kuunnelmat' })).toHaveLength(0);
        expect(readFilters(new URLSearchParams('tyyppi=kuunnelmat')).tyyppi).toBe('kuunnelmat');
    });
    it('tyyppi keeps lines of that kind', () => {
        expect(lineKeys({ tyyppi: 'tv' })).toEqual(['5332:tmdb:tv/19566', '4275:tmdb:tv/2048', '9001:tmdb:tv/94997', '9002:tmdb:tv/94997']);
    });
    it('director, case-insensitive', () => {
        expect(lineKeys({ ohjaaja: 'lynch' })).toEqual(['2949:tmdb:movie/841', '2950:tmdb:movie/841', '5332:tmdb:movie/841']);
    });
    it('author matches stored and natural names', () => {
        expect(filterItems(works, { ...emptyFilters(), kirjailija: 'stephen king' }).map(w => w.id)).toEqual([3653]);
        expect(filterItems(works, { ...emptyFilters(), kirjailija: 'king, st' }).map(w => w.id)).toEqual([3653]);
    });
    it('genre by abbreviation', () => {
        expect(filterItems(works, { ...emptyFilters(), genre: 'K' }).map(w => w.id)).toEqual([3653]);
    });
    it('adaptation years: a running series counts every year since its start', () => {
        expect(lineKeys({ sovitusvuosi: { from: 2024, to: 2025 } })).toEqual(['9001:tmdb:tv/94997', '9002:tmdb:tv/94997']);
        expect(lineKeys({ sovitusvuosi: { from: 1980, to: 1981 } })).toEqual(['3653:tmdb:movie/694', '4275:tmdb:tv/2048']);
    });
    it('work years', () => {
        expect(filterItems(works, { ...emptyFilters(), teosvuosi: { from: 1970, to: 1980 } }).map(w => w.id)).toEqual([3653, 4275]);
    });
    it('URL round trip; defaults left out', () => {
        const f = { ...emptyFilters(), tyyppi: 'elokuvat' as const, ohjaaja: 'Lynch', teosvuosi: { from: 1960, to: 1970 } };
        expect(writeFilters(f).toString()).toBe('tyyppi=elokuvat&ohjaaja=Lynch&teosvuosi=1960-1970');
        expect(readFilters(writeFilters(f))).toEqual(f);
        expect(writeFilters(emptyFilters()).toString()).toBe('');
        expect(readFilters(new URLSearchParams('tyyppi=x&teosvuosi=abc'))).toEqual(emptyFilters());
    });
});

// A series item as GET /api/adaptations gives it (owner_kind bookseries): Spiderwickin kronikat (375) with a work of its
// sub-series (590), as in the backend's E2E seed.
const SPIDERWICK: AdaptationSeries = {
    owner_kind: 'bookseries', id: 375, name: 'Spiderwickin kronikat',
    genres: [{ abbr: 'nF', name: 'Nuorten fantasia' }],
    authors: ['Black, Holly & DiTerlizzi, Tony'],
    years: [2003, 2007],
    works: [
        { id: 5250, title: 'Haltijakirja', pubyear: 2003 },
        { id: 5253, title: 'Lucindan salaisuus', pubyear: 2003 },
        { id: 5252, title: 'Lammenneidon laulu', pubyear: 2007 },
    ],
    cover: null,
    lines: [line({
        key: 'tmdb:movie/8204', title_fi: 'Spiderwickin kronikat', orig_title: 'The Spiderwick Chronicles', year_start: 2008,
        directors: ['Mark Waters'], links: [{ source: 'tmdb', url: 'https://www.themoviedb.org/movie/8204' }],
    })],
};

describe('series items', () => {
    const groups = groupByAuthor([...works, SPIDERWICK]);
    const block = (gs: ReturnType<typeof groupByAuthor>) =>
        gs.flatMap(g => g.blocks).find((b): b is SeriesBlock => b.kind === 'series' && b.series.id === 375);

    it('a series item is a series block listing every work of it and its sub-series, in the order given', () => {
        const b = block(groups)!;
        expect(b.series).toEqual({ id: 375, name: 'Spiderwickin kronikat' });
        expect(b.lines.map(l => l.key)).toEqual(['tmdb:movie/8204']);
        expect(b.works.map(w => [w.id, w.title, w.pubyear])).toEqual([
            [5250, 'Haltijakirja', 2003], [5253, 'Lucindan salaisuus', 2003], [5252, 'Lammenneidon laulu', 2007],
        ]);
        expect(b.genres).toEqual(['nF']);
    });

    it('the block sorts under the first author', () => {
        expect(groups.map(g => g.label)).toEqual([
            'Douglas Adams', 'Holly Black & Tony DiTerlizzi', 'Frank Herbert', 'Emmi Itäranta', 'Stephen King', 'Tiina Testaaja',
        ]);
        const two = { ...SPIDERWICK, authors: ['Testaaja, Tiina', 'Adams, Douglas'] };
        const testaaja = groupByAuthor([...works, two]).find(g => g.label === 'Tiina Testaaja')!;
        expect(testaaja.blocks.some(b => b.kind === 'series' && b.series.id === 375)).toBe(true);
    });

    it('a series without authors still has a block', () => {
        expect(block(groupByAuthor([{ ...SPIDERWICK, authors: [] }]))).toBeDefined();
    });

    it('the shared-works series block still forms beside series items', () => {
        const herbert = groups.find(g => g.label === 'Frank Herbert')!;
        expect(herbert.blocks.filter(b => b.kind === 'series')).toHaveLength(1);
    });

    it('a series item and the shared-works block of the same series are one block', () => {
        // Dyyni (620) holds a line itself; its books 5332, 2949 and 2950 also share the 1984 film
        const dune: AdaptationSeries = {
            owner_kind: 'bookseries', id: 620, name: 'Dyyni', genres: [{ abbr: 'SF', name: 'Science fiction' }],
            authors: ['Herbert, Frank'], years: [1982], works: [{ id: 5332, title: 'Dyyni', pubyear: 1982 }], cover: null,
            lines: [line({ key: 'tmdb:tv/90228', kind: 'tv', orig_title: 'Dune: Prophecy', year_start: 2024 })],
        };
        const herbert = groupByAuthor([...works, dune]).find(g => g.label === 'Frank Herbert')!;
        const blocks = herbert.blocks.filter((b): b is SeriesBlock => b.kind === 'series' && b.series.id === 620);
        expect(blocks).toHaveLength(1);
        expect(blocks[0].lines.map(l => l.key)).toEqual(['tmdb:tv/90228', 'tmdb:movie/841']);
        expect(blocks[0].works.map(w => w.id)).toEqual([5332, 2949, 2950]);
        // the shared works keep their covers in the merged block
        expect(blocks[0].works.find(w => w.id === 2949)).toHaveProperty('cover');
        // "Perustuu teoksiin" lists only the shared works (followup-1 item 2); the heading counts the series' own works
        expect(blocks[0].based.map(w => w.id)).toEqual([5332, 2949, 2950]);
        expect(blocks[0].workCount).toBe(1);
    });

    it('a series item block lists no books: its heading counts them (followup-1 item 2)', () => {
        const b = block(groups)!;
        expect(b.based).toEqual([]);
        expect(b.workCount).toBe(3);
    });

    it('the shared-works block keeps its list and has no count', () => {
        const herbert = groups.find(g => g.label === 'Frank Herbert')!;
        const shared = herbert.blocks.find((b): b is SeriesBlock => b.kind === 'series')!;
        expect(shared.based.map(w => w.id)).toEqual([5332, 2949, 2950]);
        expect(shared.workCount).toBeNull();
    });

    it('a series item block has the series cover (followup-1 item 3); none without one', () => {
        const cover = { image_src: '/images/books/haltijakirja.jpg', thumb_src: '/images/books/thumbs/haltijakirja.jpg' };
        expect(block(groupByAuthor([{ ...SPIDERWICK, cover }]))!.cover).toEqual(cover);
        expect(block(groupByAuthor([{ ...SPIDERWICK, cover: null }]))!.cover).toBeNull();
    });

    it('a shared-works block\'s cover is its first book\'s that has one; a merged block prefers the series cover', () => {
        const ofPart = { image_src: '/images/books/osa.jpg', thumb_src: '/images/books/thumbs/osa.jpg' };
        const withCover = works.map(w => (w.id === 2949 ? { ...w, cover: ofPart } : w));
        const sharedOf = (items: AdaptationItem[]) => groupByAuthor(items).find(g => g.label === 'Frank Herbert')!
            .blocks.find((b): b is SeriesBlock => b.kind === 'series')!;
        expect(sharedOf(works).cover).toBeNull();
        expect(sharedOf(withCover).cover).toEqual(ofPart);
        const cover = { image_src: '/images/books/dyyni.jpg', thumb_src: '/images/books/thumbs/dyyni.jpg' };
        const dune: AdaptationSeries = {
            owner_kind: 'bookseries', id: 620, name: 'Dyyni', genres: [], authors: ['Herbert, Frank'], years: [1982],
            works: [{ id: 5332, title: 'Dyyni', pubyear: 1982 }], cover, lines: [line({ key: 'tmdb:tv/90228', kind: 'tv' })],
        };
        const merged = groupByAuthor([...works, dune]).find(g => g.label === 'Frank Herbert')!
            .blocks.find((b): b is SeriesBlock => b.kind === 'series')!;
        expect(merged.cover).toEqual(cover);
    });

    it('author: any of the series\' authors, stored or natural', () => {
        const two = { ...SPIDERWICK, authors: ['Black, Holly', 'DiTerlizzi, Tony'] };
        const ids = (kirjailija: string) => filterItems([...works, two], { ...emptyFilters(), kirjailija })
            .filter(i => i.owner_kind === 'bookseries').map(i => i.id);
        expect(ids('diterlizzi')).toEqual([375]);
        expect(ids('holly black')).toEqual([375]);
        expect(ids('king')).toEqual([]);
    });

    it('genre: any of its genres; work year: any of its years', () => {
        const ids = (f: Partial<ReturnType<typeof emptyFilters>>) => filterItems([SPIDERWICK], { ...emptyFilters(), ...f }).map(i => i.id);
        expect(ids({ genre: 'nF' })).toEqual([375]);
        expect(ids({ genre: 'SF' })).toEqual([]);
        expect(ids({ teosvuosi: { from: 2007, to: 2007 } })).toEqual([375]);
        expect(ids({ teosvuosi: { from: 2004, to: 2006 } })).toEqual([]);
    });

    it('line filters cut its lines; a series left with none drops out', () => {
        expect(filterItems([SPIDERWICK], { ...emptyFilters(), ohjaaja: 'waters' }).map(i => i.id)).toEqual([375]);
        expect(filterItems([SPIDERWICK], { ...emptyFilters(), tyyppi: 'tv' })).toEqual([]);
    });

    it('counts its works and lines', () => {
        expect(countLines(groupByAuthor([SPIDERWICK]))).toEqual({ works: 3, stories: 0, adaptations: 1 });
    });
});

describe('countLines', () => {
    it('counts works shown and each adaptation once', () => {
        // works: 8; adaptations: Dune, FHD, Shining, IMDb-only, Hitchhiker TV, film, unread, House of the Dragon
        expect(countLines(groupByAuthor(works))).toEqual({ works: 8, stories: 0, adaptations: 8 });
    });
});

// A story item as GET /api/adaptations gives it (owner_kind story): Rita Hayworth ja Shawshankin vankila (935) in Kauhun
// vuodenajat (3658), as in the backend's E2E seed; the author as on King's works.
const RITA: AdaptationStory = {
    owner_kind: 'story', id: 935, title: 'Rita Hayworth ja Shawshankin vankila', pubyear: 1982,
    authors: ['King, Stephen'], author_str: 'King, Stephen',
    genres: [{ abbr: 'K', name: 'Kauhu' }],
    collections: [{ id: 3658, title: 'Kauhun vuodenajat', pubyear: 1982 }],
    lines: [line({
        key: 'tmdb:movie/278', title_fi: 'Rita Hayworth – avain pakoon', orig_title: 'The Shawshank Redemption',
        year_start: 1994, directors: ['Frank Darabont'], links: [{ source: 'tmdb', url: 'https://www.themoviedb.org/movie/278' }],
    })],
};

describe('story items', () => {
    const all = [...works, SPIDERWICK, RITA];
    const king = (items: AdaptationItem[]) => groupByAuthor(items).find(g => g.label === 'Stephen King')!;

    it('a story item is a story row under its author, sorted with the works by title', () => {
        const blocks = king(all).blocks;
        expect(blocks.map(b => b.kind)).toEqual(['work', 'story']);
        const story = blocks[1] as StoryBlock;
        expect(story.story.id).toBe(935);
        expect(story.story.collections).toEqual([{ id: 3658, title: 'Kauhun vuodenajat', pubyear: 1982 }]);
        expect(story.lines.map(l => l.key)).toEqual(['tmdb:movie/278']);
        // "Aakkoset" sorts before "Hohto"
        const first = { ...RITA, title: 'Aakkoset' };
        expect(king([...works, first]).blocks.map(b => b.kind)).toEqual(['story', 'work']);
    });

    it('groups by author_str, as works (two authors: their own heading, as a work by both)', () => {
        const two = { ...RITA, authors: ['King, Stephen', 'Straub, Peter'], author_str: 'King, Stephen & Straub, Peter' };
        expect(groupByAuthor([two]).map(g => g.sortKey)).toEqual(['King, Stephen & Straub, Peter']);
    });

    it('Kirjat keeps works and series, Novellit keeps stories; counts as the type chips', () => {
        const kinds = (pohja: 'kirjat' | 'novellit' | null) =>
            [...new Set(filterItems(all, { ...emptyFilters(), pohja }).map(i => i.owner_kind))].sort();
        expect(kinds(null)).toEqual(['bookseries', 'story', 'work']);
        expect(kinds('kirjat')).toEqual(['bookseries', 'work']);
        expect(kinds('novellit')).toEqual(['story']);
        const count = (pohja: 'kirjat' | 'novellit' | null) =>
            countLines(groupByAuthor(filterItems(all, { ...emptyFilters(), pohja })));
        expect(count('novellit')).toEqual({ works: 0, stories: 1, adaptations: 1 });
        expect(count('kirjat')).toEqual({ works: 11, stories: 0, adaptations: 9 });
        expect(count(null)).toEqual({ works: 11, stories: 1, adaptations: 10 });
    });

    it('pohja in the URL; Kaikki leaves it out', () => {
        expect(writeFilters({ ...emptyFilters(), pohja: 'novellit' }).toString()).toBe('pohja=novellit');
        expect(readFilters(new URLSearchParams('pohja=kirjat')).pohja).toBe('kirjat');
        expect(readFilters(new URLSearchParams('pohja=x')).pohja).toBeNull();
        expect(writeFilters(emptyFilters()).toString()).toBe('');
    });

    it('story filters use its own authors, genres and year', () => {
        const ids = (f: Partial<ReturnType<typeof emptyFilters>>) =>
            filterItems([RITA, { ...RITA, id: 1, authors: ['Straub, Peter'], author_str: 'Straub, Peter' }],
                { ...emptyFilters(), ...f }).map(i => i.id);
        expect(ids({ kirjailija: 'stephen king' })).toEqual([935]);
        expect(ids({ kirjailija: 'straub' })).toEqual([1]);
        expect(ids({ genre: 'K' })).toEqual([935, 1]);
        expect(ids({ genre: 'SF' })).toEqual([]);
        expect(ids({ teosvuosi: { from: 1982, to: 1982 } })).toEqual([935, 1]);
        expect(ids({ teosvuosi: { from: 1990, to: 2000 } })).toEqual([]);
        expect(ids({ ohjaaja: 'darabont' })).toEqual([935, 1]);
        expect(ids({ tyyppi: 'tv' })).toEqual([]);
    });
});
