import { slugify } from "./slug.js";

const FENCE = /^ {0,3}(`{3,}|~{3,})/;

// For each line, whether it belongs to a fenced code block (fence lines included).
export function fenceMask(lines) {
  const mask = [];
  let open = null; // { char, len }
  for (const line of lines) {
    const m = line.match(FENCE);
    if (open) {
      mask.push(true);
      const close = line.match(/^ {0,3}(`{3,}|~{3,})\s*$/);
      if (close && close[1][0] === open.char && close[1].length >= open.len) open = null;
    } else if (m) {
      mask.push(true);
      open = { char: m[1][0], len: m[1].length };
    } else {
      mask.push(false);
    }
  }
  return mask;
}

const HEADING = /^(#{1,6})\s+(.*?)\s*#*\s*$/;

export function splitMarkdown(md) {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const mask = fenceMask(lines);
  const seen = new Map();
  let title = "";
  const intro = [];
  const sections = [];
  let cur = null;
  lines.forEach((line, i) => {
    const h = !mask[i] && line.match(HEADING);
    if (h && h[1].length === 1 && !title && !cur) {
      title = h[2];
      return;
    }
    if (h && h[1].length === 2) {
      const slug = slugify(h[2], seen);
      cur = { title: h[2], slug, body: [], anchors: [slug], headings: [] };
      sections.push(cur);
      return;
    }
    if (h && h[1].length >= 3) {
      const slug = slugify(h[2], seen);
      if (cur) {
        cur.anchors.push(slug);
        cur.headings.push({ level: h[1].length, text: h[2], slug });
      }
    }
    (cur ? cur.body : intro).push(line);
  });
  return {
    title,
    intro: intro.join("\n").trim(),
    sections: sections.map((s) => ({ ...s, body: s.body.join("\n").trim() })),
  };
}

// Every heading outside fenced code, with GitHub slugs (one seen map for the document).
export function scanHeadings(md) {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const mask = fenceMask(lines);
  const seen = new Map();
  const out = [];
  lines.forEach((line, i) => {
    const h = !mask[i] && line.match(HEADING);
    if (h) out.push({ level: h[1].length, text: h[2], slug: slugify(h[2], seen), line: i });
  });
  return out;
}
