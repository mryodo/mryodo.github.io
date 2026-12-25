// node --experimental-strip-types lib/atproto.test.ts
import assert from "node:assert";
import { tid, postUri } from "./atproto.ts";

const a = tid("2026-10-19", "/x/"), b = tid("2026-10-26", "/x/");
assert.match(a, /^[234567abcdefghij][234567a-z]{12}$/); // atproto TID syntax
assert.ok(a < b, "TIDs sort by date");
assert.notEqual(tid("2026-10-19", "/x/"), tid("2026-10-19", "/y/"), "same day, different page");
assert.equal(tid("2026-10-19", "/x/"), a, "deterministic");
assert.equal(
  postUri("https://bsky.app/profile/antsav.me/post/3n4z5btq4s22l"),
  "at://antsav.me/app.bsky.feed.post/3n4z5btq4s22l",
);
console.log("ok");
