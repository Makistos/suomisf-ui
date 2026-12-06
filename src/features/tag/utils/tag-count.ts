import { SfTag } from '@features/tag/types';

// A tag's use count: articles, stories, works and book series together.
export const tagCount = (tag: SfTag): number =>
    (tag.articlecount ?? 0) + (tag.storycount ?? 0) + (tag.workcount ?? 0) + (tag.seriescount ?? 0);
