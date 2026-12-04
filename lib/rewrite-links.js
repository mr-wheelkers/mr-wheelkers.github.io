import path from "node:path";
import { fenceMask } from "./split-readme.js";

const INLINE = /(!?)\[((?:[^\][]|\[[^\]]*\])*)\]\(\s*<?([^)\s>]*)>?(\s+"[^"]*")?\s*\)/g;
const REFDEF = /^(\s{0,3}\[[^\]]+\]:\s*)(\S+)(.*)$/;
const SCHEME = /^[a-z][a-z0-9+.-]*:/i;

export function resolveTarget(target, isImage, ctx) {
  if (!target || SCHEME.test(target) || target.startsWith("/") || target.startsWith("//")) return target;
  const hash = target.indexOf("#");
  const rel = hash === -1 ? target : target.slice(0, hash);
  const frag = hash === -1 ? "" : target.slice(hash + 1);
  const file = rel ? path.posix.normalize(path.posix.join(path.posix.dirname(ctx.fromSource), rel)) : ctx.fromSource;
  if (isImage) return ctx.rawBase + file;
  if (ctx.fileIndex.has(file)) {
    if (!frag) return ctx.fileIndex.get(file);
    return ctx.anchorIndex.get(`${file}#${frag}`) ?? `${ctx.fileIndex.get(file)}#${frag}`;
  }
  if (file.startsWith("..")) return target; // outside the repo: leave as written
  return ctx.blobBase + file + (frag ? `#${frag}` : "");
}

export function rewriteLinks(md, ctx) {
  const lines = md.split("\n");
  const mask = fenceMask(lines);
  return lines
    .map((line, i) => {
      if (mask[i]) return line;
      const ref = line.match(REFDEF);
      if (ref) return ref[1] + resolveTarget(ref[2], false, ctx) + ref[3];
      // leave inline code spans alone
      return line
        .split(/(`+[^`]*`+)/)
        .map((part, j) =>
          j % 2 ? part : part.replace(INLINE, (all, bang, text, target, title = "") =>
            `${bang}[${text}](${resolveTarget(target, Boolean(bang), ctx)}${title})`),
        )
        .join("");
    })
    .join("\n");
}
