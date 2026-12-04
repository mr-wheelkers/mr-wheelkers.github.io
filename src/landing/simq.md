---
toolSlug: simq
title: simq · a queue for iOS simulator tests
eyebrow: A test queue for iOS and watchOS simulators
diagram: diagrams/simq-queue.njk
description: simq queues iPhone, iPad and Apple Watch simulator test runs from any number of sessions and runs them one per simulator, with warm DerivedData, under timeouts, and hands back the result.
---

## What it is for

Several coding agents, scripts or people testing one iOS app on one Mac get in each other's way. Each
runs a cold `xcodebuild build test`, they fight over the same simulator, and a test that hangs blocks
the session for good.

simq is a broker and a pool of simulator workers that run those test runs instead. A session submits
from the project's folder and waits; the result comes back as pass/fail counts, the failing tests with
their messages, and an exit code.

## How it works

<ol class="steps">
  <li>A session runs <code>simq submit --wait</code> in an iOS or watchOS project. The broker puts the run in its queue on disk.</li>
  <li>A worker claims it. There is one worker per simulator, in pools of iPhone, iPad or Apple Watch simulators; a watchOS project goes to a watch pool on its own.</li>
  <li>The worker builds with <code>build-for-testing</code> into the project's warm DerivedData, and skips the build entirely when the source, Xcode and settings are unchanged.</li>
  <li>It runs <code>test-without-building</code> on its own simulator under timeouts, reads the result bundle and reports pass/fail counts, failing tests with messages, timings and artifact paths.</li>
  <li>The waiting session prints the result and exits 0 passed, 1 failed, 2 build failed, 3 timeout. A crashed worker's job is re-queued and a broken simulator is healed before the next run.</li>
</ol>

## What you get

- **No second build of an unchanged tree**: on a large app, 42 s of warm build or 307 s of cold build become
  nothing ([Benchmarks](/simq/docs/benchmarks/)).
- **One job per simulator**, served in order, with `--shards N` to split a big suite over several.
- **iPhone, iPad and Apple Watch** pools side by side on one Mac: `simq install --pool "watch:Apple Watch Series 11 (46mm):3"`
  adds three watch simulators ([pools](/simq/docs/use/#apple-watch-and-other-pools)).
- **Timeouts and self-healing**, so a hang or a crash ends with a result instead of a stuck session.
- **A Claude Code plugin**: a skill that steers the agent to simq, `/simq-setup` and `/simq-status`.

To start, see [Install](/simq/docs/install/).
