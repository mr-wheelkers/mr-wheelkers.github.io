---
toolSlug: daleq
title: daleq · run long commands for coding agents
eyebrow: A local job daemon for coding agents
why: true
diagram: diagrams/daleq-loop.njk
description: daleq runs builds, test suites, installs and other long or waiting commands for coding agents under watchdogs, and keeps their output and outcome on disk.
---

## What it is for

Coding agents hang on long commands. A build, a test suite or a dev server ties up the session, a
pause or a crash loses the result, and a process that never ends blocks the agent for good.

daleq is a small local daemon that runs those commands for the agent instead. It hands back a job
id at once, runs the command under watchdogs, and keeps every output and outcome on disk, so a long
build started before a pause still has its result afterwards.

## How it works

<ol class="steps">
  <li>The agent submits a command with <code>daleq_submit</code> (or <code>daleq submit</code> from a shell) and gets a job id back at once.</li>
  <li>The daemon queues the job and starts a supervisor for it. The supervisor runs detached, so restarting or crashing the daemon never kills a job.</li>
  <li>The supervisor runs the command in its own process group under watchdogs: a wall clock, a no-output limit, <code>fail_on</code>, and <code>ready_on</code> or a ready probe. A kill takes the whole process tree.</li>
  <li>Everything about the job lives in <code>jobs/&lt;id&gt;/</code>: <code>job.json</code>, <code>status.json</code> and <code>output.log</code>.</li>
  <li>The agent waits in bounded steps, or with the plugin is told in one line when the job ends or becomes ready. After a pause, the same submit attaches to the finished job instead of running it again.</li>
</ol>

[Why daleq](/daleq/why/), in four drawings: results that outlive the session, watchdogs for hangs, no second run on an unchanged tree, and one queue for the machine.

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
