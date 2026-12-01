import type { Metadata } from "next";

/** Static share card. A file, so the build does not fetch a font. */
export const SHARE_IMAGE_PATH = "/og.png";
export const SHARE_WIDTH = 1200;
export const SHARE_HEIGHT = 630;

/**
 * Same suffix as `title.template` in `app/layout.tsx`.
 * Next applies that template to the document title only.
 * Open Graph and Twitter keep their own templates, and those stay empty,
 * so their titles have to be the finished line.
 */
export const TITLE_TEMPLATE = "%s · Wild Kit";

export function renderedTitle(segmentTitle: string) {
  return TITLE_TEMPLATE.replace("%s", segmentTitle);
}

export function shareImageAlt(developer: string, master: string) {
  return `${developer}. ${master}`;
}

export type ShareInput = {
  path: string;
  /** Segment title. The layout template adds " · Wild Kit" once. */
  title: string;
  description: string;
  /** Title already says Wild Kit. Do not add the suffix again. */
  absolute?: boolean;
  imageAlt: string;
  publicPaths: readonly string[];
};

export function shareMetadata({
  path,
  title,
  description,
  absolute = false,
  imageAlt,
  publicPaths,
}: ShareInput): Metadata {
  if (!publicPaths.includes(path)) {
    throw new Error("Share metadata stays on the public list.");
  }

  const socialTitle = absolute ? title : renderedTitle(title);
  const image = {
    url: SHARE_IMAGE_PATH,
    width: SHARE_WIDTH,
    height: SHARE_HEIGHT,
    alt: imageAlt,
  };

  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: "Wild Kit",
      title: socialTitle,
      description,
      url: path,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [SHARE_IMAGE_PATH],
    },
  };
}
