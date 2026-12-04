import { test } from "node:test";
import assert from "node:assert/strict";
import { slugify } from "../lib/slug.js";

test("github-style slugs", () => {
  assert.equal(slugify("daleq or Claude Code's own background tasks"), "daleq-or-claude-codes-own-background-tasks");
  assert.equal(slugify("What it stores, and privacy"), "what-it-stores-and-privacy");
  assert.equal(slugify("Plugins: device pools and leases"), "plugins-device-pools-and-leases");
  assert.equal(slugify("`daleq doctor`"), "daleq-doctor");
});

test("repeats get a counter with a shared seen map", () => {
  const seen = new Map();
  assert.equal(slugify("Use", seen), "use");
  assert.equal(slugify("Use", seen), "use-1");
});
