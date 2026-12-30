import type { NextConfig } from "next";

import { SITE_REDIRECTS } from "./lib/redirects";

// Flag-off builds resolve the lemonade email gate to a server stub, so the page ships no sign-up chunk.
const sheetForEmailOff = process.env.EMAIL_FORM_PUBLIC !== "true";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  turbopack: sheetForEmailOff
    ? {
        resolveAlias: {
          "@/components/sheet-for-email": "./components/sheet-for-email-off.tsx",
        },
      }
    : {},
  async redirects() {
    return SITE_REDIRECTS;
  },
};

export default nextConfig;
