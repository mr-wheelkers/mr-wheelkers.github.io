// GitHub-compatible heading slugs, so links written for the README on GitHub keep working here.
export function slugify(text, seen) {
  let s = String(text)
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1") // links and images: keep the text
    .replace(/<[^>]+>/g, "")                     // inline HTML tags
    .replace(/[`*]/g, "")                        // code and emphasis markers
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/\s/g, "-");
  if (!seen) return s;
  const n = seen.get(s);
  if (n === undefined) {
    seen.set(s, 0);
    return s;
  }
  seen.set(s, n + 1);
  return `${s}-${n + 1}`;
}
