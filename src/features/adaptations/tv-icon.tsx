/** A TV set with antennas, for TV series (PrimeIcons 7 has none); drawn at PrimeIcons' line weight. */
export const TvIcon = ({ label = "Tv-sarja" }: { label?: string }) => (
    <svg className="sv-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={label}>
        <rect x="2" y="7" width="20" height="14" rx="2" />
        <path d="M8 2l4 5 4-5" />
    </svg>
);
