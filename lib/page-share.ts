import { DEVELOPER, JOB_TWO_PUBLIC, MASTER } from "./brand";
import { sitemapPages } from "./discovery";
import { shareImageAlt, shareMetadata, type ShareInput } from "./seo";

const publicPaths = sitemapPages(JOB_TWO_PUBLIC).map((page) => page.path);

export const SHARE_IMAGE_ALT = shareImageAlt(DEVELOPER, MASTER);

/** Canonical and social tags for a page on the public sitemap. */
export function publicPageMetadata(input: Omit<ShareInput, "imageAlt" | "publicPaths">) {
  return shareMetadata({
    ...input,
    imageAlt: SHARE_IMAGE_ALT,
    publicPaths,
  });
}
