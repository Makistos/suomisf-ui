/** The credit TMDb's terms ask for wherever its data is shown, with its own logo (public/tmdb-logo.svg). */
export const TmdbCredit = ({ short = false }: { short?: boolean }) => (
    <p className="sv-credit">
        <img src="/tmdb-logo.svg" alt="TMDb" height={11} />
        {short
            ? <span>Tiedot: The Movie Database (TMDb).</span>
            : <span>Elokuvien ja sarjojen tiedot: The Movie Database (TMDb). Tämä palvelu käyttää TMDb:n rajapintaa, mutta TMDb ei ole hyväksynyt tai sertifioinut sitä.</span>}
    </p>
);
