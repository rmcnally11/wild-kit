type ChangeFrequency = "weekly" | "monthly" | "yearly";

export type SitemapPage = {
  path: string;
  changeFrequency: ChangeFrequency;
  priority: number;
};

const SITEMAP_PAGES: SitemapPage[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/about", changeFrequency: "monthly", priority: 0.6 },
  { path: "/parents", changeFrequency: "monthly", priority: 0.6 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/apps", changeFrequency: "weekly", priority: 0.7 },
  { path: "/kits/lemonade", changeFrequency: "weekly", priority: 0.8 },
];

/** Public pages. Bake Sale is appended only after Job 2 is public. */
export function sitemapPages(jobTwoPublic: boolean): SitemapPage[] {
  if (!jobTwoPublic) return SITEMAP_PAGES;
  return [
    ...SITEMAP_PAGES,
    { path: "/kits/bake-sale", changeFrequency: "weekly", priority: 0.8 },
  ];
}

/** Nav and page link for the bake brief. Null while Job 2 is locked. */
export function bakeSaleHref(jobTwoPublic: boolean): "/kits/bake-sale" | null {
  if (!jobTwoPublic) return null;
  return "/kits/bake-sale";
}
