// Short stories and articles one a row (the tag page, the short story index): pure helpers, tested in story-rows-utils.test.ts.

export type Person = { id: number; name: string; alt_name?: string | null };
/** One story as GET /api/shortindex (and the tag page's GET /api/tags/:id) gives it. */
export interface StoryRowData {
    id: number;
    title: string;
    orig_title: string | null;
    pubyear: number | string | null;
    lang?: { id: number } | null;
    type?: { id: number; name: string } | null;
    genres?: { abbr: string; name: string }[];
    contributors?: { person: Person; role: { id: number } }[];
    editions?: { id: number; work?: { id: number; title: string; pubyear: number | string | null } | null }[];
    issues?: { id: number; cover_number: string | null; magazine?: { id?: number; name: string } | null }[];
    awarded?: boolean;
    matched_roles?: number[];
}

export const naturalName = (name: string) => (name.includes(", ") ? name.split(", ").reverse().join(" ") : name);
export const personName = (p: Person) => p.alt_name || naturalName(p.name);
const unique = (people: Person[]) => people.filter((p, i) => people.findIndex(q => q.id === p.id) === i);
export const byRole = (s: StoryRowData, role: number) => unique((s.contributors ?? []).filter(c => c.role?.id === role).map(c => c.person));

/** Where a story was published: each book once, then magazine issues; after max of them, how many more ("ja 3 muuta"). */
export const publishedIn = (s: StoryRowData, max?: number) => {
    const works = new Map<number, { id: number; title: string; pubyear: number | string | null }>();
    for (const e of s.editions ?? []) if (e.work && !works.has(e.work.id)) works.set(e.work.id, e.work);
    const all = [
        ...[...works.values()].map(w => ({ key: `w${w.id}`, to: `/works/${w.id}`, label: `${w.title}${w.pubyear ? ` (${w.pubyear})` : ""}` })),
        ...(s.issues ?? []).map(i => ({ key: `i${i.id}`, to: `/issues/${i.id}`, label: `${i.magazine?.name ?? ""} ${i.cover_number ?? ""}`.trim() })),
    ];
    const shown = max === undefined ? all : all.slice(0, max);
    return { shown, more: all.length - shown.length };
};

/** Whether a person is the one searched for: the name or alternative name, or a word of it, starts with the text. */
export const matchesPerson = (p: Person, query: string) => {
    const q = query.trim().toLocaleLowerCase("fi");
    if (!q) return false;
    return [p.name, p.alt_name ?? ""].some(n => {
        const name = n.toLocaleLowerCase("fi");
        return name.startsWith(q) || name.split(/[\s,-]+/).some(w => w.startsWith(q));
    });
};
