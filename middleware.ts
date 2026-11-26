import { NextResponse, type NextRequest } from "next/server";

import { NOTION_PAGES, notionUrl } from "@/lib/notion";

/**
 * Top-level path -> Notion section it redirects to.
 * `fallback`: an unknown sub-page goes to the section index instead of 404.
 */
const SECTIONS: Record<string, { to: string; fallback?: boolean }> = {
  // sections with sub-pages
  applications: { to: "applications" },
  "creative-corner": { to: "creative-corner" },
  "open-community": { to: "open-community" },
  socials: { to: "socials" },
  things: { to: "things" },
  "towards-greek-body": { to: "towards-greek-body" },
  tutorials: { to: "tutorials" },
  wrapped: { to: "wrapped" },
  writings: { to: "writings" },

  // aliases
  application: { to: "applications", fallback: true },
  blog: { to: "writings", fallback: true },
  fit: { to: "towards-greek-body" },
  lab: { to: "things", fallback: true },
  thing: { to: "things", fallback: true },
  tutorial: { to: "tutorials", fallback: true },
  experience: { to: "key-achievements" },

  // single pages
  "anora-labs": { to: "anora-labs" },
  "donate-and-support": { to: "donate-and-support" },
  "key-achievements": { to: "key-achievements" },
  "merch-and-swag": { to: "merch-and-swag" },
  slay: { to: "slay" },
  venaz: { to: "venaz" },
  "yaps-world": { to: "yaps-world" },
};

/** Top-level path -> external site; sub-paths and query are carried over. */
const EXTERNAL: Record<string, string> = {
  fund: "https://fund.yaps.gg",
};

export function middleware(request: NextRequest) {
  const [head, ...rest] = request.nextUrl.pathname.split("/").filter(Boolean);

  const external = head ? EXTERNAL[head] : undefined;
  if (external) {
    const url = new URL(`/${rest.join("/")}`, external);
    url.search = request.nextUrl.search;
    return NextResponse.redirect(url, 307);
  }

  const section = head ? SECTIONS[head] : undefined;
  if (!section) return NextResponse.next();

  const id = rest.length
    ? (NOTION_PAGES[`${section.to}/${rest.join("/")}`] ??
      (section.fallback ? NOTION_PAGES[section.to] : undefined))
    : NOTION_PAGES[section.to];

  // Unknown sub-page: let Next render its 404.
  if (!id) return NextResponse.next();

  return NextResponse.redirect(notionUrl(id), 307);
}

export const config = {
  matcher: ["/((?!_next/|images/|favicon.ico|robots.txt|opengraph-image).*)"],
};
