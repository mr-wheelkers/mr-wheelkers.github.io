import { test } from "node:test";
import assert from "node:assert/strict";
import { splitMarkdown } from "../lib/split-readme.js";

test("splits at H2", () => {
  const r = splitMarkdown("# T\n\nintro\n\n## A\n\na\n\n### A1\n\n## B\n\nb");
  assert.equal(r.title, "T");
  assert.equal(r.intro, "intro");
  assert.deepEqual(r.sections.map((s) => s.title), ["A", "B"]);
  assert.deepEqual(r.sections[0].anchors, ["a", "a1"]);
  assert.ok(!r.sections[0].body.includes("## A\n"));
});

test("ignores headings inside fences", () => {
  const md = "# T\n\n## A\n\n```toml\n# ~/.codex/config.toml\n## not a section\n```\n\nafter";
  const r = splitMarkdown(md);
  assert.equal(r.sections.length, 1);
  assert.deepEqual(r.sections[0].anchors, ["a"]);
  assert.ok(r.sections[0].body.includes("after"));
});

test("no H2", () => {
  assert.deepEqual(splitMarkdown("# T\n\nonly intro").sections, []);
});
