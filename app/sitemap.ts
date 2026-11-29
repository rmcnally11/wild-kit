import type { MetadataRoute } from "next";

import { JOB_TWO_PUBLIC } from "@/lib/brand";
import { sitemapPages } from "@/lib/discovery";

const SITE = "https://www.getwildkit.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return sitemapPages(JOB_TWO_PUBLIC).map((page) => ({
    url: `${SITE}${page.path}`,
    lastModified: now,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));
}
