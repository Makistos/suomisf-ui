import { describe, expect, it } from 'vitest';
import type { EditableAdaptationLine } from '../types';
import { EMPTY_FIELDS, fieldsOf, overridesFor, sourceText } from './adaptation-edit';

const source = { ...EMPTY_FIELDS, kind: 'film' as const, title_fi: 'Dyyni', orig_title: 'Dune', directors: ['David Lynch'], year_start: 1984 };

describe('overridesFor', () => {
    it('nothing changed: no overrides', () => {
        expect(overridesFor(source, source)).toEqual({});
    });
    it('only the fields that differ from the source', () => {
        expect(overridesFor({ ...source, directors: ['D. Lynch'], year_start: 1985 }, source))
            .toEqual({ directors: ['D. Lynch'], year_start: 1985 });
    });
    it('typed values are trimmed; empty text is no value', () => {
        expect(overridesFor({ ...source, title_fi: '  Dyyni ', directors: [' David Lynch ', ' '] }, source)).toEqual({});
        expect(overridesFor({ ...source, title_fi: '   ' }, source)).toEqual({ title_fi: null });
        // a field hidden for the chosen type is not sent
        expect(overridesFor({ ...source, series: 'Moment of Fear', running: true }, source)).toEqual({});
        // a radio play keeps its typed series too
        expect(overridesFor({ ...source, kind: 'rad', series: 'Mercury Theatre' }, source)).toEqual({ kind: 'rad', series: 'Mercury Theatre' });
        // an episode's series typed by hand, trimmed
        expect(overridesFor({ ...source, kind: 'ep', series: ' Moment of Fear ' }, source)).toEqual({ kind: 'ep', series: 'Moment of Fear' });
    });
    it('clearing a list is an override (no director)', () => {
        expect(overridesFor({ ...source, directors: [] }, source)).toEqual({ directors: [] });
    });
    it('a field set back to the source drops its override', () => {
        const typed = { ...source, orig_title: 'Dune (1984)' };
        expect(overridesFor({ ...typed, orig_title: 'Dune' }, source)).toEqual({});
    });
});

describe('fieldsOf', () => {
    it('the values shown on the line (overrides included)', () => {
        const line = { kind: 'tv', title_fi: null, orig_title: 'Game of Thrones', directors: [], channels: ['HBO'], year_start: 2011,
            year_end: 2019, running: false } as unknown as EditableAdaptationLine;
        expect(fieldsOf(line)).toEqual({ kind: 'tv', title_fi: null, orig_title: 'Game of Thrones', series: null, directors: [], channels: ['HBO'],
            year_start: 2011, year_end: 2019, running: false });
    });
});

describe('sourceText', () => {
    it('what the source says, or that it says nothing', () => {
        expect(sourceText('directors', source)).toBe('Lähde: David Lynch');
        expect(sourceText('kind', source)).toBe('Lähde: elokuva');
        expect(sourceText('kind', { ...source, kind: 'ep' })).toBe('Lähde: tv-jakso');
        expect(sourceText('kind', { ...source, kind: 'rad' })).toBe('Lähde: kuunnelma');
        expect(sourceText('year_start', source)).toBe('Lähde: 1984');
        expect(sourceText('channels', source)).toBe('Lähteessä ei tietoa');
        expect(sourceText('title_fi', { ...source, title_fi: null })).toBe('Lähteessä ei tietoa');
        expect(sourceText('running', { ...source, running: true })).toBe('Lähde: käynnissä');
        expect(sourceText('running', source)).toBe('Lähde: päättynyt tai ei tietoa');
    });
});
