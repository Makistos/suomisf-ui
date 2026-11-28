import { ReactNode } from "react";

/** A term and its short definition, shown as a definition list. */
type Term = [string, string];
export interface FaqEntry { id: string; question: string; answer: ReactNode; terms?: Term[]; after?: ReactNode }

const ext = (href: string, text: string) => <a href={href} target="_blank" rel="noopener noreferrer">{text}</a>;

/**
 * Tietoja sivustosta (misc.md 5–6), one list for the questions, the anchors (/faq#laitos) and the answers. The first answer is new
 * (decided); the rest are today's texts, with the term pairs as definitions.
 */
export const FAQ_ENTRIES: FaqEntry[] = [
    {
        id: "sivusto", question: "Mikä tämä sivusto on?",
        answer: <p>Suomenkielisen spekulatiivisen fiktion bibliografia. Tavoitteena on luetteloida kaikki suomeksi julkaistu tieteis-,
            fantasia- ja kauhukirjallisuus sekä tiedot suomalaisista SF-fanzineista: kirjat painoksineen, novellit, lehdet, henkilöt,
            sarjat ja palkinnot.</p>,
    },
    {
        id: "lahteet", question: "Mistä sivuston tiedot tulevat?",
        answer: <>
            <p>Suurin osa kirjoista tulee alkuperäisestä kirjaluettelosta. Sen tietoja on laajennettu ja uudet kirjat lisätty käyttäen
                hyväksi omia kokoelmia sekä erityisesti {ext("https://kansalliskirjasto.finna.fi/", "Kansalliskirjastoa")} (perustiedot
                kuten ISBN), {ext("https://www.risingshadow.fi/", "Risingshadow'ta")} (teosten kuvaukset)
                ja {ext("https://www.kirjasampo.fi/fi", "Kirjasampoa")} (asiasanat). Näiden lisäksi lukuisia muita lähteitä on käytetty
                tarpeen mukaan.</p>
            <p>Kansikuvat löytyvät pääasiassa eri sivustoilta, kuten Antikvaarista, Kansalliskirjastosta (uudempien kirjojen osalta) ja
                Risingshadow'sta. Runsaasti kuvia on myös skannattu itse omista kirjoista.</p>
            <p>Henkilöiden kuvat on haettu Wikipedia-, Wikimedia Commons- ja Wikidata-sivustoilta. Kuvina käytetään vain sellaisia, joiden
                lisenssi sallii uudelleenkäytön. Lisenssin ja kuvan ottajan saa näkyviin viemällä kursorin kuvan päälle.</p>
        </>,
    },
    {
        id: "virheet", question: "Sivustolla on virhe tai puutteita!",
        answer: <>
            <p>Ihan varmasti. Pyrimme mahdollisimman suureen tarkkuuteen, mutta ellemme itse omista tiettyä kirjaa, olemme muiden kokoamien
                tietojen varassa. Jopa Kansalliskirjaston tiedoissa on virheitä (muista lähteistä puhumattakaan), ja sieltä puuttuu
                runsaasti painoksia. Kansikuvien osalta voimme skannata omat teoksemme, muuten olemme internetin tarjoamien kuvien varassa.</p>
            <p>Sekä sivuston toiminnallisista että sisällöllisistä virheistä voi ilmoittaa sähköpostilla osoitteeseen yp (at) sf-bibliografia.fi.</p>
        </>,
    },
    {
        id: "sidonta", question: "Mitä eroa on sidotulla ja nidotulla kirjalla?",
        answer: <p>Termit viittaavat kirjan sidontatapaan, mutta yleisesti ottaen ne tarkoittavat:</p>,
        terms: [["Sidottu", "Kovakantinen kirja."], ["Nidottu", "Pehmytkantinen kirja."]],
    },
    {
        id: "kannet", question: "Mitä ovat ylivetokansi ja kansipaperi?",
        answer: null,
        terms: [
            ["Ylivetokansi", "Kovakantisen kirjan kanteen painettu kuva. Pehmytkantisissa tämä on niin yleistä, ettei sitä mainita erikseen."],
            ["Kansipaperi", "Useimmiten kovakantiseen kirjaan lisätty erillinen, irrallinen suojakansi."],
        ],
        after: <p>Näiden tietojen osalta sivusto on varsin puutteellinen, koska tietoja ei ole aina tarjolla.</p>,
    },
    {
        id: "laitos", question: "Mitä eroa on laitoksella ja painoksella?",
        answer: null,
        terms: [
            ["Painos", "Perinteisesti yksi kerralla painettu sarja kirjoja."],
            ["Laitos", "Uusi laitos syntyy, kun teoksen sisältö muuttuu: tyypillisesti vaihtunut kustantaja tai kääntäjä tai lisätty kuvitus."],
        ],
        after: <>
            <p>Käytännössä asia ei ole aina yhtä yksinkertainen, ja jopa jossain määrin toisistaan poikkeavia kirjoja merkitään samaan
                painokseen. Kustantajat jättävät yhä useammin painostiedon pois kirjoista, joten painoksen numeroa joudutaan usein
                arvaamaan. Eri kustantajat ovat myös numeroineet laitosten painokset eri tavoin: toisinaan laitoksen ensimmäinen painos on
                numeroitu ensimmäiseksi, toisinaan on jatkettu edellisen painoksen numeroista.</p>
            <p>Laitokselle ei ole varsinaista määritelmää; tämä sivusto noudattaa samaa sääntöä kuin kustantajat yleensä. Kirjoissa olevia
                laitos- ja painostietoja noudatetaan aina, Kansalliskirjaston painostietoja lähes aina.</p>
        </>,
    },
    {
        id: "tekniikka", question: "Millä sivusto on tehty?",
        answer: <>
            <p>Käyttöliittymä on tehty TypeScriptillä {ext("https://react.dev/", "React")}-ympäristöön, komponenttikirjastona
                on {ext("https://primereact.org/", "PrimeReact")}. Taustajärjestelmä on tehty
                Pythonilla {ext("https://flask.palletsprojects.com/", "Flask")}-ympäristöön.
                Ikonit ovat {ext("https://www.iconarchive.com/", "IconArchive")}-palvelusta.</p>
            <p>Kaikki koodi on vapaata: {ext("https://github.com/Makistos/suomisf-ui", "käyttöliittymä")} ja
                {" "}{ext("https://github.com/Makistos/suomisf", "taustajärjestelmä")} ovat GitHubissa.</p>
        </>,
    },
];
