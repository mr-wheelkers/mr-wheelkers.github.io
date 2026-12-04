import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { checkLinks } from "../scripts/check-links.mjs";

function site(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "links-"));
  for (const [f, html] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    fs.writeFileSync(path.join(dir, f), html);
  }
  return dir;
}

test("finds a missing page and a missing heading id", () => {
  const dir = site({
    "index.html": '<a href="/a/">a</a> <a href="/a/#there">ok</a> <a href="/a/#gone">x</a> <a href="/b/">y</a> <a href="https://example.com/">e</a> <a href="#top">t</a>',
    "a/index.html": '<h2 id="there">There</h2>',
  });
  assert.deepEqual(checkLinks(dir).sort(), ["/index.html -> /a/#gone: no such id", "/index.html -> /b/: no such page", "/index.html -> #top: no such id"].sort());
});

test("a clean site has no problems", () => {
  const dir = site({ "index.html": '<a href="/a/#h">a</a><p id="top"></p><a href="#top">t</a><link href="/assets/x.css">', "a/index.html": '<h3 id="h">H</h3>', "assets/x.css": "" });
  assert.deepEqual(checkLinks(dir), []);
});
