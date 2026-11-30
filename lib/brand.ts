/** Locked lines from the Wild Kit Marketing Kit, Sept 2026. Do not rewrite. */

export const LEGAL = "Wild Kit Co.";
export const DEVELOPER = "Wild Kit";
export const FACE = "Rascal";
export const FIRST_APP = "Lemonade Stand by Wild Kit";
export const SERIES = "Saturday Jobs";
export const PATTERN = "[Job] by Wild Kit";

export const FACE_LINE = "Wild kids. Hands-on parents.";
export const MASTER = "Kids invent it. Parents make it real. Saturday happens.";
export const TAGLINE = FACE_LINE;
export const STUDIO = "Weekend projects for wild little kits.";
export const PROMO = "When the house is full of raccoons, make lemonade.";
export const SUBTITLE = "Design. Print. Open the stand.";
export const STEP_SPINE = "Invent. Make it real. Open.";

export const SITE = "getwildkit.com";
export const HANDLE = "@getwildkit";

export const MISSING_PIECE =
  "Most family apps keep the Saturday on the phone. We hand you the missing piece and send everybody outside.";

export const OPEN_WITH_SATURDAY = "They're already in the cabinets. This gives them a stand.";
export const IF_HE_ASKS =
  "Kids invent the name and the prices. You make it real. Then you go outside.";

export const GROWN_UP_FIRST = "Grown-up first. Then you invent it.";
export const FIRST_NAME_ONLY = "First name only. No kid inbox.";
export const PARENT_OWNED = "Parent-owned account";

export const LISTING = "The badge goes up when the listing is real.";

export const ONE_JOB = "One job until one stand has opened.";

/** Standing product rules. Do not walk these back. Print is a job verb. */
export const HOME_PRINT = "Letter 8½ × 11 at home. Grown-up runs the printer.";
export const POSTER_BOARD_OPTIONAL = "Poster board is extra if you want the yard.";
export const DRIVEWAY_PHOTO = "After you opened: one driveway photo. Grown-up. No kid face.";
export const DRIVEWAY_PHOTO_LINE = "The stand, the table, the sign. No kid face.";
export const JOB_TWO = "Bake Sale by Wild Kit";
/** Public marketing stays one job until a driveway photo exists. */
export const JOB_TWO_PUBLIC = false;
export const JOB_TWO_LOCKED = "Bake Sale stays in the drawer until a driveway photo exists.";

/** Hidden test checkout. Stays off the public site until this is turned on. */
export const STAND_PACK_PUBLIC = false;
export const STAND_PACK_NAME = "Saturday Stand Pack";
/** One-time price in cents. $4 USD. */
export const STAND_PACK_CENTS = 400;

/**
 * Preview and local dev may render the pack. Production stays dark until the flag is on.
 */
export function standPackServed(
  vercelEnv: string | undefined,
  flag: boolean = STAND_PACK_PUBLIC,
) {
  if (flag) return true;
  return vercelEnv !== "production";
}

/** Live keys and a missing key are refused. Only a test secret may call Stripe. */
export function standPackTestKey(key: string | undefined) {
  return typeof key === "string" && key.startsWith("sk_test_");
}

/** Why checkout and download must refuse. Null means a test key may be used. */
export function standPackApiBlock(
  vercelEnv: string | undefined,
  key: string | undefined,
  flag: boolean = STAND_PACK_PUBLIC,
): "hidden" | "test-key" | null {
  if (!standPackServed(vercelEnv, flag)) return "hidden";
  if (!standPackTestKey(key)) return "test-key";
  return null;
}

export const TELL_ME = "Tell me when it's on the store.";
export const TELL_ME_LINE = "Grown-up email only. We'll send the listing. That's it.";

export const NEXT_BEATS = [
  {
    when: "Now",
    title: FIRST_APP,
    line: "Invent. Make it real. Open. App Store — coming.",
    bg: "bg-lemonade",
    ink: "text-ink",
  },
  {
    when: "Until then",
    title: "This Saturday",
    line: "Home letter. Pack from the house. Then go outside.",
    bg: "bg-sky",
    ink: "text-ink",
  },
  {
    when: "After you opened",
    title: "One driveway photo",
    line: "Grown-up takes it. No kid face. That's the fuel.",
    bg: "bg-raspberry",
    ink: "text-ink",
  },
] as const;

