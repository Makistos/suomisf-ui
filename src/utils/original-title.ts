export const FINNISH = 7;

/** Whether to show the original title next to the Finnish one. A translation keeps
 * its original title even when the names match (Solaris); a Finnish original only
 * repeats its name, and a matching title with no language set is almost always one. */
export const showsOriginal = (orig: string | null | undefined, title: string | null | undefined,
    langId: number | null | undefined): boolean =>
    !!orig && (orig !== title || (langId != null && langId !== FINNISH));
