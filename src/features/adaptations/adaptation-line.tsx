import { Link } from "react-router-dom";

import type { AdaptationLine, AdaptationVia } from "./types";
import { ownerPath, VIA_WORDS } from "./owner";
import { adaptationLineText } from "./utils/adaptation-rows";
import { RadioIcon, TvIcon } from "./tv-icon";

export const LINK_LABEL = {
    tmdb: "TMDb", wikipedia: "Wikipedia", wikidata: "Wikidata", imdb: "IMDb", elonet: "Elonet", archive: "Internet Archive",
} as const;

const Icon = ({ line }: { line: AdaptationLine }) => {
    if (line.kind === "tv") return <TvIcon />;
    if (line.kind === "ep") return <TvIcon label="Tv-jakso" />;
    if (line.kind === "rad") return <RadioIcon />;
    if (line.kind === "film") return <i className="pi pi-video sv-icon" role="img" aria-label="Elokuva" />;
    return <i className="pi pi-question-circle sv-icon" role="img" aria-label="Ei tietoja" />;
};

/** "Kirjasarjan sovitus: Siilon saaga" under a work's line that comes from its series (a story: "Novellista: …"). */
const ViaNote = ({ via }: { via: AdaptationVia }) => (
    <span className="sv-via">{VIA_WORDS[via.kind].note} <Link to={`/${ownerPath(via)}`}>{via.name}</Link></span>
);

/**
 * One adaptation: icon, "Dyyni (Dune) · David Lynch · 1984" (a series: its channels and years), and its outside links.
 * An IMDb link matching nothing and a link not read yet say so instead of the details.
 */
export const AdaptationLineView = ({ line }: { line: AdaptationLine }) => {
    const text = adaptationLineText(line);
    return (
        <div className="sv-line">
            <Icon line={line} />
            <span className={line.read ? "sv-lt" : "sv-lt sv-none"}>{text}</span>
            <span className="sv-links">
                {line.links.map(l => (
                    <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer">{LINK_LABEL[l.source]}</a>
                ))}
            </span>
            {line.via && <ViaNote via={line.via} />}
        </div>
    );
};
