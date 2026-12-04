# mr-wheelkers.github.io — documentation site for public tools

Date: 2026-12-04 · Status: for approval

## Intent

`https://mr-wheelkers.github.io` becomes the documentation site for Sviatoslav's **public** tools,
mainly the agentic ones (tools that work with Claude Code and other coding agents). Its readers are
people who might install a tool, or have installed one and need the docs. It uses the design
language of skolesnyk.com, so both sites read as the same person's work.

Why rebuild: the current site (hand-written HTML, merged 2026-11-20) presents five tools while only
one, daleq, is public. It marks even daleq as "Not public yet". Its daleq docs are hand copies of
the README, and they fell behind within two weeks (they predate 0.3.0 and the macOS launchd change).

## Goals

- One site that lists public tools only. Today that is **daleq**.
- Each tool's docs are rendered from the tool's own repository, so the repo is the single source
  of truth and the site never needs hand updates when the docs change.
- Looks like skolesnyk.com (see Look below), in dark and light themes.
- Adding a tool means adding one entry plus a short landing text, with no template work.

## Non-goals

- Pages for unreleased or private tools (drawingboard, imgcompare, godot-pilot, simq). They come
  back only when their repos go public.
- Non-agentic public repos (`mycloud-os5-folder-downloader`, forks). Left out.
- A blog, a contact form, analytics, or a custom domain.
- Docs versioning (showing several releases side by side).

## Anti-goals (failure even if it works)

- Docs on the site that disagree with the repo, the failure the rebuild exists to fix.
- A generic docs-theme look with green paint on it.
- Unreadable long text: the canvas's display sizes and effects are for a marketing page. A docs
  page must stay comfortable to read for 800 lines and have readable code blocks.

## Constraints

- Hosted on GitHub Pages from the `mr-wheelkers/mr-wheelkers.github.io` repo, published by a
  GitHub Actions workflow (Pages source switches from "branch main /" to "GitHub Actions").
- The tools' repos are public, so the workflow can check them out without secrets.
- The 2023 leftovers (`MOCK_DATA.json`, `10.5MB.pdf`, `1MB.pdf`, `800KB.pdf`, `book1–3.pdf`) and
  the current hand-written pages are removed. The user confirmed nothing needs those URLs.
- Pages must work without JavaScript. JS is only for the theme toggle and small enhancements.
- Accessible: visible focus, skip link, contrast AA in both themes, `prefers-reduced-motion` honoured.

## Approaches

1. **Hand-written HTML/CSS** (how the current site is built). No build, full control, but the docs
   are copies that drift. Rejected: drift is the problem being fixed.
2. **Small custom generator: Eleventy + a GitHub Action that pulls each tool's docs at build
   time.** Custom templates in the skolesnyk.com language. Costs a build pipeline and template
   work up front. **Chosen** (the user went with the recommendation).
3. **Off-the-shelf docs framework** (Starlight, VitePress) with colours and fonts swapped. Free
   search, sidebar and edit links, but still looks like the framework. Rejected: the look is the
   point of the request.

## Design

### Structure

```
/                         Home: one-line intro, a card per public tool
/<tool>/                  Tool landing: what it is, why, install in 3 lines, links into docs
/<tool>/docs/             Docs: the README, split into one page per H2 section
/<tool>/docs/<slug>/      … each section page
/<tool>/docs/<file>/      … each docs/*.md file as its own page (agents, plugins, pipelines, cluster, windows)
```

For daleq today: the README's 20 H2 sections plus 5 files in `docs/`.

### Content pipeline

- `tools.json` (in this repo) lists each public tool: `slug`, `repo`, `tagline`, `docs`
  order/grouping overrides (optional). There is no `ref` field: **the site always documents the
  tool's latest GitHub release** (decided by the user), because that is what the tool's installer
  hands out. At build time the workflow resolves it (`gh release view -R <repo> --json tagName`,
  or the REST `releases/latest` endpoint) and uses that tag as `ref`. A tool with no release yet is
  skipped with a build warning rather than rendered from a branch.
- The workflow checks out each tool repo at `ref` into `_tools/<slug>/` (sparse: `README.md`,
  `docs/`, `LICENSE`, `SECURITY.md`, images the markdown references).
- An Eleventy data step splits `README.md` at H2 headings into section pages, keeping the H1 intro
  plus the text before the first H2 as the docs index page. `docs/*.md` become pages by file name.
- Link rewriting: links between README sections and `docs/*.md` files become site links
  (`docs/agents.md` → `/daleq/docs/agents/`, `../README.md#use` → `/daleq/docs/use/`, in-README
  `#anchors` → the section page that holds that heading). Links to other repo files (`SECURITY.md`,
  source paths) go to the file on GitHub at the same `ref`. External links are untouched.
- Relative images are copied with the page. Code fences get syntax highlighting at build time
  (no client JS).
- Each docs page footer: "Docs for daleq `<tag>` (latest release) · View source on GitHub" linking
  to the file at that tag. The docs header shows the same version.
