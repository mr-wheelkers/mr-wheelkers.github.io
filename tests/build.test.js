import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { checkLinks } from "../scripts/check-links.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
function build(env) {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "site-"));
  const log = execFileSync("npx", ["@11ty/eleventy", `--output=${out}`, "--quiet"], {
    cwd: root,
    env: { ...process.env, TOOLS_JSON: "tests/fixtures/tools.json", ...env },
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  return { out, log, read: (f) => fs.readFileSync(path.join(out, f), "utf8"), has: (f) => fs.existsSync(path.join(out, f)) };
}

test("builds home, landing and docs from a local checkout", () => {
  const b = build({ TOOL_DALEQ_PATH: "tests/fixtures/tool" });
  for (const f of ["index.html", "daleq/index.html", "daleq/docs/index.html", "daleq/docs/use/index.html", "daleq/docs/agents/index.html", "daleq/docs/windows/index.html", ".nojekyll"])
    assert.ok(b.has(f), f);
  assert.ok(!b.has("daleq/docs/windows-readme/index.html"));
  const use = b.read("daleq/docs/use/index.html");
  assert.match(use, /id="verify-gate"/);
  assert.match(use, /aria-current="page"/);
  assert.match(use, /class="nav-why"><li><a href="\/daleq\/why\/">Why daleq</);
  assert.match(use, /<details class="docs-nav">/); // collapsed by default: narrow screens show content first
  assert.match(use, /local checkout/);
  assert.match(use, /View source on GitHub/);
  const install = b.read("daleq/docs/install/index.html");
  assert.match(install, /href="\/daleq\/docs\/use\/#verify-gate"/);
  assert.match(install, /class="language-sh"/);
  assert.match(install, /# not a heading/);
  assert.match(b.read("daleq/docs/agents/index.html"), /id="codex-cli"/);
  const home = b.read("index.html");
  assert.match(home, /Tools for working with coding agents/);
  assert.match(home, /Fixture tagline\./);
  assert.match(b.read("daleq/index.html"), /href="\/daleq\/docs\/install\/"/);
  const landing = b.read("daleq/index.html");
  assert.match(landing, /href="\/daleq\/why\/"/);
  assert.match(landing, /<svg viewBox="0 0 480 424"/); // the loop drawing beside the title
  const why = b.read("daleq/why/index.html");
  assert.equal((why.match(/<svg viewBox=/g) ?? []).length, 4);
  assert.match(why, /data-tool="daleq"/);
  for (const f of ["index.html", "daleq/index.html", "daleq/why/index.html", "daleq/docs/use/index.html"]) assert.ok(!b.read(f).includes("undefined"), f);
  assert.deepEqual(checkLinks(b.out), []);
});

test("simq gets a landing page with its diagram, docs and a home card", () => {
  const b = build({ TOOL_SIMQ_PATH: "tests/fixtures/tool" });
  for (const f of ["simq/index.html", "simq/docs/index.html", "simq/docs/install/index.html"]) assert.ok(b.has(f), f);
  const landing = b.read("simq/index.html");
  assert.match(landing, /data-tool="simq"/);
  assert.match(landing, /<title id="simq-t">/);
  assert.match(landing, /href="\/simq\/docs\/install\/"/);
  assert.match(b.read("index.html"), /data-tool="simq"/);
  assert.ok(!b.has("simq/why/index.html"), "simq has no why page");
  for (const f of ["index.html", "simq/index.html"]) assert.ok(!b.read(f).includes("undefined"), f);
});

test("a tool without a checkout is skipped, not broken", () => {
  const empty = fs.mkdtempSync(path.join(os.tmpdir(), "tools-"));
  const b = build({ TOOL_DALEQ_PATH: "", TOOLS_DIR: empty });
  assert.ok(b.has("index.html"));
  assert.ok(!b.has("daleq/index.html"));
  assert.ok(!b.has("daleq/docs/index.html"));
  assert.ok(!b.has("daleq/why/index.html"));
});
