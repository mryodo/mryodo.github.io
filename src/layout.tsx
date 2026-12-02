import { useRef, useState, type ReactNode } from "react";

export interface Heading {
  depth: number;
  slug: string;
  text: string;
}
import { AsciiCharsProvider } from "@/components/ascii/ascii-chars";

import { AsciiHBorder } from "@/components/ascii/ascii-box";
import { Badge } from "@/components/ui/badge";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { cn } from "@/lib/utils";
import { Caps } from "@/components/content/thread";

const NAV_LINKS = [
  { label: "home", href: "/", icon: "\uf015" },
  { label: "news", href: "/news", icon: "\uf1ea" },
  { label: "research", href: "/research", icon: "\uf0c3" },
  { label: "papers", href: "/papers", icon: "\uf02d" },
  { label: "teach", href: "/teaching", icon: "\uf19d" },
  { label: "non-work", short: "nw", href: "/non-work", icon: "\uf1b0" },
  { label: "bee", href: "https://bee.antsav.me", icon: "\uf188" },
];

/* threader's round top-bar buttons, for the mobile toc / menu triggers */
const roundButton =
  "flex size-[36px] items-center justify-center rounded-full border border-border bg-[var(--ascii-surface)] text-[15px] text-foreground shadow-[0_2px_8px_rgb(0_0_0/0.08)] transition-colors hover:text-primary";

/* a row in the mobile bottom sheets */
const sheetRow =
  "flex min-w-0 items-center gap-[1ch] rounded-full px-[12px] py-[6px] text-[15px] transition-colors hover:bg-[var(--sunk)]";

const SIDEBAR_LINKS = [
  { label: "github", href: "https://github.com/mryodo", icon: <FaGithubAlt /> },
  { label: "codeberg", href: "https://codeberg.org/mryodo", icon: <SiCodeberg /> },
  {
    label: "scholar",
    href: "https://scholar.google.com/citations?user=E0nt-XYAAAAJ&hl=en",
    icon: <FaGoogleScholar />,
  },
  {
    label: "researchgate",
    href: "https://www.researchgate.net/profile/Anton-Savostianov-3?ev=hdr_xprf",
    icon: <FaResearchgate />,
  },
  { label: "bluesky", href: "https://bsky.app/profile/antsav.me", icon: <FaBluesky />, },
];

const CONTACT_LINKS = [
  { label: "github", href: "https://github.com/mryodo" },
  {
    label: "scholar",
    href: "https://scholar.google.com/citations?user=E0nt-XYAAAAJ&hl=en",
  },
  // { label: "researchgate", href: "https://www.researchgate.net/profile/Anton-Savostianov-3?ev=hdr_xprf" },
  { label: "bluesky", href: "https://bsky.app/profile/antsav.me" },
];

import { FaGithubAlt } from "react-icons/fa";
import { FaResearchgate } from "react-icons/fa";
import { FaBluesky } from "react-icons/fa6";
import { FaGoogleScholar } from "react-icons/fa6";
import { SiCodeberg } from "react-icons/si";

// long TOCs (papers) get a "back to top" link
const LONG_TOC = 12;
const toTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

