# mr-wheelkers.github.io

Documentation for my public tools, mainly ones for working with coding agents:
<https://mr-wheelkers.github.io>.

Each tool's docs are rendered from its own repository at its **latest GitHub release**, so the
repository is the one place they are written. The site is built with [Eleventy](https://www.11ty.dev/)
and published by GitHub Actions (`.github/workflows/pages.yml`) on every push to `main`, once a day,
and when a tool repository sends a `release-published` dispatch. Pull requests run the same tests, build and link check without deploying.

## Run it locally

```sh
npm ci
npm run fetch-tools   # check out each tool at its latest release into _tools/
npm start             # http://localhost:8080
```

To preview docs you are still writing, point a tool at your working checkout instead (any path):

```sh
TOOL_DALEQ_PATH=../daleq npm start
```

Pages built that way say "local checkout" instead of a version.

`npm test` runs the unit tests and a build against fixtures.

## Add a tool

1. Add an entry to `tools.json`: `slug`, `repo`, `name`, `tagline`, `platforms`, `kind`, and
   optionally `groups` (sidebar sections, by page slug) and `replace` (README sections that a
   `docs/*.md` page supersedes).
2. Add a landing page at `src/landing/<slug>.md` with `toolSlug: <slug>` in its front matter.

The README is split into one page per `##` section; every `docs/*.md` file becomes a page too.
A tool with no GitHub release is left out.

## Publishing setup

**Switch the Pages source before merging this site to `main`.** In the repository settings,
Pages → Build and deployment → Source must be **GitHub Actions**. While it is still "Deploy from a
branch", a push to `main` makes GitHub publish the repository itself with Jekyll: the README as the
home page, the design notes under `docs/`, and the source files.

Order for the first rollout:

1. Publish the tool releases the site should show (the site documents each tool's latest release).
2. Switch the Pages source to GitHub Actions.
3. Merge to `main`; the workflow builds, checks every internal link and `#heading`, and deploys.

The build fails, and the live site stays as it was, if a tool's docs have a broken internal link or
the GitHub API cannot be reached.

### Keeping the docs current

The workflow also runs once a day, but **GitHub turns off scheduled workflows in a public
repository after 60 days without activity** in it. So the dependable trigger is the tool's own
release: its release workflow should send

```sh
gh api repos/mr-wheelkers/mr-wheelkers.github.io/dispatches -f event_type=release-published
```

with a token allowed to dispatch to this repository. Until a tool does that, re-enable the
schedule in the Actions tab when GitHub disables it, or run the workflow by hand after a release.

## Design

Design language from the skolesnyk.com canvas (green night direction). Spec and plan:
`docs/superpowers/`.
