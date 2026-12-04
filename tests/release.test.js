import { test } from "node:test";
import assert from "node:assert/strict";
import { latestRelease } from "../lib/release.js";

const stub = (status, body, seen = {}) => async (url, opts) => {
  seen.url = url;
  seen.headers = opts?.headers ?? {};
  return { ok: status >= 200 && status < 300, status, json: async () => body };
};

test("200 gives the tag", async () => {
  const seen = {};
  assert.equal(await latestRelease("mr-wheelkers/daleq", { fetch: stub(200, { tag_name: "v0.3.0" }, seen) }), "v0.3.0");
  assert.equal(seen.url, "https://api.github.com/repos/mr-wheelkers/daleq/releases/latest");
  assert.equal(seen.headers.accept, "application/vnd.github+json");
  assert.equal(seen.headers.authorization, undefined);
});

test("404 means no release", async () => {
  assert.equal(await latestRelease("o/r", { fetch: stub(404, {}) }), null);
});

test("403 fails the build", async () => {
  await assert.rejects(latestRelease("mr-wheelkers/daleq", { fetch: stub(403, {}) }), /mr-wheelkers\/daleq.*403/);
});

test("network error fails the build", async () => {
  const fetch = async () => { throw new TypeError("fetch failed"); };
  await assert.rejects(latestRelease("o/r", { fetch }), /o\/r.*fetch failed/);
});

test("token is sent", async () => {
  const seen = {};
  await latestRelease("o/r", { fetch: stub(200, { tag_name: "v1" }, seen), token: "t" });
  assert.equal(seen.headers.authorization, "Bearer t");
});
