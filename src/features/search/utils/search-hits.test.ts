// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';

import {
    bestPerType, byline, groupSuggestions, hitFacts, highlight, parseResultsState, repeatedDescriptions, SearchHit, sortHits,
    withResultsState,
} from './search-hits';

const hit = (type: string, id: number, score: number, more: Partial<SearchHit> = {}): SearchHit =>
    ({ id, type, header: `${type} ${id}`, score, ...more });

describe('groupSuggestions', () => {
    it('keeps three per type, in the results page type order', () => {
        const hits = [hit('person', 1, 30), ...[2, 3, 4, 5].map(i => hit('work', i, 30 - i)), hit('shortstory', 6, 10), hit('nonsense', 7, 1)];
        const groups = groupSuggestions(hits);
        expect(groups.map(g => g.type)).toEqual(['work', 'shortstory', 'person', 'nonsense']);
        expect(groups[0].items.map(h => h.id)).toEqual([2, 3, 4]);
        expect(groups[0].label).toBe('Teokset');
        expect(groups[3].label).toBe('nonsense');
    });
});

describe('bestPerType', () => {
    it('gives the best hit of each type, best first, up to four', () => {
        const hits = [hit('work', 1, 20), hit('work', 2, 33), hit('person', 3, 30), hit('magazine', 4, 5), hit('shortstory', 5, 12), hit('tag', 6, 1)];
        expect(bestPerType(hits).map(h => h.id)).toEqual([2, 3, 5, 4]);
    });
});

describe('sortHits', () => {
    const hits = [hit('work', 1, 2, { header: 'Öljy', year: 1990 }), hit('work', 2, 9, { header: 'Aamu' }), hit('work', 3, 5, { header: 'Ääni', year: 1950 })];
    it('sorts by score, Finnish title order, or year with the undated last', () => {
        expect(sortHits(hits, 'osuvuus').map(h => h.id)).toEqual([2, 3, 1]);
        expect(sortHits(hits, 'nimi').map(h => h.id)).toEqual([2, 3, 1]);
        expect(sortHits(hits, 'vuosi').map(h => h.id)).toEqual([3, 1, 2]);
    });
});

describe('highlight', () => {
    it('marks each word anywhere, case-insensitively, including inflected forms', () => {
        expect(highlight('Aikakoneen paluu', 'aikakone')).toEqual([{ text: 'Aikakone', match: true }, { text: 'en paluu', match: false }]);
        expect(highlight('Isaac Asimov ja Asimovin', 'ASIMOV isaac').filter(s => s.match).map(s => s.text)).toEqual(['Isaac', 'Asimov', 'Asimov']);
    });
    it('treats the term as text and returns parts, not HTML', () => {
        expect(highlight('a (b) <i>c</i>', '(b)')).toEqual([{ text: 'a ', match: false }, { text: '(b)', match: true }, { text: ' <i>c</i>', match: false }]);
        expect(highlight('Mitä', ' ')).toEqual([{ text: 'Mitä', match: false }]);
        expect(highlight('', 'x')).toEqual([]);
    });
});

describe('repeatedDescriptions', () => {
    it('shows a shared blurb once: later hits with the same text are marked', () => {
        const hits = [hit('work', 1, 3, { description: '<p>Entä jos?</p>' }), hit('work', 2, 2, { description: 'Entä jos?' }),
            hit('work', 3, 1, { description: '' }), hit('work', 4, 1, { description: 'Muuta' })];
        expect([...repeatedDescriptions(hits)]).toEqual(['work-2']);
    });
});

describe('byline and facts', () => {
    it('names the editors of an anthology without an author; kind and year, or a person\'s years', () => {
        expect(byline(hit('work', 1, 1, { author: '', editors: 'Lindgren, Kari' }))).toBe('Lindgren, Kari (toim.)');
        expect(byline(hit('work', 1, 1, { author: 'Asimov, Isaac', editors: 'X' }))).toBe('Asimov, Isaac');
        expect(hitFacts(hit('work', 1, 1, { kind: 'Kokoelma', year: 1981 }))).toBe('Kokoelma, 1981');
        expect(hitFacts(hit('person', 1, 1, { dob: 1920, dod: 1992 }))).toBe('1920–1992');
        expect(hitFacts(hit('person', 1, 1, { dob: 1950, dod: null }))).toBe('1950–');
        expect(hitFacts(hit('magazine', 1, 1))).toBe('');
    });
});

describe('results URL state', () => {
    it('reads readable params and writes only what differs from the defaults', () => {
        const s = parseResultsState(new URLSearchParams('q=+aikakone+&titles=1&tyyppi=teokset&jarjestys=vuosi'));
        expect(s).toEqual({ q: 'aikakone', titles: true, type: 'work', order: 'vuosi' });
        expect(parseResultsState(new URLSearchParams('q=x&tyyppi=bad&jarjestys=bad'))).toEqual({ q: 'x', titles: false, type: null, order: 'osuvuus' });
        const p = new URLSearchParams('q=aikakone&titles=1&tyyppi=teokset&jarjestys=vuosi');
        expect(withResultsState(p, { type: null }).toString()).toBe('q=aikakone&titles=1');
        expect(withResultsState(p, { order: 'osuvuus' }).toString()).toBe('q=aikakone&titles=1&tyyppi=teokset');
        expect(withResultsState(p, { titles: false, type: 'person' }).toString()).toBe('q=aikakone&tyyppi=henkilot&jarjestys=vuosi');
    });
});
