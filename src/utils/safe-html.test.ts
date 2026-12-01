// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { htmlToText, safeHtml } from './safe-html';

describe('safeHtml', () => {
    it('keeps formatting and ordinary links', () => {
        const html = '<p><strong>Lihavoitu</strong> ja <em>kursiivi</em>, '
            + '<a href="https://example.org/">linkki</a></p><ul><li>kohta</li></ul>';
        expect(safeHtml(html).__html).toBe(html);
    });

    it('removes scripts, event handlers and javascript: links', () => {
        const out = safeHtml('<p onclick="alert(1)">teksti</p><script>alert(2)</script>'
            + '<img src="x" onerror="alert(3)"><a href="javascript:alert(4)">linkki</a>').__html;
        expect(out).not.toMatch(/script|onclick|onerror|javascript:/i);
        expect(out).toContain('teksti');
    });

    it('treats missing values as empty', () => {
        expect(safeHtml(null).__html).toBe('');
        expect(safeHtml(undefined).__html).toBe('');
    });
});

describe('htmlToText', () => {
    afterEach(() => vi.restoreAllMocks());

    it('returns the text content of HTML', () => {
        expect(htmlToText('<p>Lyhyt <b>kuvaus</b></p>')).toBe('Lyhyt kuvaus');
        expect(htmlToText('Ei merkintöjä')).toBe('Ei merkintöjä');
    });

    it('parses outside the live page, so handlers like img onerror never run', () => {
        // An element made with document.createElement fetches <img> sources
        // even while detached, which fires onerror in the real browser.
        const create = vi.spyOn(document, 'createElement');
        expect(htmlToText('<img src="x" onerror="alert(1)">teksti')).toBe('teksti');
        expect(create).not.toHaveBeenCalled();
    });

    it('treats missing values as empty', () => {
        expect(htmlToText(null)).toBe('');
        expect(htmlToText(undefined)).toBe('');
    });
});
