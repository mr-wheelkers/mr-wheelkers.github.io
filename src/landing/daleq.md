---
toolSlug: daleq
title: daleq · run long commands for coding agents
eyebrow: A local job daemon for coding agents
description: daleq runs builds, test suites, installs and other long or waiting commands for coding agents under watchdogs, and keeps their output and outcome on disk.
---

## What it is for

Coding agents hang on long commands. A build, a test suite or a dev server ties up the session, a
pause or a crash loses the result, and a process that never ends blocks the agent for good.

daleq is a small local daemon that runs those commands for the agent instead. It hands back a job
id at once, runs the command under watchdogs, and keeps every output and outcome on disk, so a long
build started before a pause still has its result afterwards.

## What you get

- **Watchdogs**: a wall-clock limit, a no-output limit, a pattern that fails a job early, and a
  pattern or probe that marks a server ready. A kill takes the whole process tree.
- **Results that survive**: resubmitting the same command on an unchanged tree reuses the earlier
  result instead of running it again. Jobs are kept for 7 days.
- **MCP tools and a hook for Claude Code**: the hook turns away commands that never end or only
  wait, and points the agent to daleq instead.
- **A CLI and a live panel** (`daleq top`) for people.

The [docs](/daleq/docs/) compare it with Claude Code's own background tasks and say what it stores.
To start, see [Install](/daleq/docs/install/).
