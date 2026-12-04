import fs from "node:fs";
import path from "node:path";
import { loadTool } from "../../lib/load-tool.js";

// Each public tool, loaded from a local checkout (TOOL_<SLUG>_PATH) or from _tools/<slug>
// as scripts/fetch-tools.mjs left it at the latest release. Missing tools are left out.
export default function () {
  const entries = JSON.parse(fs.readFileSync(process.env.TOOLS_JSON ?? "tools.json", "utf8"));
  const toolsDir = process.env.TOOLS_DIR || "_tools";
  const out = [];
  for (const e of entries) {
    const local = process.env[`TOOL_${e.slug.toUpperCase().replace(/-/g, "_")}_PATH`];
    if (local) {
      out.push(loadTool(e, path.resolve(local), { ref: null, label: "local checkout" }));
      continue;
    }
    const dir = path.resolve(toolsDir, e.slug);
    const marker = path.join(dir, ".release");
    if (!fs.existsSync(marker)) {
      console.warn(`[tools] ${e.slug}: no checkout (run npm run fetch-tools), left out`);
      continue;
    }
    const tag = fs.readFileSync(marker, "utf8").trim();
    out.push(loadTool(e, dir, { ref: tag, label: tag }));
  }
  return out;
}