function Navbar({ headings, path = "/" }: { headings?: Heading[]; path?: string }) {
  const toc = headings?.filter((h) => h.depth > 1) ?? [];
  const top = Math.min(...toc.map((h) => h.depth));
  const [tocOpen, setTocOpen] = useState(false);
  // jump only after the drawer closes, so its scroll-lock restore doesn't undo it
  const pendingSlug = useRef<string | null>(null);
  return (
    <header className="@container flex w-full flex-col">
      <div className="flex items-center gap-x-[1ch] px-[2ch] md:gap-x-[2ch] pt-[1.4lh] pb-[0.5lh]">
        <a
          href="/"
          className="flex min-h-[36px] min-w-0 items-center whitespace-nowrap text-primary"
        >
          <span className="truncate font-heading font-bold text-[18px]">tony.savostianov</span>
        </a>
        {/* pinned where the header puts them, so they float over the page once scrolled */}
        <div className="fixed top-[1.4lh] right-[4ch] z-40 flex shrink-0 gap-[8px] @min-[94ch]:hidden">
          {toc.length > 0 && (
            <Drawer
              open={tocOpen}
              onOpenChange={setTocOpen}
              onOpenChangeComplete={(open) => {
                if (!open && pendingSlug.current !== null) {
                  if (pendingSlug.current) location.hash = pendingSlug.current;
                  else toTop();
                  pendingSlug.current = null;
                }
              }}
            >
              <DrawerTrigger
                render={
                  <button aria-label="table of contents" className={cn(roundButton, "md:hidden")}>
                    {"\uf03a"}
                  </button>
                }
              />
              <DrawerContent side="bottom" className="mx-auto w-full max-w-[1000px]">
                <DrawerHeader>
                  <DrawerTitle>{"\uf03a"} on this page</DrawerTitle>
                </DrawerHeader>
                <nav className="flex flex-col px-[1ch] pb-[1lh]" aria-label="table of contents">
                  {toc.length >= LONG_TOC && (
                    <a
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        pendingSlug.current = "";
                        setTocOpen(false);
                      }}
                      className={cn(sheetRow, "text-primary")}
                    >
                      {"\uf062"} top
                    </a>
                  )}
                  {toc.map((h) => (
                    <a
                      key={h.slug}
                      href={`#${h.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        pendingSlug.current = h.slug;
                        setTocOpen(false);
                      }}
                      className={cn(sheetRow, h.depth === top ? "text-foreground" : "text-ascii-comment")}
                      style={{ paddingLeft: `calc(12px + ${(h.depth - top) * 2}ch)` }}
                    >
                      <span className="truncate">{h.text}</span>
                    </a>
                  ))}
                </nav>
              </DrawerContent>
            </Drawer>
          )}
          <Drawer>
            <DrawerTrigger
              render={
                <button aria-label="menu" className={roundButton}>
                  {"\uf0c9"}
                </button>
              }
            />
            <DrawerContent side="bottom" className="mx-auto w-full max-w-[1000px]">
              <DrawerHeader>
                <DrawerTitle>{"\uf0c9"} menu</DrawerTitle>
              </DrawerHeader>
              <nav className="flex flex-col px-[1ch] pb-[1lh]">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    aria-current={isActive(link.href, path) ? "page" : undefined}
                    className={cn(sheetRow, "text-foreground aria-[current=page]:bg-primary aria-[current=page]:text-white")}
                  >
                    <span className="w-[18px] shrink-0 text-center">{link.icon}</span>
                    {link.label}
                  </a>
                ))}
              </nav>
            </DrawerContent>
          </Drawer>
        </div>
        {/* the nav never wraps: short labels below 104ch, the menu button below 94ch */}
        <nav className="ml-auto hidden items-baseline gap-[1.2ch] whitespace-nowrap @min-[94ch]:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              aria-current={isActive(link.href, path) ? "page" : undefined}
              className="font-heading font-bold text-[20px] leading-none text-[var(--ascii-text)]/25 transition-colors hover:text-[var(--ascii-text)]/50 aria-[current=page]:text-[var(--ascii-text)]"
            >
              {link.short ? (
                <>
                  <span className="@max-[104ch]:hidden">{link.label}</span>
                  <span className="@min-[104ch]:hidden">{link.short}</span>
                </>
              ) : (
                link.label
              )}
            </a>
          ))}
        </nav>
        {/*  <Button variant="outline" className="max-md:hidden">
          login
        </Button> */}
      </div>
      <AsciiHBorder className="mb-[0.5lh] text-primary/60" />
    </header>
  );
}

/* sections of the sidebar are split by a hairline, no labels */
function SideRule() {
  return <div aria-hidden className="mx-[10px] my-[0.4lh] h-px bg-white/15" />;
}

const sideRow =
  "flex min-w-0 items-center gap-[1ch] rounded-full px-[10px] py-[2px] text-[14px] text-white transition-colors hover:bg-white/10 hover:text-[var(--amber)]";

function SideIcon({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span className={cn("w-[18px] shrink-0 text-center text-[var(--amber)]", className)}>{children}</span>
  );
}

const panel =
  "flex flex-col rounded-[var(--radius)] bg-primary p-[12px] shadow-[0_8px_28px_rgb(0_0_0/0.10)]";

function Sidebar({ headings }: { headings?: Heading[] }) {
  const toc = headings?.filter((h) => h.depth > 1) ?? [];
  const top = Math.min(...toc.map((h) => h.depth));
  return (
    <aside className="mx-auto flex w-full max-w-[300px] shrink-0 flex-col self-stretch gap-[0.75lh] md:mx-0">
      <div className={panel}>
        <div className="flex items-center gap-[1ch] px-[10px] pb-[0.4lh]">
          <span className="text-[var(--amber)]">{"\uf2bd"}</span>
          <span className="flex-1 font-bold text-white">Tony Savostianov</span>
          <Caps className="text-white/60">{"\uf041"} aachen</Caps>
        </div>
        <img src="/1.svg" alt="User avatar" className="mx-auto w-[200px] rounded-[18px] bg-white" />
        <div className="h-[0.4lh]" />
        <div className="flex flex-wrap justify-center gap-[1ch] px-[10px]">
          <Badge className="bg-white text-primary hover:bg-white/90">
            <span className="mr-[0.5ch] text-destructive">{"\uf19d"}</span> postdoc
          </Badge>
          <Badge className="bg-white text-primary hover:bg-white/90">
            <span className="mr-[0.5ch] text-destructive">{"\uf0c0"}</span> netsci@rwth
          </Badge>
        </div>
        <SideRule />
        <nav className="flex flex-col">
          {SIDEBAR_LINKS.map((link) => (
            <a key={link.label} href={link.href} className={sideRow}>
              <SideIcon>{link.icon}</SideIcon>
              <span className="flex-1">{link.label}</span>
              <span className="text-[12px] text-white/40">{"\uf08e"}</span>
            </a>
          ))}
        </nav>
      </div>

      {toc.length > 0 ? (
        <nav
          className="sticky top-[1lh] hidden max-h-[calc(100vh-2lh)] flex-col overflow-y-auto rounded-[var(--radius)] bg-[var(--ascii-surface)] p-[12px] shadow-[0_8px_28px_rgb(0_0_0/0.10)] md:flex"
          aria-label="table of contents"
        >
          <div className="flex items-center justify-between px-[10px] pt-[0.6lh] pb-[0.1lh]">
            <Caps className="text-ascii-comment">{"\uf03a"} on this page</Caps>
            {toc.length >= LONG_TOC && (
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  toTop();
                }}
                className="rounded-full px-[8px] text-[13px] text-primary transition-colors hover:bg-[var(--sunk)]"
              >
                {"\uf062"} top
              </a>
            )}
          </div>
          {toc.map((h) => (
            <a
              key={h.slug}
              href={`#${h.slug}`}
              className={cn(
                "flex min-w-0 items-center rounded-full px-[10px] py-[2px] text-[14px] transition-colors hover:bg-[var(--sunk)] hover:text-primary",
                h.depth === top ? "text-foreground" : "text-ascii-comment",
              )}
              // indent by depth below the shallowest heading on the page
              style={{ paddingLeft: `calc(10px + ${(h.depth - top) * 2}ch)` }}
            >
              <span className="truncate">{h.text}</span>
            </a>
          ))}
        </nav>
      ) : null}
    </aside>
  );
}

