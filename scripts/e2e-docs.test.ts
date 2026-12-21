import { describe, expect, it } from "vitest";

import { checkDocs, docPath, indexOf, parseDoc, readTests, renderDoc, repoDocs, repoTests, INDEX, type TestDoc } from "./e2e-docs";
import { existsSync, readFileSync } from "node:fs";

const SPEC = "tests/anon/sample.spec.ts";
const source = `
import { test, expect } from '../fixtures/auth';
const PAGES = [['/faq', 'UKK'], ['/stats', 'Tilastot']];
test.describe('group', () => {
    test("a visitor's page opens", async ({ page }) => {
        await page.goto('/faq'); // the page
    });
});
for (const [path, heading] of PAGES) {
    test(\`\${path} has its heading\`, async ({ adminPage, page }) => { await page.goto(path); });
}
test.skip('later', async ({ userPage }) => {});
test.beforeEach(async () => {});
test.setTimeout(1000);
`;

const [opens, loop, later] = readTests(source, SPEC);
const doc = (t = opens, more: Partial<TestDoc> = {}): TestDoc => ({
    spec: t.spec, group: t.group, title: t.title, page: "`/faq`", role: "visitor", data: "none", checks: "heading", cases: "",
    code: t.code, aim: "The page opens.", steps: ["Open `/faq`.", "The heading is shown."], ...more,
});
const file = (d: TestDoc) => ({ path: docPath(d), text: renderDoc(d) });
const all = () => [file(doc()), file(doc(loop, { cases: "`/faq`, `/stats`" })), file(doc(later))];

describe("readTests", () => {
    it("finds each written test with its group, title and roles; hooks and settings are not tests", () => {
        expect(readTests(source, SPEC).map(t => [t.group, t.title, t.role, t.loop])).toEqual([
            ["group", "a visitor's page opens", "visitor", false],
            ["", "${path} has its heading", "admin, visitor", true],
            ["", "later", "user", false],
        ]);
    });

    it("finds tests written with `test` imported under another name", () => {
        const renamed = "import { test as base } from '../fixtures/guard';\nimport { test as authTest, expect } from '../fixtures/auth';\n"
            + "base('login', async ({ page }) => {});\nauthTest('logout', async ({ userPage }) => {});\nother('no', async () => {});";
        expect(readTests(renamed, SPEC).map(t => [t.title, t.role])).toEqual([["login", "visitor"], ["logout", "user"]]);
    });

    it("the fingerprint follows the code, not comments or layout", () => {
        const code = (s: string) => readTests(s, SPEC)[0].code;
        expect(code(source.replace("// the page", "").replace("        await", "  await"))).toBe(opens.code);
        expect(code(source.replace("goto('/faq')", "goto('/faq?a=1')"))).not.toBe(opens.code);
    });

    it("a looped test's fingerprint follows its list of cases", () => {
        const changed = readTests(source.replace("['/stats', 'Tilastot']", "['/tags', 'Asiasanat']"), SPEC);
        expect(changed[1].code).not.toBe(loop.code);
        expect(changed[0].code).toBe(opens.code);
    });
});

describe("description files", () => {
    it("have a readable path from the spec and the title", () => {
        expect(docPath(opens)).toBe("docs/e2e-tests/anon/sample/a-visitors-page-opens.md");
        expect(docPath({ spec: "tests/admin/x.spec.ts", title: "Näytä ääkköset: ${name} – ok" })).toBe("docs/e2e-tests/admin/x/nayta-aakkoset-name-ok.md");
    });

    it("read back as they were written", () => {
        const d = doc(loop, { cases: "`/faq`, `/stats`" });
        expect(parseDoc(renderDoc(d))).toEqual(d);
        expect(parseDoc(renderDoc(doc()))).toEqual(doc());
    });
});

describe("checkDocs", () => {
    const tests = [opens, loop, later];

    it("nothing to say when every test has an up-to-date file", () => {
        expect(checkDocs(tests, all())).toEqual([]);
    });

    it("tells about a test without a file, a file without a test and a changed test", () => {
        expect(checkDocs(tests, all().slice(1))).toEqual([expect.stringMatching(/no description: .*a visitor's page opens/)]);
        expect(checkDocs(tests.slice(1), all())).toEqual([expect.stringMatching(/no such test: .*a-visitors-page-opens\.md/)]);
        expect(checkDocs([{ ...opens, code: "00000000" }, loop, later], all())).toEqual([expect.stringMatching(/test changed: .*a-visitors-page-opens\.md/)]);
    });

    it("tells about two files for one test, an unfinished file and a loop without its cases", () => {
        const twice = [...all(), { path: "docs/e2e-tests/anon/sample/copy.md", text: renderDoc(doc()) }];
        expect(checkDocs(tests, twice)).toEqual([expect.stringMatching(/described twice/)]);
        const [first, second, third] = all();
        expect(checkDocs(tests, [file(doc(opens, { aim: "" })), second, third])).toEqual([expect.stringMatching(/unfinished \(aim\)/)]);
        expect(checkDocs(tests, [first, file(doc(loop)), third])).toEqual([expect.stringMatching(/unfinished \(cases\)/)]);
    });
});

// The upkeep rule: change, add or delete a test, and its description with it (CLAUDE.md, "E2E test descriptions").
describe("this repository's E2E tests", () => {
    it("each have an up-to-date description, and the index lists them", () => {
        expect(checkDocs(repoTests(), repoDocs())).toEqual([]);
        expect(existsSync(INDEX) && readFileSync(INDEX, "utf8")).toBe(indexOf(repoDocs()));
    });
});
