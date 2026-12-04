import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const css = fs.readFileSync(new URL("../src/assets/site.css", import.meta.url), "utf8");

// The block of custom properties after a `/* tokens:<name> */` marker.
function tokens(name) {
  const blocks = [...css.matchAll(new RegExp(`/\\* tokens:${name} \\*/[^{]*\\{([^}]*)\\}`, "g"))];
  assert.ok(blocks.length, `no tokens:${name} block`);
  return blocks.map((b) => Object.fromEntries([...b[1].matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2]])));
}

const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const pairs = [["ink", "paper"], ["muted", "paper"], ["ink", "panel"], ["muted", "panel"], ["ink", "plate"], ["ink", "code-bg"], ["term-ink", "term-bg"], ["term-muted", "term-bg"]];

for (const theme of ["dark", "light"]) {
  test(`${theme} theme meets AA`, () => {
    for (const t of tokens(theme)) {
      for (const [fg, bg] of pairs) {
        assert.ok(t[fg] && t[bg], `${theme}: missing --${fg} or --${bg}`);
        const r = ratio(t[fg], t[bg]);
        assert.ok(r >= 4.5, `${theme}: --${fg} ${t[fg]} on --${bg} ${t[bg]} is ${r.toFixed(2)}`);
      }
    }
  });
}

test("dark tokens agree in both places", () => {
  const [a, b] = tokens("dark");
  assert.deepEqual(a, b);
});
