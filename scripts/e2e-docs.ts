// The E2E test descriptions in docs/e2e-tests/: one file per test, and a generated index.
//
//   npm run docs:e2e             index the descriptions and tell what is missing, left over or out of date
//   npm run docs:e2e new         also write an unfinished file for each test that has none
//   npm run docs:e2e accept FILE the file describes its test as it is now (after reading the changed test)
//
// scripts/e2e-docs.test.ts runs the same check in `npm test`.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { parseSync } from "vite";

const TESTS = "tests";
const DOCS = "docs/e2e-tests";
export const INDEX = `${DOCS}/README.md`;

/** A test as written in a spec; a test in a loop is one written test with several cases. */
export type E2eTest = { spec: string; group: string; title: string; role: string; loop: boolean; code: string };
/** A description file. `code`: the fingerprint of the test it was written for. */
export type TestDoc = {
    spec: string; group: string; title: string; page: string; role: string; data: string; checks: string; cases: string;
    code: string; aim: string; steps: string[];
};
export type DocFile = { path: string; text: string };

type Node = { type: string; start: number; end: number; [key: string]: unknown };
const isNode = (v: unknown): v is Node => typeof v === "object" && v !== null && typeof (v as Node).type === "string";
const children = (n: Node): Node[] => Object.values(n).flatMap(v => (Array.isArray(v) ? v : [v])).filter(isNode);

const ROLES: Record<string, string> = { adminPage: "admin", userPage: "user", page: "visitor" };
const TEST_CALLS = ["test", "test.only", "test.skip", "test.fixme"];

/** The spec's own names for `test`: import { test as base }. */
const testNames = (body: Node[]): string[] => body.filter(n => n.type === "ImportDeclaration").flatMap(n => n.specifiers as Node[])
    .filter(s => isNode(s.imported) && s.imported.name === "test").map(s => (s.local as Node).name as string);

/** "test", "test.describe": the called name. */
const callee = (n: Node): string => {
    if (n.type === "Identifier") return n.name as string;
    return n.type === "MemberExpression" ? `${callee(n.object as Node)}.${callee(n.property as Node)}` : "";
};

const titleOf = (n: Node | undefined, source: string): string | undefined =>
    n?.type === "Literal" && typeof n.value === "string" ? n.value
        : n?.type === "TemplateLiteral" ? source.slice(n.start + 1, n.end - 1) : undefined;

/** The page fixtures a test's function asks for, as the roles it runs in. */
const roleOf = (fn: Node): string => {
    const [first] = fn.params as Node[];
    const names = first?.type === "ObjectPattern" ? (first.properties as Node[]).map(p => isNode(p.key) ? p.key.name as string : "") : [];
    return Object.entries(ROLES).filter(([fixture]) => names.includes(fixture)).map(([, role]) => role).join(", ");
};

