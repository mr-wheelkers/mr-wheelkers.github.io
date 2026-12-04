import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { loadTool } from "../lib/load-tool.js";

const fx = (name) => fileURLToPath(new URL(`./fixtures/${name}`, import.meta.url));
const entry = { slug: "t", repo: "o/t", name: "t", replace: { windows: "windows" }, groups: [{ title: "Start", pages: ["", "install"] }] };
const version = { ref: "v1.2.0", label: "v1.2.0" };
const load = (e = entry) => loadTool(e, fx("tool"), version);
const page = (tool, slug) => tool.pages.find((p) => p.slug === slug);

test("pages and urls", () => {
  assert.deepEqual(load().pages.map((p) => p.url), ["/t/docs/", "/t/docs/install/", "/t/docs/use/", "/t/docs/agents/", "/t/docs/windows/"]);
});

test("page fields", () => {
  const t = load();
  assert.equal(page(t, "").title, "T");
  assert.equal(page(t, "agents").title, "Agents");
  assert.equal(page(t, "agents").source, "docs/agents.md");
  assert.equal(page(t, "use").sourceUrl, "https://github.com/o/t/blob/v1.2.0/README.md");
  assert.deepEqual(page(t, "use").headings, [{ level: 3, text: "Verify gate", slug: "verify-gate" }]);
  assert.ok(!page(t, "agents").body.startsWith("# Agents"));
});

test("anchor to another section's H3", () => {
  const body = page(load(), "install").body;
  assert.ok(body.includes("](/t/docs/use/#verify-gate)"), body);
  assert.ok(body.includes("[Use](/t/docs/use/)"), body);
});

test("replaced section anchor", () => {
  assert.ok(page(load(), "install").body.includes("[w](/t/docs/windows/)"));
});

test("repo file, image, external link, fenced code", () => {
  const body = page(load(), "install").body;
  assert.ok(body.includes("](https://github.com/o/t/blob/v1.2.0/SECURITY.md)"));
  assert.ok(body.includes("](https://raw.githubusercontent.com/o/t/v1.2.0/img/a.png)"));
  assert.ok(body.includes("[x](https://example.com)"));
  assert.ok(body.includes('echo "[not](a-link.md)"'));
});

test("cross-file anchor", () => {
  assert.ok(page(load(), "agents").body.includes("[readme](/t/docs/install/)"));
});

test("local checkout links to main", () => {
  const t = loadTool(entry, fx("tool"), { ref: null, label: "local checkout" });
  assert.ok(page(t, "install").body.includes("/blob/main/SECURITY.md"));
});

test("collision throws", () => {
  assert.throws(() => loadTool({ slug: "c", repo: "o/c", groups: [] }, fx("collide"), version), /collision.*agents/);
});

test("ungrouped go to More", () => {
  const t = load({ ...entry, groups: [] });
  assert.equal(t.nav.length, 1);
  assert.equal(t.nav[0].title, "More");
  assert.equal(t.nav[0].pages.length, 5);
});

test("groups then More", () => {
  const t = load();
  assert.deepEqual(t.nav.map((g) => [g.title, g.pages.map((p) => p.slug)]), [["Start", ["", "install"]], ["More", ["use", "agents", "windows"]]]);
});

test("replace target missing keeps the README section", () => {
  const t = loadTool({ ...entry, replace: { windows: "windows", use: "no-such-doc" } }, fx("tool"), version);
  assert.ok(page(t, "use"), "use section kept");
  assert.ok(page(t, "install").body.includes("[Use](/t/docs/use/)"));
});
