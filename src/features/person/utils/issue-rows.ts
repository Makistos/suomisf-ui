import type { Issue } from "../../issue";
import type { ImageType } from "../../../types/image";
import { typeSlug, type ListRow, type RowGroup, type Sort } from "./list-state";

/** An issue's cover as the gallery and the cover helpers take it. */
export type IssueCover = Pick<ImageType, "id" | "image_src">;

/** One issue in the person's Lehdet tab: the list filters work on its ListRow fields (magazine as the type). */
export type IssueRow = ListRow & { issue: Issue; cover: IssueCover | null };

export type IssueRole = { key: string; label: string; rows: IssueRow[] };

/**
 * The issue's cover. people/:id/issue-contributions sends it as image_src on the issue (no images list since the backend's
 * "Optimized result set for issue contributions"); other issue responses have the images list.
 */
export const issueCover = (issue: Issue): IssueCover | null => {
    if (issue.image_src) return { id: issue.id, image_src: issue.image_src };
    const first = issue.images?.[0];
    return first?.image_src ? { id: first.id, image_src: first.image_src } : null;
};

/** "Aikakone 2 / 1992" */
export const issueLabel = (issue: Issue) => `${issue.magazine.name} ${issue.cover_number ?? ""}`.trim();

const issueRow = (issue: Issue): IssueRow => ({
    id: issue.id, title: issueLabel(issue), origTitle: issue.title ?? "", origYear: null, firstYear: issue.year ?? null,
    type: issue.magazine.name, years: issue.year ? [issue.year] : [], series: null, issue, cover: issueCover(issue),
});

/** The person's issue roles (Kansikuva, Päätoimittaja…), largest first, each issue once per role. */
export const issueRoles = (issues: Issue[], personId: number): IssueRole[] => {
    const roles = new Map<string, IssueRole>();
    for (const issue of issues) {
        for (const c of issue.contributors ?? []) {
            if (c.person?.id !== personId || !c.role?.name) continue;
            const key = typeSlug(c.role.name);
            const role = roles.get(key) ?? { key, label: c.role.name, rows: [] };
            if (!role.rows.some(r => r.id === issue.id)) role.rows.push(issueRow(issue));
            roles.set(key, role);
        }
    }
    return [...roles.values()].sort((a, b) => b.rows.length - a.rows.length || a.label.localeCompare(b.label, "fi"));
};

const fi = (a: string, b: string) => a.localeCompare(b, "fi", { numeric: true });
const byMagazine = (a: IssueRow, b: IssueRow) => fi(a.issue.magazine.name, b.issue.magazine.name);
// empty years last
const byYear = (a: IssueRow, b: IssueRow) => (a.firstYear ?? Infinity) - (b.firstYear ?? Infinity);
// the number field, then the printed cover number ("Greenleaf", "44-45") with its digits compared as numbers
const byNumber = (a: IssueRow, b: IssueRow) =>
    (a.issue.number ?? 0) - (b.issue.number ?? 0) || fi(a.issue.cover_number ?? "", b.issue.cover_number ?? "");

/** Lehti ("nimi", the default): magazine, year, number. Vuosi (either year sort): year, magazine, number. */
export const sortIssueRows = (rows: IssueRow[], sort: Sort): IssueRow[] => [...rows].sort(sort === "nimi"
    ? (a, b) => byMagazine(a, b) || byYear(a, b) || byNumber(a, b)
    : (a, b) => byYear(a, b) || byMagazine(a, b) || byNumber(a, b));

/** Grouped by magazine (Lehti) or by decade (Vuosi), in the order of the sorted rows. */
export const groupIssueRows = (rows: IssueRow[], sort: Sort): RowGroup<IssueRow>[] => {
    const groups = new Map<string, IssueRow[]>();
    for (const r of rows) {
        const label = sort === "nimi" ? r.issue.magazine.name
            : r.firstYear ? `${Math.floor(r.firstYear / 10) * 10}-luku` : "Vuosi ei tiedossa";
        groups.set(label, [...(groups.get(label) ?? []), r]);
    }
    return [...groups.entries()].map(([label, rs]) => ({ label, rows: rs }));
};