/** The tests of one spec, in order. */
export const readTests = (source: string, spec: string): E2eTest[] => {
    const { program, comments } = parseSync(spec, source);
    const names = testNames(program.body as unknown as Node[]);
    const top = new Map<string, Node>();
    for (const n of program.body as unknown as Node[]) {
        if (n.type === "VariableDeclaration") for (const d of n.declarations as Node[]) if (isNode(d.id) && d.id.type === "Identifier") top.set(d.id.name as string, d);
    }
    // the source without comments and layout: neither changes what a test does
    const plain = (n: Node) => {
        let text = "", at = n.start;
        for (const c of comments.filter(c => c.start >= n.start && c.end <= n.end)) {
            text += source.slice(at, c.start);
            at = c.end;
        }
        return (text + source.slice(at, n.end)).replace(/\s+/g, " ").replace(/ (?=[)}\];,])|(?<=[({[]) /g, "");
    };
    // what a loop goes through: the expression, and the spec's own list it names
    const listOf = (n: Node): string => {
        const used: string[] = [];
        const walk = (m: Node) => { if (m.type === "Identifier") used.push(m.name as string); children(m).forEach(walk); };
        walk(n);
        return [plain(n), ...used.flatMap(name => top.has(name) ? [plain(top.get(name)!)] : [])].join("\n");
    };
    const found: E2eTest[] = [];
    const walk = (n: Node, group: string[], loops: string[]) => {
        if (n.type === "CallExpression") {
            const called = callee(n.callee as Node).split(".");
            const name = [names.includes(called[0]) ? "test" : called[0], ...called.slice(1)].join(".");
            const args = n.arguments as Node[];
            const title = titleOf(args[0], source);
            const fn = args.findLast(a => a.type === "ArrowFunctionExpression" || a.type === "FunctionExpression");
            if (fn && title !== undefined && TEST_CALLS.includes(name)) {
                const code = createHash("sha256").update([...loops, plain(n)].join("\n")).digest("hex").slice(0, 8);
                found.push({ spec, group: group.join(" › "), title, role: roleOf(fn), loop: loops.length > 0, code });
                return;
            }
            if (fn && title !== undefined && name.startsWith("test.describe")) return walk(fn, [...group, title], loops);
        }
        const inner = n.type === "ForOfStatement" ? [...loops, listOf(n.right as Node)] : loops;
        children(n).forEach(c => walk(c, group, inner));
    };
    (program.body as unknown as Node[]).forEach(n => walk(n, [], []));
    return found;
};

const slug = (text: string) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** docs/e2e-tests/anon/search/enter-opens-the-results-page.md; long titles are cut at a word. */
export const docPath = ({ spec, title }: Pick<E2eTest, "spec" | "title">): string => {
    const name = slug(title);
    const short = name.length <= 70 ? name : name.slice(0, 71).replace(/-[^-]*$/, "");
    return `${DOCS}/${spec.replace(/^tests\//, "").replace(/\.spec\.ts$/, "")}/${short}.md`;
};

const FIELDS: [keyof TestDoc, string][] = [["spec", "Spec"], ["group", "Group"], ["page", "Page"], ["role", "Role"], ["data", "Data"],
    ["checks", "Checks"], ["cases", "Cases"], ["code", "Code"]];
const QUOTED = ["spec", "code"];

export const renderDoc = (d: TestDoc): string => [
    `# ${d.title}`, "",
    ...FIELDS.filter(([key]) => d[key] || !["group", "cases"].includes(key))
        .map(([key, label]) => `- **${label}:** ${QUOTED.includes(key) ? `\`${d[key]}\`` : d[key]}`.trimEnd()),
    "", `**Aim:** ${d.aim}`.trimEnd(), "", "**Steps:**", "", ...d.steps.map((s, i) => `${i + 1}. ${s}`), "",
].join("\n");

export const parseDoc = (text: string): TestDoc => {
    const field = (label: string) => new RegExp(`^- \\*\\*${label}:\\*\\* ?(.*)$`, "m").exec(text)?.[1].trim() ?? "";
    const d = Object.fromEntries(FIELDS.map(([key, label]) => [key, QUOTED.includes(key) ? field(label).replaceAll("`", "") : field(label)]));
    return {
        ...d, title: /^# (.*)$/m.exec(text)?.[1] ?? "", aim: /^\*\*Aim:\*\* ?(.*)$/m.exec(text)?.[1].trim() ?? "",
        steps: [...text.matchAll(/^\d+\. (.*)$/gm)].map(m => m[1]),
    } as TestDoc;
};

const keyOf = (t: Pick<E2eTest, "spec" | "group" | "title">) => [t.spec, t.group, t.title].filter(Boolean).join(" › ");

