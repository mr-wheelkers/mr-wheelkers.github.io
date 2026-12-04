// Fails when a built page links to a page or #heading on this site that does not exist.
// Usage: node scripts/check-links.mjs _site
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

function htmlFiles(dir, base = dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) return htmlFiles(f, base);
    return e.name.endsWith(".html") ? ["/" + path.relative(base, f).split(path.sep).join("/")] : [];
  });
}

function fileFor(dir, urlPath) {
  const p = decodeURI(urlPath);
  const f = p.endsWith("/") ? `${p}index.html` : p;
  return fs.existsSync(path.join(dir, f)) && fs.statSync(path.join(dir, f)).isFile() ? f : null;
}

export function checkLinks(dir) {
  const ids = new Map();
  const idsOf = (f) => {
    if (!ids.has(f)) ids.set(f, new Set([...fs.readFileSync(path.join(dir, f), "utf8").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
    return ids.get(f);
  };
  const problems = [];
  for (const page of htmlFiles(dir)) {
    const html = fs.readFileSync(path.join(dir, page), "utf8");
    for (const [, href] of html.matchAll(/<a\s[^>]*?href="([^"]*)"/g)) {
      if (!href.startsWith("#") && (!href.startsWith("/") || href.startsWith("//"))) continue;
      const [urlPath, frag] = href.split("#");
      const target = urlPath ? fileFor(dir, urlPath) : page;
      if (!target) problems.push(`${page} -> ${href}: no such page`);
      else if (frag && target.endsWith(".html") && !idsOf(target).has(decodeURIComponent(frag))) problems.push(`${page} -> ${href}: no such id`);
    }
  }
  return problems;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const problems = checkLinks(process.argv[2] ?? "_site");
  for (const p of problems) console.error(p);
  if (problems.length) {
    console.error(`${problems.length} broken internal link(s)`);
    process.exit(1);
  }
  console.log("internal links ok");
}
