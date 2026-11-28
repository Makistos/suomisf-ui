import { describe, expect, it } from 'vitest';

import { accountPath, safeReturnPath } from './return-path';

describe('safeReturnPath', () => {
    it('keeps a path on this site with its query and hash', () => {
        expect(safeReturnPath('/works/12')).toBe('/works/12');
        expect(safeReturnPath('/search?q=lem&tyyppi=teokset#x')).toBe('/search?q=lem&tyyppi=teokset#x');
    });
    it('never leads off the site or back to an account page', () => {
        for (const bad of [null, undefined, '', 'works/1', '//evil.example', 'https://evil.example', '/\\evil.example', '/login', '/register?paluu=/x', '/reset-password']) {
            expect(safeReturnPath(bad)).toBe('/');
        }
    });
});

describe('accountPath', () => {
    it('adds the page to return to, unless it is the front page or an account page', () => {
        expect(accountPath('/login', '/works/12?x=1')).toBe('/login?paluu=%2Fworks%2F12%3Fx%3D1');
        expect(accountPath('/register', '/')).toBe('/register');
        expect(accountPath('/login', '/forgot-password')).toBe('/login');
    });
});