/** What is wrong with the descriptions, one line each; [] when each test has one, finished and of its present code. */
export const checkDocs = (tests: E2eTest[], files: DocFile[]): string[] => {
    const problems: string[] = [];
    const wanted = new Map(tests.map(t => [keyOf(t), t]));
    const seen = new Map<string, string>();
    for (const { path, text } of files) {
        const d = parseDoc(text);
        const test = wanted.get(keyOf(d));
        if (!test) { problems.push(`no such test: ${path} (delete or rename it)`); continue; }
        if (seen.has(keyOf(d))) { problems.push(`described twice: ${path}, ${seen.get(keyOf(d))}`); continue; }
        seen.set(keyOf(d), path);
        const missing = [...(["page", "data", "checks", "aim"] as const).filter(k => !d[k]), ...(d.steps.some(Boolean) ? [] : ["steps"]),
            ...(test.loop && !d.cases ? ["cases"] : [])];
        if (missing.length) problems.push(`unfinished (${missing.join(", ")}): ${path}`);
        else if (d.code !== test.code) problems.push(`test changed: ${path} (update it, then npm run docs:e2e accept ${path})`);
    }
    for (const [key, t] of wanted) if (!seen.has(key)) problems.push(`no description: ${key} (npm run docs:e2e new writes ${docPath(t)})`);
    return problems;
};

/** The index: every description by spec, for finding a test and for comparing what tests cover. */
export const indexOf = (files: DocFile[]): string => {
    const docs = files.map(f => ({ ...parseDoc(f.text), path: f.path }));
    const cell = (s: string) => s.replaceAll("|", "\\|");
    const lines = ["# E2E test descriptions", "",
        `${docs.length} tests, one file each: what the test is for, step by step. Generated by \`npm run docs:e2e\`; don't edit this file by hand.`, "",
        "Add, change or delete a test, and its description with it: `npm test` fails when they differ (see `scripts/e2e-docs.ts`).", ""];
    for (const spec of [...new Set(docs.map(d => d.spec))].sort()) {
        lines.push(`## ${spec.replace(/^tests\//, "")}`, "", "| Test | Page | Role | Checks |", "|---|---|---|---|");
        for (const d of docs.filter(x => x.spec === spec)) {
            lines.push(`| [${cell(d.title).replace(/([[\]])/g, "\\$1")}](${d.path.slice(DOCS.length + 1)}) | ${cell(d.page)} | ${d.role} | ${cell(d.checks)} |`);
        }
        lines.push("");
    }
    return lines.join("\n");
};

const filesUnder = (dir: string, end: string): string[] => !existsSync(dir) ? [] : readdirSync(dir, { recursive: true, encoding: "utf8" })
    .map(f => join(dir, f)).filter(f => f.endsWith(end)).sort();

export const repoTests = (): E2eTest[] => filesUnder(TESTS, ".spec.ts").flatMap(f => readTests(readFileSync(f, "utf8"), f));
export const repoDocs = (): DocFile[] => filesUnder(DOCS, ".md").filter(f => f !== INDEX).map(path => ({ path, text: readFileSync(path, "utf8") }));

const write = (path: string, text: string) => {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
};

const main = ([command, ...paths]: string[]) => {
    const tests = repoTests();
    if (command === "new") {
        const known = new Set(repoDocs().map(f => keyOf(parseDoc(f.text))));
        for (const t of tests.filter(t => !known.has(keyOf(t)))) {
            if (existsSync(docPath(t))) console.log(`${docPath(t)} is taken: name the new file yourself`);
            else write(docPath(t), renderDoc({ ...t, page: "", data: "", checks: "", cases: "", aim: "", steps: [""] }));
        }
    }
    if (command === "accept") {
        for (const path of paths) {
            const d = parseDoc(readFileSync(path, "utf8"));
            const test = tests.find(t => keyOf(t) === keyOf(d));
            if (test) write(path, renderDoc({ ...d, code: test.code }));
        }
    }
    write(INDEX, indexOf(repoDocs()));
    const problems = checkDocs(tests, repoDocs());
    console.log(problems.length ? problems.join("\n") : `${tests.length} E2E tests, each with an up-to-date description`);
    process.exitCode = problems.length ? 1 : 0;
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main(process.argv.slice(2));
