import { describe, expect, it } from 'vitest';
import type { AdaptationLine, AdaptationWork } from '../types';
import {
    adaptationLineText, adaptationTitle, adaptationYears, countLines, emptyFilters, filterWorks, groupByAuthor, readFilters, writeFilters,
    type SeriesBlock, type WorkBlock,
} from './adaptation-rows';
// Hand-made in the shape of GET /api/adaptations (works 2949, 2950, 5332 Dyyni series 620; Hohto; Linnunradan käsikirja
// liftareille; Teemestarin kirja unread; two made-up works of different series sharing House of the Dragon).
import fixture from './testdata/adaptations.json';

const works = fixture as AdaptationWork[];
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
        expect(series[0].line.key).toBe('tmdb:movie/841');
        // by year, then title: all 1965, so Dyyni before its parts
        expect(series[0].works.map(w => w.id)).toEqual([5332, 2949, 2950]);
        // 5332 keeps its own TV line as a work row; the parts have nothing left of their own
        const rows = herbert.blocks.filter((b): b is WorkBlock => b.kind === 'work');
        expect(rows.map(r => [r.work.id, r.lines.map(l => l.key)])).toEqual([[5332, ['tmdb:tv/19566']]]);
    });

    it('a series block shows the links of every book sharing it', () => {
        // 5332's Dune line has only the TMDb link; 2949's also the IMDb link
        const mixed = works.map(w => w.id !== 5332 ? w : {
            ...w, lines: w.lines.map(l => l.key !== 'tmdb:movie/841' ? l : { ...l, links: l.links.filter(x => x.source === 'tmdb') }),
        });
        const herbert = groupByAuthor([mixed.find(w => w.id === 5332)!, ...mixed.filter(w => w.id !== 5332)])
            .find(g => g.label === 'Frank Herbert')!;
        const series = herbert.blocks.find((b): b is SeriesBlock => b.kind === 'series')!;
        expect(series.line.links.map(l => l.source)).toEqual(['tmdb', 'imdb']);
    });

    it('the same item on works of different series stays on each work', () => {
        const testaaja = groups.find(g => g.label === 'Tiina Testaaja')!;
        expect(testaaja.blocks.map(b => b.kind)).toEqual(['work', 'work']);
    });

    it('blocks in Finnish title order, series by their name', () => {
        const herbert = groups.find(g => g.label === 'Frank Herbert')!;
        expect(herbert.blocks.map(b => (b.kind === 'series' ? `S:${b.series.name}` : b.work.title))).toEqual(['Dyyni', 'S:Dyyni']);
    });
});

describe('filters', () => {
    const lineKeys = (f: Partial<ReturnType<typeof emptyFilters>>) =>
        filterWorks(works, { ...emptyFilters(), ...f }).flatMap(w => w.lines.map(l => `${w.id}:${l.key}`));

    it('tyyppi keeps lines of that kind', () => {
        expect(lineKeys({ tyyppi: 'tv' })).toEqual(['5332:tmdb:tv/19566', '4275:tmdb:tv/2048', '9001:tmdb:tv/94997', '9002:tmdb:tv/94997']);
    });
    it('director, case-insensitive', () => {
        expect(lineKeys({ ohjaaja: 'lynch' })).toEqual(['2949:tmdb:movie/841', '2950:tmdb:movie/841', '5332:tmdb:movie/841']);
    });
    it('author matches stored and natural names', () => {
        expect(filterWorks(works, { ...emptyFilters(), kirjailija: 'stephen king' }).map(w => w.id)).toEqual([3653]);
        expect(filterWorks(works, { ...emptyFilters(), kirjailija: 'king, st' }).map(w => w.id)).toEqual([3653]);
    });
    it('genre by abbreviation', () => {
        expect(filterWorks(works, { ...emptyFilters(), genre: 'K' }).map(w => w.id)).toEqual([3653]);
    });
    it('adaptation years: a running series counts every year since its start', () => {
        expect(lineKeys({ sovitusvuosi: { from: 2024, to: 2025 } })).toEqual(['9001:tmdb:tv/94997', '9002:tmdb:tv/94997']);
        expect(lineKeys({ sovitusvuosi: { from: 1980, to: 1981 } })).toEqual(['3653:tmdb:movie/694', '4275:tmdb:tv/2048']);
    });
    it('work years', () => {
        expect(filterWorks(works, { ...emptyFilters(), teosvuosi: { from: 1970, to: 1980 } }).map(w => w.id)).toEqual([3653, 4275]);
    });
    it('URL round trip; defaults left out', () => {
        const f = { ...emptyFilters(), tyyppi: 'elokuvat' as const, ohjaaja: 'Lynch', teosvuosi: { from: 1960, to: 1970 } };
        expect(writeFilters(f).toString()).toBe('tyyppi=elokuvat&ohjaaja=Lynch&teosvuosi=1960-1970');
        expect(readFilters(writeFilters(f))).toEqual(f);
        expect(writeFilters(emptyFilters()).toString()).toBe('');
        expect(readFilters(new URLSearchParams('tyyppi=x&teosvuosi=abc'))).toEqual(emptyFilters());
    });
});

describe('countLines', () => {
    it('counts works shown and each adaptation once', () => {
        // works: 8; adaptations: Dune, FHD, Shining, IMDb-only, Hitchhiker TV, film, unread, House of the Dragon
        expect(countLines(groupByAuthor(works))).toEqual({ works: 8, adaptations: 8 });
    });
});
