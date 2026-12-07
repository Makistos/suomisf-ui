// @vitest-environment node
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

// The site's buttons are the theme's primary indigo. PrimeReact's secondary is pink with dark text in mdc-light-indigo,
// which the owner called off-standard (2026-12-07). New code doesn't use it; the files below still do and are changed
// only when the owner names them.
const LEFT = new Set([
    "components/link-panel.tsx",
    "features/award/components/award-panel.tsx",
    "features/feedback/feedback-dialog.tsx",
    "features/feedback/my-feedback-page.tsx",
    "features/suggestion/routes/suggestion-page.tsx",
]);

const root = join(__dirname, "..");
const files = (dir: string): string[] => readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : path.endsWith(".tsx") ? [path] : [];
});
const pink = /severity=["{][^}]*?["']secondary["']|severity="secondary"|p-button-secondary/;

describe("button colours", () => {
    it("no new pink (secondary) buttons", () => {
        const found = files(root).map(f => relative(root, f)).filter(f => pink.test(readFileSync(join(root, f), "utf8")));
        expect(found.filter(f => !LEFT.has(f)), "use the default (primary) button, outlined or text").toEqual([]);
    });

    it("the list of what is left stays current", () => {
        for (const f of LEFT) expect(pink.test(readFileSync(join(root, f), "utf8")), `${f} has no pink button: remove it from LEFT`).toBe(true);
    });
});
