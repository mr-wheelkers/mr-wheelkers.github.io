import fs from "node:fs";
import path from "node:path";
import { splitMarkdown, scanHeadings } from "./split-readme.js";
import { rewriteLinks } from "./rewrite-links.js";

const read = (f) => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");

// Everything after the document's first H1 line, and that title.
function stripTitle(md) {
  const h1 = scanHeadings(md).find((h) => h.level === 1);
  if (!h1) return { title: "", body: md.trim() };
  const lines = md.split("\n");
  return { title: h1.text, body: lines.slice(h1.line + 1).join("\n").trim() };
}

export function loadTool(entry, dir, version) {
  const { slug: tool, repo } = entry;
  const ref = version.ref ?? "main";
  const blobBase = `https://github.com/${repo}/blob/${ref}/`;
  const rawBase = `https://raw.githubusercontent.com/${repo}/${ref}/`;
  const base = `/${tool}/docs/`;
  const replace = entry.replace ?? {};

  const readme = splitMarkdown(read(path.join(dir, "README.md")));
  const docsDir = path.join(dir, "docs");
  const docFiles = fs.existsSync(docsDir)
    ? fs.readdirSync(docsDir).filter((f) => f.endsWith(".md")).sort()
    : [];

  const pages = [];
  const fileIndex = new Map([["README.md", base]]);
  const anchorIndex = new Map();
  const bySlug = new Map();
  const add = (p) => {
    if (bySlug.has(p.slug)) throw new Error(`${tool}: page slug collision "${p.slug}" (${bySlug.get(p.slug).source} and ${p.source})`);
    bySlug.set(p.slug, p);
    pages.push(p);
  };

  add({ slug: "", title: readme.title || entry.name || tool, url: base, raw: readme.intro, source: "README.md", headings: [] });
  const replaced = [];
  for (const s of readme.sections) {
    // A README section gives way to a docs page only when that page exists in this release.
    if (replace[s.slug] && docFiles.includes(`${replace[s.slug]}.md`)) {
      replaced.push(s);
      continue;
    }
    const url = `${base}${s.slug}/`;
    add({ slug: s.slug, title: s.title, url, raw: s.body, source: "README.md", headings: s.headings });
    anchorIndex.set(`README.md#${s.slug}`, url);
    for (const h of s.headings) anchorIndex.set(`README.md#${h.slug}`, `${url}#${h.slug}`);
  }
  for (const f of docFiles) {
    const slug = f.replace(/\.md$/, "");
    const source = `docs/${f}`;
    const url = `${base}${slug}/`;
    const { title, body } = stripTitle(read(path.join(docsDir, f)));
    const headings = scanHeadings(body).map(({ level, text, slug }) => ({ level, text, slug }));
    add({ slug, title: title || slug, url, raw: body, source, headings });
    fileIndex.set(source, url);
    for (const h of headings) anchorIndex.set(`${source}#${h.slug}`, `${url}#${h.slug}`);
  }
  for (const s of replaced) {
    const target = bySlug.get(replace[s.slug]);
    for (const a of s.anchors) anchorIndex.set(`README.md#${a}`, target.url);
  }

  for (const p of pages) {
    p.sourceUrl = blobBase + p.source;
    p.body = rewriteLinks(p.raw, { fromSource: p.source, anchorIndex, fileIndex, blobBase, rawBase });
    delete p.raw;
  }

  const used = new Set();
  const nav = [];
  for (const g of entry.groups ?? []) {
    const gp = g.pages.map((s) => bySlug.get(s)).filter(Boolean);
    gp.forEach((p) => used.add(p.slug));
    if (gp.length) nav.push({ title: g.title, pages: gp });
  }
  const rest = pages.filter((p) => !used.has(p.slug));
  if (rest.length) nav.push({ title: "More", pages: rest });

  return { ...entry, version, pages, nav };
}
