/**
 * Search snippet for /kits/lemonade.
 * The title is already finished, so the page passes absolute: true.
 * The layout template would otherwise append " · Wild Kit" a second time.
 */

export const LEMONADE_SEARCH_TITLE = "Printable Lemonade Stand Signs and Kit | Wild Kit";

/** Names the nine print buttons, in page order, then the home letter. */
export const LEMONADE_SEARCH_DESCRIPTION =
  "Open sign, arrow signs, stand map, cup tally, come-again stubs, cooler labels, menu card, tip jar label, and sold out sign. Free. Letter 8½ × 11 at home.";

/** Same origin as metadataBase in app/layout.tsx. */
export const LEMONADE_ORIGIN = "https://www.getwildkit.com";
export const LEMONADE_PAGE_PATH = "/kits/lemonade";

/**
 * The open sign prints from the page. The other eight are letter PDFs.
 * Order matches the print buttons.
 */
export const LEMONADE_PRINTABLES = [
  { name: "Open sign" },
  { name: "Arrow signs", path: "/print/arrow-signs-letter.pdf" },
  { name: "Stand map", path: "/print/stand-map-letter.pdf" },
  { name: "Cup tally", path: "/print/cup-tally-letter.pdf" },
  { name: "Come-again stubs", path: "/print/come-again-stubs-letter.pdf" },
  { name: "Cooler labels", path: "/print/cooler-labels-letter.pdf" },
  { name: "Menu card", path: "/print/prices-menu-card-letter.pdf" },
  { name: "Tip jar label", path: "/print/tip-jar-label-letter.pdf" },
  { name: "Sold out sign", path: "/print/sold-out-sign-letter.pdf" },
] as const;

type CreativePart = {
  "@type": "CreativeWork";
  name: string;
  encodingFormat?: "application/pdf";
  contentUrl?: string;
};

export function lemonadeCreativeWork() {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: LEMONADE_SEARCH_TITLE,
    url: `${LEMONADE_ORIGIN}${LEMONADE_PAGE_PATH}`,
    description: LEMONADE_SEARCH_DESCRIPTION,
    hasPart: LEMONADE_PRINTABLES.map((part): CreativePart => {
      if (!("path" in part)) {
        return { "@type": "CreativeWork", name: part.name };
      }
      return {
        "@type": "CreativeWork",
        name: part.name,
        encodingFormat: "application/pdf",
        contentUrl: `${LEMONADE_ORIGIN}${part.path}`,
      };
    }),
  };
}

/** JSON-LD text. A "<" in a value cannot close the script tag. */
export function jsonLdScript(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function lemonadeJsonLd() {
  return jsonLdScript(lemonadeCreativeWork());
}
