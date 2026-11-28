import { describe, expect, it } from 'vitest';

import { choiceCount, choicesToParams, decadeOptions, NO_CHOICES, parseChoices, pickerOptions, searchBody, toggle } from './suggestion-state';

describe('choices in the URL', () => {
    it('round-trip with readable names; bad values are dropped', () => {
        const p = new URLSearchParams('genre=5,1&alagenre=12&maa=3&vuosikymmen=1980,0&pituus=lyhyt&palkitut=1&aihe=7&omat=1&luetut=piilota');
        const c = parseChoices(p);
        expect(c.genres).toEqual([5, 1]);
        expect(c.decades).toEqual([1980, 0]);
        expect(c.length).toBe('short');
        expect([c.awardOnly, c.ownedOnly, c.hideRead]).toEqual([true, true, true]);
        expect(choicesToParams(c).toString()).toBe('genre=5%2C1&alagenre=12&maa=3&vuosikymmen=1980%2C0&aihe=7&pituus=lyhyt&palkitut=1&omat=1&luetut=piilota');
        expect(parseChoices(new URLSearchParams('genre=x,5,5,-1&pituus=bad&palkitut=yes'))).toEqual({ ...NO_CHOICES, genres: [5] });
        expect(choicesToParams(NO_CHOICES).toString()).toBe('');
        expect(choiceCount(c)).toBe(11);
    });
});

describe('searchBody', () => {
    it('groups the tags (AND across, OR within) and adds the own filters only for a user', () => {
        const c = { ...NO_CHOICES, genres: [5], subgenres: [1, 2], styles: [3], ownedOnly: true, hideRead: true, length: 'long' as const };
        expect(searchBody(c, null, { facets: true })).toEqual({ facets: true, genre: [5], length: 'long', tag_groups: [[1, 2], [3]] });
        expect(searchBody(c, 9)).toMatchObject({ owned: true, read: false, user_id: 9 });
        expect(searchBody(NO_CHOICES, 9, { random: true })).toEqual({ random: true });
    });
});

describe('pickerOptions', () => {
    const opts = [{ value: 1, label: 'Avaruus', count: 5 }, { value: 2, label: 'Aikamatka', count: 40 }, { value: 3, label: 'Robotit', count: 12 },
        { value: 4, label: 'Vampyyrit', count: 0 }];
    it('chosen first, then most works first, at most the limit, the rest counted', () => {
        const r = pickerOptions(opts, [1], '', 1);
        expect(r.picked.map(o => o.value)).toEqual([1]);
        expect(r.shown.map(o => o.value)).toEqual([2]);
        expect(r.more).toBe(2);
    });
    it('searches by name and leaves out what no longer matches, unless chosen', () => {
        expect(pickerOptions(opts, [], 'av', 10).shown.map(o => o.value)).toEqual([1]);
        expect(pickerOptions(opts, [4], '', 10, v => v !== 4 && v !== 3).shown.map(o => o.value)).toEqual([2, 1]);
        expect(pickerOptions(opts, [4], '', 10, v => v !== 4).picked.map(o => o.value)).toEqual([4]);
    });
    it('keeps the given order when there are no counts', () => {
        expect(pickerOptions([{ value: 9, label: 'Suomi' }, { value: 1, label: 'Englanti' }], [], '', 5).shown.map(o => o.value)).toEqual([9, 1]);
    });
});

describe('decades and toggle', () => {
    it('lists the decades down to 1900 and "ennen 1900"', () => {
        const d = decadeOptions(2026);
        expect(d[0]).toEqual({ value: 2020, label: '2020-luku' });
        expect(d.at(-2)).toEqual({ value: 1900, label: '1900-luku' });
        expect(d.at(-1)).toEqual({ value: 0, label: 'ennen 1900' });
        expect(toggle([1, 2], 2)).toEqual([1]);
        expect(toggle([1], 2)).toEqual([1, 2]);
    });
});