function Footer() {
  return (
    <footer className="flex w-full flex-col">
      <AsciiHBorder className="text-primary/60" />
      <div className="flex flex-wrap items-center gap-x-[4ch] gap-y-[1lh] px-[2ch] py-[0.5lh] text-ascii-soft text-sm">
        <span className="flex items-center gap-[1ch]">
          <Badge variant="secondary">
            <a href="https://github.com/mryodo/mryodo.github.io">CODE</a>
          </Badge>
        </span>
        <span className="ml-auto flex flex-wrap items-center gap-x-[2ch] gap-y-[0.5lh] text-right">
          <span className="text-ascii-comment">
            savostianov [at] netsci dot rwth-aachen.de
          </span>
          {CONTACT_LINKS.map((link) => (
            <a key={link.label} href={link.href} className="hover:text-primary">
              {link.label}
            </a>
          ))}
        </span>
      </div>
    </footer>
  );
}

function isActive(href: string, path: string) {
  return href === "/" ? path === "/" : path.startsWith(href);
}

export default function Layout({
  children,
  headings,
  path,
}: {
  children: ReactNode;
  headings?: Heading[];
  path?: string;
}) {
  return (
    <div className="mx-auto flex w-full max-w-[1000px] flex-col px-[2ch] sm:px-[2ch] md:px-0">
      <Navbar headings={headings} path={path} />

      <div className="flex flex-col items-start gap-[2ch] px-[2ch] pt-[0.75lh] pb-[1lh] md:flex-row">
        {/* fluid side frame on the left keeps the grid honest */}
        <div className="hidden w-full max-w-[3ch] shrink-0 self-stretch md:block">
          <div className="relative h-full w-[0ch]">
            {/*<AsciiVRule side="left" className="absolute inset-y-0 left-0" />*/}
          </div>
        </div>

        <main className="min-w-0 w-full max-w-[80ch] flex-1">{children}</main>

        <Sidebar headings={headings} />
      </div>

      <Footer />
    </div>
  );
}
