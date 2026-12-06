import { describe, expect, it } from 'vitest';

import { SfTag } from '@features/tag/types';
import { tagCount } from './tag-count';

const tag = (counts: Partial<SfTag>) => ({ id: 1, name: 't', ...counts }) as SfTag;

describe('tagCount', () => {
    it('adds articles, stories, works and series', () => {
        expect(tagCount(tag({ articlecount: 1, storycount: 2, workcount: 3, seriescount: 4 }))).toBe(10);
    });
    it('counts a series-only tag', () => {
        expect(tagCount(tag({ seriescount: 2 }))).toBe(2);
    });
    it('is 0 when no counts are given', () => {
        expect(tagCount(tag({}))).toBe(0);
    });
});
