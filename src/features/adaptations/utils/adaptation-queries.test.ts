import { describe, expect, it } from 'vitest';
import { QueryClient } from '@tanstack/react-query';
import { refreshAdaptationViews } from './adaptation-queries';

const KEYS = {
    listing: ['adaptations'],
    workLines: ['work', '5250', 'adaptations'],
    workEdit: ['work', '5252', 'adaptations', 'edit'],
    seriesLines: ['bookseries', '375', 'adaptations'],
    workPage: ['work', '5250'],
    other: ['tags'],
};

const stale = (client: QueryClient) => Object.fromEntries(Object.entries(KEYS).map(([name, key]) =>
    [name, client.getQueryState(key)?.isInvalidated ?? null]));

const seeded = () => {
    const client = new QueryClient();
    Object.values(KEYS).forEach(key => client.setQueryData(key, []));
    return client;
};

describe('refreshAdaptationViews', () => {
    it('after a series save: the listing and every work\'s and series\' adaptations, nothing else', async () => {
        const client = seeded();
        await refreshAdaptationViews(client);
        expect(stale(client)).toEqual({
            listing: true, workLines: true, workEdit: true, seriesLines: true, workPage: false, other: false,
        });
    });
});
