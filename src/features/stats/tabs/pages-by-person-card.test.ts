import { describe, expect, it } from 'vitest';
import { pagesRows } from './pages-by-person-card';

describe('pagesRows', () => {
    const rows = [
        { id: 1, name: 'A', alt_name: null, works: 10, pages: 3001 },
        { id: 2, name: 'B', alt_name: null, works: 3, pages: 1000 },
        { id: 3, name: 'C', alt_name: null, works: 5, pages: 1002 },
    ];
    it('keeps people with at least the minimum works and adds pages per work, rounded', () => {
        expect(pagesRows(rows, 5).map(r => [r.id, r.average])).toEqual([[1, 300], [3, 200]]);
        expect(pagesRows(rows, 1)).toHaveLength(3);
        expect(pagesRows(rows, 11)).toEqual([]);
    });
});
