/** A TV set with antennas, for TV series (PrimeIcons 7 has none); drawn at PrimeIcons' line weight. */
export const TvIcon = ({ label = "Tv-sarja" }: { label?: string }) => (
    <svg className="sv-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={label}>
        <rect x="2" y="7" width="20" height="14" rx="2" />
        <path d="M8 2l4 5 4-5" />
    </svg>
);

/** A radio set with an antenna, for radio plays (PrimeIcons 7 has none); drawn like TvIcon. */
export const RadioIcon = () => (
    <svg className="sv-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="Kuunnelma">
        <rect x="2" y="9" width="20" height="12" rx="2" />
        <path d="M7 9l11-6" />
        <circle cx="16" cy="15" r="2.5" />
        <path d="M6 13h4M6 17h4" />
    </svg>
);

/** A page with text lines, for a short story's row where a work has its cover; decorative (the row says "novelli"). */
export const StoryIcon = () => (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d="M6 2h9l4 4v16H6z" />
        <path d="M15 2v4h4" />
        <path d="M9 11h7M9 14h7M9 17h5" />
    </svg>
);
