import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const css = fs.readFileSync(new URL("../src/assets/site.css", import.meta.url), "utf8");

test("docs menu summary is hidden only where ::details-content can reveal the menu", () => {
  const supports = css.match(/@supports selector\(::details-content\)\s*\{([\s\S]*?)\n\}/);
  assert.ok(supports, "no @supports selector(::details-content) block");
  assert.match(supports[1], /\.docs-nav summary\s*\{\s*display:\s*none/);
  const outside = css.replace(supports[0], "");
  assert.doesNotMatch(outside, /\.docs-nav summary\s*\{\s*display:\s*none/);
});