- Local preview may point at a working checkout instead (see Build and deploy); the footer then
  says "local checkout" so a preview is never mistaken for the published version.
- Landing page text (`/<tool>/`) is written by hand in this repo: it is presentation, not docs, and
  is short enough not to drift. It must not repeat install commands; it links to the Install section.

### Build and deploy

- `.github/workflows/pages.yml`: on push to `main`, on manual dispatch, on a daily schedule, and on
  `repository_dispatch` (type `release-published`) so a tool repo can trigger a rebuild when it
  publishes a release. Steps: checkout → resolve each tool's latest release → checkout tools at
  those tags → `npm ci` → `npx @11ty/eleventy` → `actions/upload-pages-artifact` →
  `actions/deploy-pages`.
- Sending `release-published` from daleq's release workflow is a follow-up in that repo, not part
  of this work; the daily schedule covers it until then (a new release shows within a day).
- Local: `npm start` runs Eleventy's dev server against a local checkout path
  (`TOOL_DALEQ_PATH=../claude-the-daleq npm start`) so docs can be previewed before pushing.

### Look (from the "skolesnyk.com — website design" canvas, green night direction)

Tokens, dark theme (default) / light theme:

| Token | Dark | Light |
|---|---|---|
| background | `#0e1813` | `#f3f5f0` |
| surface (code, cards) | `#0b120e` / `#050a07` | `#ffffff` |
| text | `#f1fbf3` | `#0f1a13` |
| text secondary | `#9fc3a9` | `#4c6354` |
| body text | `#cfe3d4` | `#3a5243` |
| accent (links, eyebrow) | `#6dff96` | `#08702f` |
| accent strong (buttons, glow) | `#3dff7a` on `#04140a` text | `#3dff7a` on `#04140a` text |
| code text | `#d6ffe0` | `#0f1a13` |

- Type: **Bricolage Grotesque** 800 for headings (tight negative tracking), **Instrument Sans**
  400/500/600 for text, system monospace for code. Loaded from Google Fonts with `display=swap`,
  as the canvas does.
- Carried over: the green eyebrow line above titles, big tight H1 on home and landing pages, inset
  pill tags (used for platform/status chips: "macOS · Linux · Windows", "Claude Code plugin"),
  glowing pill buttons, the faint film grain on the page background, 1200px page width, card
  hover lift from the Projects page, code blocks styled like the canvas `.code` (rounded, deep
  shadow).
- Not carried over: device mockups, parallax scenes, splash animation.
- Docs pages: a left sidebar (tool's section list, current page marked), a content column capped
  near 72ch, body 18px/1.6, H2 sized like the canvas `.doc h2` (24–30px) instead of display size,
  and an "On this page" list of H3s on wide screens. Sidebar collapses into a disclosure on narrow
  screens.
- Theme: follows `prefers-color-scheme`, with a toggle that is remembered in `localStorage`.

### Home page content

Eyebrow "Tools by Sviatoslav Kolesnyk", H1 along the lines of "Tools for working with coding
agents", one short paragraph, then a card per tool (name, tagline from `tools.json`, platform
pills, the release tag the docs were built from, links to Docs and GitHub). Footer links to
GitHub profile and skolesnyk.com (link added once that domain serves).

## Decided by the user

- Public tools only (today: daleq).
- Design language from the skolesnyk.com canvas.
- Approach 2 (Eleventy + Action pulling docs from tool repos).
- Drop the 2023 leftover files.
- The site documents each tool's latest GitHub release, resolved automatically at build time.

## Prerequisite outside this work

daleq's latest GitHub release is **v0.1.0** (`v0.2.0` is tagged without a release; `main` is at
0.3.0, untagged; the macOS launchd fix is on the unmerged `fix/macos-daemon-ownership` branch).
Until a newer release is published, the new site will show v0.1.0 docs, older than the current
hand-written pages. So: merge the launchd fix, tag and publish v0.3.0 in the daleq repo **before**
switching Pages over to the new site. The site can be built and previewed (locally, or as a
workflow run without deploy) before then.

## Calls made in this document (not discussed)

- Public non-agentic repos are left out.
- README split into one page per H2; `docs/*.md` as their own pages.
- Landing text per tool is hand-written; docs never are.
- Fonts from Google Fonts, as the canvas does.
- Dark theme by default when the system has no preference.
- No redirects from the old `/docs/<tool>/` URLs (nothing links to them).
- Switching the Pages source to "GitHub Actions" is a one-time settings step for the user.

## Left to the builder

- Exact Eleventy setup (version, plugins, markdown-it plugins for anchors and highlighting).
- Slugs for README sections (derived from headings; stable once published).
- Exact copy for home and the daleq landing page, within the tone of the existing site
  (plain, factual, no hype).
- Sidebar grouping of daleq's 25 pages (e.g. Getting started / Using daleq / Advanced / Project).
