// atproto identity + standard.site record keys, shared by the layout, feeds and scripts/standard-site.mjs.
export const SITE = "https://antsav.me";
export const HANDLE = "antsav.me";
export const DID = "did:plc:xjhf62bl3rpckes2lfszbwfj";

const B32 = "234567abcdefghijklmnopqrstuvwxyz";

// Deterministic TID (the record-key format standard.site requires): noon UTC of `date`
// as the timestamp, clock id from a hash of `key`, so the site can compute each page's
// at-uri at build time without storing anything.
export function tid(date: string, key: string): string {
  let h = 0;
  for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const us = BigInt(Date.parse(`${date.slice(0, 10)}T12:00:00Z`)) * 1000n;
  let n = (us << 10n) | BigInt(h % 1024);
  let s = "";
  for (let i = 0; i < 13; i++, n >>= 5n) s = B32[Number(n & 31n)] + s;
  return s;
}

export const PUBLICATION = `at://${DID}/site.standard.publication/${tid("2026-09-20", "/")}`;
export const docUri = (date: string, path: string) =>
  `at://${DID}/site.standard.document/${tid(date, path)}`;

// "https://bsky.app/profile/<handle>/post/<rkey>" -> at-uri for the public API
export const postUri = (url: string) => {
  const m = url.match(/profile\/([^/]+)\/post\/([^/?#]+)/);
  return m ? `at://${m[1]}/app.bsky.feed.post/${m[2]}` : undefined;
};
