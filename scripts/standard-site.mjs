// Sync standard.site records (publication + one document per feed entry) to your atproto repo.
// Reads the built site, so run after `npm run build`:
//   node scripts/standard-site.mjs                                                # dry run
//   BSKY_APP_PASSWORD=xxxx-xxxx-xxxx-xxxx node scripts/standard-site.mjs --apply  # write
// Idempotent: record keys are derived from page date+path (lib/atproto.ts), documents no
// longer in the feed are deleted.
import { readFileSync } from "node:fs";

const apply = process.argv.includes("--apply");
const pub = readFileSync("dist/.well-known/site.standard.publication", "utf8").trim();
const feed = JSON.parse(readFileSync("dist/feed.json", "utf8"));
const [, , did, , pubKey] = pub.split("/");
const site = new URL(feed.home_page_url).origin;

const call = async (pds, method, body, jwt, get = false) => {
  const url = `${pds}/xrpc/${method}${get ? `?${new URLSearchParams(body)}` : ""}`;
  const r = await fetch(url, {
    method: get ? "GET" : "POST",
    headers: { "Content-Type": "application/json", ...(jwt && { Authorization: `Bearer ${jwt}` }) },
    body: get ? undefined : JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`${method}: ${r.status} ${await r.text()}`);
  return r.json();
};

const records = [
  {
    collection: "site.standard.publication",
    rkey: pubKey,
    record: {
      $type: "site.standard.publication",
      url: site,
      name: "Tony Savostianov · non-work",
      description: "Blog posts and the weekly palate cleanser puzzle.",
      preferences: { showInDiscover: true },
    },
  },
  ...feed.items.map((i) => ({
    collection: "site.standard.document",
    rkey: i._atproto.rkey,
    record: {
      $type: "site.standard.document",
      site: pub,
      path: i._atproto.path,
      title: i.title,
      description: i.summary,
      publishedAt: new Date(i.date_published).toISOString(),
      tags: i.tags,
    },
  })),
];

const pds = (await (await fetch(`https://plc.directory/${did}`)).json()).service.find(
  (s) => s.id === "#atproto_pds",
).serviceEndpoint;
let accessJwt;
if (apply) {
  const password = process.env.BSKY_APP_PASSWORD;
  if (!password) throw new Error("set BSKY_APP_PASSWORD (Bluesky settings → App passwords)");
  ({ accessJwt } = await call(pds, "com.atproto.server.createSession", { identifier: did, password }));
}

const keep = new Set(records.filter((r) => r.collection === "site.standard.document").map((r) => r.rkey));
const existing = await call(pds, "com.atproto.repo.listRecords",
  { repo: did, collection: "site.standard.document", limit: "100" }, undefined, true);
const stale = existing.records.map((r) => r.uri.split("/").pop()).filter((k) => !keep.has(k));

for (const r of records) {
  console.log(`${apply ? "put" : "would put"} ${r.collection}/${r.rkey}  ${r.record.path ?? r.record.url}`);
  if (apply) await call(pds, "com.atproto.repo.putRecord", { repo: did, ...r, validate: false }, accessJwt);
}
for (const rkey of stale) {
  console.log(`${apply ? "delete" : "would delete"} site.standard.document/${rkey}`);
  if (apply) await call(pds, "com.atproto.repo.deleteRecord",
    { repo: did, collection: "site.standard.document", rkey }, accessJwt);
}
if (!apply) console.log("dry run; pass --apply to write");
