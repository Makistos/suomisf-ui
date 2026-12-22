import { describe, expect, it } from 'vitest';

import { changesMessage, dirtyFieldNames, failSentence, saveErrorMessage } from './form-dialog-utils';

describe('dirtyFieldNames', () => {
    it('lists top-level fields with any change, also inside arrays and objects', () => {
        expect(dirtyFieldNames({ title: true, misc: false, tags: [undefined, { name: true }], contributions: [{ person: { name: false } }],
            language: { id: true } })).toEqual(['title', 'tags', 'language']);
        expect(dirtyFieldNames(undefined)).toEqual([]);
        expect(dirtyFieldNames({})).toEqual([]);
    });
});

describe('changesMessage', () => {
    it('names one field, several fields in Finnish, or none', () => {
        expect(changesMessage(['Muuta'])).toBe('Muutit kenttää Muuta. Jos suljet ikkunan, muutos katoaa.');
        expect(changesMessage(['Muuta', 'Asiasanat'])).toBe('Muutit kenttiä Muuta ja Asiasanat. Jos suljet ikkunan, muutokset katoavat.');
        expect(changesMessage(['Nimeke', 'Tekijät', 'Tekijät', 'Linkit'])).toBe('Muutit kenttiä Nimeke, Tekijät ja Linkit. Jos suljet ikkunan, muutokset katoavat.');
        expect(changesMessage([])).toBe('Jos suljet ikkunan, tallentamattomat muutokset katoavat.');
    });
});

describe('failSentence', () => {
    it('ends in one full stop whatever the message ends with', () => {
        expect(failSentence('Tietokantavirhe.')).toBe('Tietokantavirhe. Muutoksesi ovat yhä tässä ikkunassa; yritä uudelleen.');
        expect(failSentence('palvelin vastasi virheellä 500')).toBe('palvelin vastasi virheellä 500. Muutoksesi ovat yhä tässä ikkunassa; yritä uudelleen.');
        expect(failSentence(' Mitä?! ')).toBe('Mitä. Muutoksesi ovat yhä tässä ikkunassa; yritä uudelleen.');
    });
});

describe('saveErrorMessage', () => {
    it("uses the server's message, else the status, else the error's message", () => {
        expect(saveErrorMessage({ response: JSON.stringify({ data: { msg: 'Nimeke puuttuu' }, status: 400 }), status: 400 })).toBe('Nimeke puuttuu');
        expect(saveErrorMessage({ response: JSON.stringify({ data: 'Tietokantavirhe.', status: 500 }), status: 500 })).toBe('Tietokantavirhe.');
        expect(saveErrorMessage({ response: JSON.stringify({ data: '<!doctype html><title>500</title>', status: 500 }), status: 500 }))
            .toBe('palvelin vastasi virheellä 500');
        expect(saveErrorMessage({ response: 'not json', status: 502 })).toBe('palvelin vastasi virheellä 502');
        expect(saveErrorMessage({ response: '{}', status: 0 })).toBe('palvelimeen ei saatu yhteyttä');
        expect(saveErrorMessage(new Error('verkko katkesi'))).toBe('verkko katkesi');
        expect(saveErrorMessage(undefined)).toBe('tuntematon virhe');
    });

    it('says in Finnish that the login has expired, whether the answer is JSON or a plain text', () => {
        const expired = 'Kirjautuminen on vanhentunut. Kirjaudu uudelleen.';
        expect(saveErrorMessage({ response: JSON.stringify({ data: { msg: 'Token has expired' }, status: 401 }), status: 401 })).toBe(expired);
        expect(saveErrorMessage({ response: 'Token has expired', status: 401 })).toBe(expired);
    });
});
