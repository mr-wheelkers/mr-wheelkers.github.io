// Checks out each tool in tools.json at its latest GitHub release, into _tools/<slug>/.
// A tool with no release is skipped; any other failure stops the build.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { latestRelease } from "../lib/release.js";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const tools = JSON.parse(fs.readFileSync(path.join(root, process.env.TOOLS_JSON ?? "tools.json"), "utf8"));
const token = process.env.GITHUB_TOKEN || undefined;
const git = (args, cwd) => execFileSync("git", args, { cwd, stdio: ["ignore", "ignore", "inherit"] });

for (const t of tools) {
  const dir = path.join(root, "_tools", t.slug);
  fs.rmSync(dir, { recursive: true, force: true });
  const tag = await latestRelease(t.repo, { token });
  if (!tag) {
    console.warn(`skip ${t.slug}: no GitHub release`);
    continue;
  }
  fs.mkdirSync(path.dirname(dir), { recursive: true });
  git(["-c", "advice.detachedHead=false", "clone", "--quiet", "--depth", "1", "--branch", tag, "--filter=blob:none", "--sparse", `https://github.com/${t.repo}.git`, dir]);
  git(["sparse-checkout", "set", "--no-cone", "/README.md", "/docs/", "/LICENSE", "/SECURITY.md"], dir);
  fs.writeFileSync(path.join(dir, ".release"), `${tag}\n`);
  console.log(`${t.slug}: ${tag}`);
}
