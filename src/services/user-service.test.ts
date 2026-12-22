// @vitest-environment jsdom
import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { deleteApiContent, postApiContent, putApiContent } from './user-service';

const TOKEN = 'login-token-1';
const adapter = axios.defaults.adapter;
let logged: string[];

/** Every call fails as the real adapter would: with the request (headers, body) inside the error. */
const failWith = (status: number, data: unknown) => {
    axios.defaults.adapter = (config: InternalAxiosRequestConfig) => Promise.reject(new AxiosError('failed', 'ERR_BAD_REQUEST', config, {},
        { status, data, statusText: '', headers: {}, config } as AxiosResponse));
};

beforeEach(() => {
    localStorage.setItem('user', JSON.stringify({ access_token: TOKEN }));
    logged = [];
    vi.spyOn(console, 'log').mockImplementation((...args) => { logged.push(args.map(a => (typeof a === 'string' ? a : JSON.stringify(a))).join(' ')); });
});
afterEach(() => {
    axios.defaults.adapter = adapter;
    localStorage.clear();
    vi.restoreAllMocks();
});

const calls: [string, () => Promise<{ response: string; status: number }>][] = [
    ['POST', () => postApiContent('works/read', { note: 'my private note' }, null)],
    ['PUT', () => putApiContent('editions/owner', { note: 'my private note' }, null)],
    ['DELETE', () => deleteApiContent('works/1/read/2')],
];

describe('a failed call', () => {
    it.each(calls)('%s gives the status and the server\'s message, and neither it nor the log holds the login or the data sent', async (method, call) => {
        failWith(500, { msg: 'Tietokantavirhe.' });
        const failure = await call().catch(e => e);
        expect(failure.status).toBe(500);
        expect(failure.response).toContain('Tietokantavirhe.');
        expect(logged).toHaveLength(1);
        expect(logged[0]).toContain(`${method} `);
        expect(logged[0]).toContain('500 Tietokantavirhe.');
        for (const text of [failure.response, ...logged]) {
            expect(text).not.toContain(TOKEN);
            expect(text).not.toContain('private note');
        }
    });

    it.each(calls.slice(0, 2))('%s keeps the rest of the server\'s answer for the forms', async (_method, call) => {
        failWith(409, { msg: 'Valitse', suggestions: [1] });
        const failure = await call().catch(e => e);
        expect(JSON.parse(failure.response).data).toEqual({ msg: 'Valitse', suggestions: [1] });
    });

    it.each(calls.slice(0, 2))('%s without an answer has the status 0', async (_method, call) => {
        axios.defaults.adapter = config => Promise.reject(new AxiosError('Network Error', 'ERR_NETWORK', config, { status: 0 }));
        expect(await call().catch(e => e)).toEqual({ response: '{}', status: 0 });
        expect(logged.join()).not.toContain(TOKEN);
    });

    // the pages show a failed delete's response to the user as it is
    it('DELETE without a reason from the server gives an empty text', async () => {
        failWith(500, '<!doctype html><title>500</title>');
        expect(await deleteApiContent('works/1')).toEqual({ response: '', status: 500 });
        axios.defaults.adapter = config => Promise.reject(new AxiosError('Network Error', 'ERR_NETWORK', config, { status: 0 }));
        expect(await deleteApiContent('works/1')).toEqual({ response: '', status: 0 });
    });
});
