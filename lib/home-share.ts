/**
 * Search snippet for /.
 * The title is already finished, so the page passes absolute: true.
 * The layout template would otherwise append " · Wild Kit" a second time.
 *
 * The description stays under 155 characters. It names the home print,
 * then five sheets and the rest of the kit.
 */

export const HOME_SEARCH_TITLE = "Free Printable Lemonade Stand Kit | Wild Kit";

export const HOME_SEARCH_DESCRIPTION =
  "Free lemonade stand kit. Print at home. Letter paper: open sign, arrow signs, stand map, cup tally, menu card and more. Kids invent it. Saturday happens.";

/**
 * Same origin as metadataBase in app/layout.tsx.
 * Path "/" renders the canonical with no trailing slash, so the JSON-LD url is this string.
 */
export const HOME_ORIGIN = "https://www.getwildkit.com";

type WebSiteNode = {
  "@type": "WebSite";
  "@id": string;
  name: string;
  url: string;
  description: string;
  publisher: { "@id": string };
};

type OrganizationNode = {
  "@type": "Organization";
  "@id": string;
  name: string;
  url: string;
};

export function homeStructuredData() {
  const organizationId = `${HOME_ORIGIN}/#organization`;
  const website: WebSiteNode = {
    "@type": "WebSite",
    "@id": `${HOME_ORIGIN}/#website`,
    name: "Wild Kit",
    url: HOME_ORIGIN,
    description: HOME_SEARCH_DESCRIPTION,
    publisher: { "@id": organizationId },
  };
  const organization: OrganizationNode = {
    "@type": "Organization",
    "@id": organizationId,
    name: "Wild Kit Co.",
    url: HOME_ORIGIN,
  };
  return {
    "@context": "https://schema.org" as const,
    "@graph": [website, organization],
  };
}

/** JSON-LD text. A "<" in a value cannot close the script tag. */
export function homeJsonLdScript(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function homeJsonLd() {
  return homeJsonLdScript(homeStructuredData());
}
