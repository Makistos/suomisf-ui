import { describe, expect, it } from 'vitest';
import { suggestionsOf, suggestionText } from './adaptation-suggestions';

/** postApiContent's rejection: the server's answer as JSON text (backend wikidata_adaptation's 400 for a book item). */
const rejection = (data: unknown) => ({ response: JSON.stringify({ data, status: 400 }), status: 400 });

const SHAWSHANK = { qid: 'Q172241', label: 'Rita Hayworth – avain pakoon', year: 1994, kind: 'elokuva' as const };

describe('suggestionsOf', () => {
    it('the films and series a refused book item is based on', () => {
        expect(suggestionsOf(rejection({
            msg: 'Rita Hayworth ja Shawshankin vankila (Q968314) ei ole elokuva eikä sarja. Siihen perustuvat:',
            suggestions: [SHAWSHANK],
        }))).toEqual([SHAWSHANK]);
    });

    it('keeps a TV episode', () => {
        const ep = { qid: 'Q142121972', label: 'The Accomplice', year: 1960, kind: 'tv-jakso' as const };
        expect(suggestionsOf(rejection({ msg: 'x', suggestions: [ep] }))).toEqual([ep]);
    });
    it('none for an answer without them, an odd list or no JSON', () => {
        expect(suggestionsOf(rejection({ msg: 'Tallennus epäonnistui.' }))).toEqual([]);
        expect(suggestionsOf(rejection({ msg: 'x', suggestions: 'Q1' }))).toEqual([]);
        expect(suggestionsOf(rejection({ msg: 'x', suggestions: [{ label: 'no qid' }, SHAWSHANK] }))).toEqual([SHAWSHANK]);
        expect(suggestionsOf({ response: 'not json', status: 0 })).toEqual([]);
        expect(suggestionsOf(undefined)).toEqual([]);
    });
});

describe('suggestionText', () => {
    it('"<label> (<year>, <kind>)"; a missing year is left out', () => {
        expect(suggestionText(SHAWSHANK)).toBe('Rita Hayworth – avain pakoon (1994, elokuva)');
        expect(suggestionText({ qid: 'Q987305', label: "Frank Herbert's Dune", year: null, kind: 'tv-sarja' }))
            .toBe("Frank Herbert's Dune (tv-sarja)");
        expect(suggestionText({ qid: 'Q142121972', label: 'The Accomplice', year: 1960, kind: 'tv-jakso' }))
            .toBe('The Accomplice (1960, tv-jakso)');
        expect(suggestionText({ qid: 'Q24958', label: 'Maailmojen sota', year: 1938, kind: 'kuunnelma' }))
            .toBe('Maailmojen sota (1938, kuunnelma)');
    });
});
