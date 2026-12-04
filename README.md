# mr-wheelkers.github.io

Documentation for my public tools, mainly ones for working with coding agents:
<https://mr-wheelkers.github.io>.

Each tool's docs are rendered from its own repository at its **latest GitHub release**, so the
repository is the one place they are written. The site is built with [Eleventy](https://www.11ty.dev/)
and published by GitHub Actions (`.github/workflows/pages.yml`) on every push to `main`, once a day,
and when a tool repository sends a `release-published` dispatch.

## Run it locally

```sh
npm ci
npm run fetch-tools   # check out each tool at its latest release into _tools/
npm start             # http://localhost:8080
```

To preview docs you are still writing, point a tool at your working checkout instead:

```sh
TOOL_DALEQ_PATH=../claude-the-daleq npm start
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

In the repository settings, Pages → Build and deployment → Source must be **GitHub Actions**.
To rebuild the site as soon as a tool publishes a release, the tool's release workflow can send:

```sh
gh api repos/mr-wheelkers/mr-wheelkers.github.io/dispatches -f event_type=release-published
```

(with a token that may dispatch to this repository).

## Design

Design language from the skolesnyk.com canvas (green night direction). Spec and plan:
`docs/superpowers/`.
