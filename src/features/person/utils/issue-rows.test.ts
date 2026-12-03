import { describe, expect, it } from 'vitest';
import type { Issue } from '../../issue';
import { DEFAULT_SORT } from './list-state';
import { groupIssueRows, issueCover, issueRoles, sortIssueRows } from './issue-rows';
// Petri Hiltunen's /api/people/123/issue-contributions, captured from the dev database 2026-12-03
import hiltunen from './testdata/issue-contributions-123.json';

const issues = hiltunen as unknown as Issue[];
const HILTUNEN = 123;
const label = (r: { issue: Issue }) => `${r.issue.magazine.name} ${r.issue.cover_number}`;

describe('issueRoles', () => {
    it('one role per kind of credit, largest first, each issue once', () => {
        const roles = issueRoles(issues, HILTUNEN);
        expect(roles.map(r => [r.key, r.label, r.rows.length])).toEqual([['kansikuva', 'Kansikuva', 35], ['paatoimittaja', 'Päätoimittaja', 3]]);
    });

    it('a row is the issue: magazine and cover number as the title, the magazine as the type, its year', () => {
        const row = issueRoles(issues, HILTUNEN)[0].rows.find(r => r.id === 943)!;
        expect(row).toMatchObject({ title: 'Marvin the Lehti 4/1992', origTitle: 'Dark Valley', type: 'Marvin the Lehti', firstYear: 1992, years: [1992] });
        expect(row.cover).toEqual({ id: 943, image_src: expect.stringMatching(/^\/static\/images\/magazines\//) });
    });

    it('a person with no issues has no roles', () => {
        expect(issueRoles([], HILTUNEN)).toEqual([]);
    });
});

describe('issueCover', () => {
    const base = issues[0];
    it('reads image_src, which the endpoint sends, before an images list', () => {
        expect(issueCover({ ...base, image_src: '/a.jpg', images: [] })).toEqual({ id: base.id, image_src: '/a.jpg' });
        expect(issueCover({ ...base, image_src: undefined, images: [{ id: 7, image_src: '/b.jpg', image_attr: '', size: null }] })?.image_src).toBe('/b.jpg');
        expect(issueCover({ ...base, image_src: '', images: undefined as never })).toBeNull();
    });
});

describe('sortIssueRows and groupIssueRows', () => {
    const rows = issueRoles(issues, HILTUNEN)[0].rows;

    // Greenleaf is a 1994 special issue with number 0, so before 1/1994
    it('Lehti (the default): by magazine, then year and number (digits as numbers), grouped by magazine', () => {
        expect(DEFAULT_SORT).toBe('nimi');
        const groups = groupIssueRows(sortIssueRows(rows, 'nimi'), 'nimi');
        expect(groups.map(g => [g.label, g.rows.length])).toEqual([
            ['Aikakone', 1], ['Kosmoskynä', 1], ['Legolas', 6], ['Marvin the Lehti', 13], ['Mustainmaan Sotahuuto', 1], ['Spin', 2], ['Tähtivaeltaja', 11],
        ]);
        expect(groups[2].rows.map(label)).toEqual(['Legolas 1', 'Legolas 1/1993', 'Legolas Greenleaf', 'Legolas 1/1994', 'Legolas 44-45', 'Legolas 53']);
    });

    it('Vuosi: by year, then magazine and number, grouped by decade', () => {
        const groups = groupIssueRows(sortIssueRows(rows, 'alkuvuosi'), 'alkuvuosi');
        expect(groups.map(g => [g.label, g.rows.length])).toEqual([['1980-luku', 3], ['1990-luku', 21], ['2000-luku', 6], ['2010-luku', 3], ['2020-luku', 2]]);
        expect(groups[0].rows.map(label)).toEqual(['Tähtivaeltaja 3 / 1988', 'Marvin the Lehti 1/1989', 'Tähtivaeltaja 2 / 1989']);
        expect(groups[1].rows.slice(2, 6).map(label)).toEqual(['Tähtivaeltaja 1 / 1991', 'Tähtivaeltaja 3 / 1991', 'Tähtivaeltaja 4 / 1991', 'Aikakone 2 / 1992']);
    });

    it('"suomivuosi" from an old URL sorts by year too', () => {
        expect(sortIssueRows(rows, 'suomivuosi').map(r => r.id)).toEqual(sortIssueRows(rows, 'alkuvuosi').map(r => r.id));
    });
});
