import { Link } from "react-router-dom";

import { thumbUrl } from "@utils/cover-url";
import type { GalleryItem } from "../work/new/cover-gallery";
import type { AdaptationItem, AdaptationWork } from "./types";
import { AdaptationLineView } from "./adaptation-line";
import { StoryIcon } from "./tv-icon";
import type { Block, StoryBlock } from "./utils/adaptation-rows";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Opens the cover gallery at the image. */
export type OnCover = (imageSrc: string) => void;

/** A work's or series' cover opening the gallery; the grey box when there is none. A series cover's alt text is its name. */
const CoverOrPlaceholder = ({ title, cover, alt = "", onCover }:
    { title: string; cover: AdaptationWork["cover"] | undefined; alt?: string; onCover: OnCover }) =>
    cover ? (
        <button type="button" className="sv-cover-btn" aria-label={`Suurenna kansikuva: ${title}`} onClick={() => onCover(cover.image_src)}>
            <img className="sv-thumb" src={thumbUrl(cover)} alt={alt} loading="lazy" />
        </button>
    ) : <span className="sv-thumb sv-none" />;

const genreAbbrs = (w: Pick<AdaptationWork, "genres">) => [...new Set(w.genres.map(g => g.abbr))].join(", ");

/** "Kokoelmissa: Kauhun vuodenajat 1982, …": a story row's collections, each linked, with its year. */
const Collections = ({ story }: { story: StoryBlock["story"] }) => story.collections.length === 0 ? null : (
    <p className="sv-based sv-coll">Kokoelmissa:{" "}
        {story.collections.map((w, i) => (
            <span key={w.id}>{i > 0 && ", "}<Link to={`/works/${w.id}`}>{w.title}</Link>{w.pubyear ? ` ${w.pubyear}` : ""}</span>
        ))}
    </p>
);

/** The rows of these blocks: a work, a book series or a story with its adaptation lines (Sovitukset, a person's page). */
export const AdaptationBlocks = ({ blocks, onCover }: { blocks: Block[]; onCover: OnCover }) => (
    <>
        {blocks.map(b => b.kind === "story" ? (
            <div className="sv-work sv-story" key={`n${b.story.id}`}>
                <span className="sv-thumb sv-story-thumb" aria-hidden="true"><StoryIcon /></span>
                <div>
                    <div className="sv-wt"><Link to={`/shorts/${b.story.id}`}>{b.story.title}</Link>{" "}
                        <span className="sv-meta">{[b.story.pubyear, "novelli", genreAbbrs(b.story)].filter(Boolean).join(" · ")}</span></div>
                    <Collections story={b.story} />
                    {b.lines.map(l => <AdaptationLineView key={l.key} line={l} />)}
                </div>
            </div>
        ) : b.kind === "work" ? (
            <div className="sv-work" key={`w${b.work.id}`}>
                <CoverOrPlaceholder title={b.work.title} cover={b.work.cover} onCover={onCover} />
                <div>
                    <div className="sv-wt"><Link to={`/works/${b.work.id}`}>{b.work.title}</Link>{" "}
                        <span className="sv-meta">{[b.work.pubyear, genreAbbrs(b.work)].filter(Boolean).join(" · ")}</span></div>
                    {b.lines.map(l => <AdaptationLineView key={l.key} line={l} />)}
                </div>
            </div>
        ) : (
            <div className="sv-series" key={`s${b.series.id}-${b.lines[0].key}`}>
                <CoverOrPlaceholder title={b.series.name} cover={b.cover} alt={b.series.name} onCover={onCover} />
                <div>
                    <div className="sv-wt"><Link to={`/bookseries/${b.series.id}`}>{b.series.name}</Link>{" "}
                        <span className="sv-meta">{["kirjasarja", b.workCount === null ? "" : plural(b.workCount, "teos", "teosta"),
                            b.genres.join(", ")].filter(Boolean).join(" · ")}</span></div>
                    {b.lines.map(l => <AdaptationLineView key={l.key} line={l} />)}
                    {/* a series item is based on the series as a whole: only books sharing a film of their own are listed */}
                    {b.based.length > 0 && (
                        <p className="sv-based">Perustuu teoksiin:{" "}
                            {b.based.map((w, i) => (
                                <span key={w.id}>{i > 0 && ", "}<Link to={`/works/${w.id}`}>{w.title}</Link>{w.pubyear ? ` ${w.pubyear}` : ""}</span>
                            ))}
                        </p>
                    )}
                </div>
            </div>
        ))}
    </>
);

/** The gallery's covers: each work's and series' cover, in the items' order (a story has none). */
export const adaptationCovers = (items: AdaptationItem[]): GalleryItem[] => items.flatMap(w => {
    if (w.owner_kind === "story" || !w.cover) return [];
    const [id, caption] = w.owner_kind === "work" ? [w.id, w.title] : [-w.id, w.name];
    return [{ image: { id, image_src: w.cover.image_src, thumb_src: w.cover.thumb_src }, caption }];
});
