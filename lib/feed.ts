// Everything that goes into the RSS/JSON feeds and gets a standard.site document record.
import { SITE, tid } from "./atproto";
import { released } from "../src/puzzles.mdx";

export interface Entry {
  title: string;
  description: string;
  path: string;
  date: string; // YYYY-MM-DD
  tags: string[];
  rkey: string;
}

const posts = import.meta.glob<{ url?: string; frontmatter: any }>(
  "../src/pages/non-work/*.mdx",
  { eager: true },
);

export function entries(): Entry[] {
  const blog = Object.values(posts)
    .filter((m) => m.url && m.frontmatter.date)
    .map(({ url, frontmatter: f }) => ({
      title: f.title,
      description: f.description ?? "",
      path: `${url}/`,
      date: new Date(f.date).toISOString().slice(0, 10),
      tags: f.tags ?? [],
    }));
  const puzzles = released().map((p) => ({
    title: `the palate cleanser · ${p.title} · ${p.subtitle}`,
    description: "One quick, simple puzzle for your coffee break.",
    path: p.url,
    date: p.date,
    tags: ["puzzle"],
  }));
  return [...blog, ...puzzles]
    .map((e) => ({ ...e, rkey: tid(e.date, e.path) }))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export const abs = (path: string) => SITE + path;
