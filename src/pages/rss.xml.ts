import { entries, abs } from "../../lib/feed";
import { SITE } from "../../lib/atproto";

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function GET() {
  const items = entries()
    .map(
      (e) => `<item><title>${esc(e.title)}</title><link>${abs(e.path)}</link><guid>${abs(e.path)}</guid><pubDate>${new Date(e.date).toUTCString()}</pubDate><description>${esc(e.description)}</description></item>`,
    )
    .join("\n");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>Tony Savostianov · non-work</title><link>${SITE}/non-work/</link><description>Blog posts and the weekly palate cleanser.</description>
${items}
</channel></rss>`,
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } },
  );
}