export const STEPS = [
  {
    title: "Invent",
    line: "Kid designs the name, the logo, the menu, the prices. Three templates, not a blank canvas.",
    bg: "bg-raspberry",
    ink: "text-ink",
  },
  {
    title: "Make it real",
    line: "Grown-up brings the missing piece. Something you can hold.",
    bg: "bg-leaf",
    ink: "text-ink",
  },
  {
    title: "Open",
    line: "Set it out. Then leave the phone.",
    bg: "bg-sky",
    ink: "text-ink",
  },
] as const;

export const THIS = [
  "A Saturday job you finish",
  "Kid invents. Parent makes it real.",
  "The poster is the product",
  "No ads. First name only.",
];

export const NOT_THIS = [
  "A chore chart",
  "A lemonade game",
  "A payments app",
  "Babysitter TV",
];

export const SAY = [
  "stand",
  "poster",
  "menu",
  "price",
  "driveway",
  "Saturday",
  "job",
  "kit",
  "pack list",
  "print",
  "open",
  "tape",
  "grown-up",
  "first name",
  "make it real",
  "hands-on",
];

export const PARENT_MOUTH = [
  "Saturday. Four kids. One pitcher. Go.",
  "They're already in the cabinets. Give them a stand.",
  "You make it real. They hit the driveway.",
  "When the house is full of raccoons, make lemonade.",
];

export const KID_MOUTH = [
  "You're the boss of this stand.",
  "Make the sign. Set the price. Open.",
  "Draw it however you want.",
  "Grown-up brings the rest.",
];

export const RASCAL_MOUTH = [
  "You set the price.",
  "Crooked is fine.",
  "The poster is the product.",
  "You opened. That's the whole point.",
];

export const APP_STORE = {
  name: "Lemonade Stand by Wild Kit",
  subtitle: "Design. Print. Open the stand.",
  promo: "When the house is full of raccoons, make lemonade.",
  category: "Lifestyle · not Kids",
  rating: "4+",
  price: "Free · print packs extra later",
  description:
    "Wild Kit turns Saturday energy into a real project. Kids design the logo, build the menu, and set the prices. Parents handle the account and print the poster at home. Then you go outside and open the stand. No ads. Parent-owned account. Made for families to use together.",
  captions: [
    "Tape it to the table.",
    "You set the price.",
    "Grown-up runs the printer.",
    "Letter first. Poster board if you want the yard.",
    "Open it. Then leave the phone.",
    "You opened. That's the whole point.",
    "Then one driveway photo. No kid face.",
  ],
} as const;

export const MONEY = {
  app: "App free. No ads. Ever.",
  firstDollar: "Grown-up pays in the App Store. Not here.",
  family: "No Venmo. No kid payments.",
  noVenmo: "No Venmo. No kid payments.",
};

export const STAND_CASH =
  "You don't send the kid's money through the app, and cash at the stand is enough.";

export const LEGAL_LINE =
  "Telling a parent this is a Saturday project is a conversation. Collecting a child's name, photo, location, or email is a legal act.";

export const LEGAL_RULES = [
  "Parent owns the account.",
  "First name only on the kid profile.",
  "No kid inbox. No kid Instagram. No kid-to-stranger chat.",
  "No third-party ads. Ever.",
  "Lifestyle, 4+. Not Kids Category unless you enter it on purpose.",
];

export const OTHER_COMPANY =
  "Different company from Waterdog, Dock Posted, On This Water.";

export const RASCAL_DRAWING =
  "Tiny foreman. Crooked mask. Too-awake eyes. Grey / black / cream fur. Job color is the scarf or the field. Never the fur. Never a teacher. Never a trash-can joke.";

export const SATURDAY_JOBS = [
  "Lemonade Stand",
  "Bake Sale",
  "Car Wash",
  "Blanket Fort",
  "Other",
] as const;

/** Live public shelf. Do not add Job 2 while JOB_TWO_PUBLIC is false. */
export const PUBLIC_JOBS = ["Lemonade Stand"] as const;

export function showJobTwo(photo?: string | null) {
  return JOB_TWO_PUBLIC && Boolean(photo);
}
