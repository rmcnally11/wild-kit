export type BakeSheet = {
  href: string;
  label: string;
  heading: string;
  line: string;
};

const BAKE_SHEETS: BakeSheet[] = [
  {
    href: "/print/bake-price-cards-letter.pdf",
    label: "Print the price cards",
    heading: "Price cards",
    line: "Six cards. Write the price. Tape me on.",
  },
];

/** Letter sheets for the bake brief. Empty until Job 2 is public. */
export function bakePrintSheets(jobTwoPublic: boolean): BakeSheet[] {
  if (!jobTwoPublic) return [];
  return BAKE_SHEETS;
}

/** Shelf id for the bake kit. Same string as BAKE_KIT_ID in kit-routes. */
export const BAKE_PRINT_KIT_ID = "bake";

/** Sheets that may render for this kit. Lemonade keeps its own print block. */
export function visibleBakeSheets(kitId: string, jobTwoPublic: boolean): BakeSheet[] {
  if (kitId !== BAKE_PRINT_KIT_ID) return [];
  return bakePrintSheets(jobTwoPublic);
}
