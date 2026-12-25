// JSON Feed 1.1; also the input for scripts/standard-site.mjs (rkey in the _atproto extension).
import { entries, abs } from "../../lib/feed";
import { SITE } from "../../lib/atproto";

export function GET() {
  return Response.json({
    version: "https://jsonfeed.org/version/1.1",
    title: "Tony Savostianov · non-work",
    home_page_url: `${SITE}/non-work/`,
    feed_url: `${SITE}/feed.json`,
    items: entries().map((e) => ({
      id: abs(e.path),
      url: abs(e.path),
      title: e.title,
      summary: e.description,
      content_text: e.description,
      date_published: `${e.date}T12:00:00Z`,
      tags: e.tags,
      _atproto: { rkey: e.rkey, path: e.path },
    })),
  });
}
