import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import type { ReactNode } from "react";

import { DEVELOPER, FACE_LINE, MASTER, MISSING_PIECE } from "@/lib/brand";
import { HUES } from "@/lib/hues";
import { SHARE_IMAGE_ALT } from "@/lib/page-share";
import { SHARE_HEIGHT, SHARE_IMAGE_PATH, SHARE_WIDTH } from "@/lib/seo";
import { StandProvider } from "@/lib/stand-store";

import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["500", "600", "800"],
});

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.getwildkit.com"),
  title: {
    default: `Wild Kit — ${FACE_LINE}`,
    template: "%s · Wild Kit",
  },
  description: `${MASTER} ${MISSING_PIECE}`,
  applicationName: DEVELOPER,
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon.svg",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: DEVELOPER,
    statusBarStyle: "default",
  },
  other: {
    "apple-mobile-web-app-capable": "yes",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Wild Kit",
    images: [
      {
        url: SHARE_IMAGE_PATH,
        width: SHARE_WIDTH,
        height: SHARE_HEIGHT,
        alt: SHARE_IMAGE_ALT,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [SHARE_IMAGE_PATH],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: HUES.lemonade.bg,
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${nunito.variable} ${fredoka.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <StandProvider>{children}</StandProvider>
      </body>
    </html>
  );
}
