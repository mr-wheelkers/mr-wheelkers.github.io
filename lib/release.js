// The tag of a repo's latest GitHub release; null when it has none.
// Any other failure throws: a site built without its docs must not be published.
export async function latestRelease(repo, { fetch = globalThis.fetch, token } = {}) {
  const headers = { accept: "application/vnd.github+json", "user-agent": "mr-wheelkers-tools-site" };
  if (token) headers.authorization = `Bearer ${token}`;
  let res;
  try {
    res = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, { headers });
  } catch (err) {
    throw new Error(`latest release of ${repo}: ${err.message}`);
  }
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`latest release of ${repo}: GitHub answered ${res.status}`);
  const body = await res.json();
  if (!body?.tag_name) throw new Error(`latest release of ${repo}: no tag_name in the answer`);
  return body.tag_name;
}
