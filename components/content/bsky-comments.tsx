// Replies to a Bluesky post, shown as comments. Public API, no auth; fetched in the browser
// so new replies appear without a rebuild.
import { useEffect, useState } from "react";
import { postUri } from "@/lib/atproto";

interface Thread {
  post: {
    uri: string;
    author: { handle: string; displayName?: string; avatar?: string };
    record: { text: string; createdAt: string };
  };
  replies?: Thread[];
}

const webUrl = (uri: string, handle: string) =>
  `https://bsky.app/profile/${handle}/post/${uri.split("/").pop()}`;

function Reply({ t }: { t: Thread }) {
  if (!t.post) return null; // blocked / deleted / not-found nodes
  const { author, record, uri } = t.post;
  return (
    <li>
      <a className="bsky-author" data-slot="row-link" href={webUrl(uri, author.handle)}>
        {author.avatar && <img src={author.avatar} alt="" loading="lazy" />}
        <b>{author.displayName || author.handle}</b> <span>@{author.handle}</span>
      </a>
      <p>{record.text}</p>
      {t.replies && t.replies.length > 0 && (
        <ul>{t.replies.map((r, i) => <Reply key={i} t={r} />)}</ul>
      )}
    </li>
  );
}

export function BskyComments({ url }: { url: string }) {
  const [thread, setThread] = useState<Thread | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const uri = postUri(url);
    if (!uri) return setFailed(true);
    fetch(`https://public.api.bsky.app/xrpc/app.bsky.feed.getPostThread?depth=6&uri=${encodeURIComponent(uri)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setThread(d.thread))
      .catch(() => setFailed(true));
  }, [url]);

  const replies = thread?.replies ?? [];
  return (
    <section className="bsky-comments">
      <h2>comments</h2>
      <p>
        Reply <a href={url}>on Bluesky</a> to join the discussion.
      </p>
      {failed && <p>Could not load the replies.</p>}
      {replies.length > 0 && <ul>{replies.map((r, i) => <Reply key={i} t={r} />)}</ul>}
    </section>
  );
}
