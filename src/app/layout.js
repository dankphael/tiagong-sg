import { TEXT_SCALE_BOOT, MEMBER_BOOT } from "@/lib/textSize";
import localFont from "next/font/local";
import "./globals.css";
import "./print-pages.css";
import { AppProvider } from "@/components/AppProvider";
import { Nav } from "@/components/Nav";
import MobileTabBar from "@/components/MobileTabBar";
import { Footer } from "@/components/Footer";
import { XpToastHost } from "@/components/XpToast";
import AppInstall from "@/components/AppInstall";
import NameCard from "@/components/NameCard";
import ReferralCounter from "@/components/ReferralCounter";
import BirthdatePrompt from "@/components/BirthdatePrompt";
import GuidelinesPrompt from "@/components/GuidelinesPrompt";

// All fonts are committed files in src/fonts (licences in
// LICENSE-fonts.txt), so builds never download from Google Fonts. Those
// downloads failed previews more than once.

// Display serif for headings: soft, slightly wonky optical sizes read as
// hand-set signage rather than a template serif. Variable: weight, SOFT, opsz.
const fraunces = localFont({
  variable: "--font-fraunces",
  src: "../fonts/fraunces-latin.woff2",
  weight: "100 900",
  adjustFontFallback: "Times New Roman",
});

const sourceSans = localFont({
  variable: "--font-source-sans",
  src: "../fonts/source-sans-3-latin.woff2",
  weight: "200 900",
});

// Romanisation (Peh-oe-ji, Jyutping, IPA). Google's pre-split Source Sans 3
// files leave out U+030D and U+0358, which Peh-oe-ji needs (a̍, o͘), so this
// is a self-hosted subset that has every character in the dictionary.
// See src/fonts/LICENSE-romanisation.txt.
const romanisation = localFont({
  variable: "--font-romanisation",
  src: [
    { path: "../fonts/romanisation-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/romanisation-600.woff2", weight: "600", style: "normal" },
    { path: "../fonts/romanisation-700.woff2", weight: "700", style: "normal" },
  ],
});

// Brush-like Kai face, only for big headings, seals and the logo (~60
// characters, 17 KB per weight; see scripts/subset_display_font.py). All
// other Chinese uses the phone's own font (--font-chinese in globals.css),
// which costs nothing to download.
const wenKaiDisplay = localFont({
  variable: "--font-wenkai",
  src: [
    { path: "../fonts/wenkai-display-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/wenkai-display-700.woff2", weight: "700", style: "normal" },
  ],
  adjustFontFallback: false,
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  // Lets the phone bottom bar (MobileTabBar) sit above the iPhone home
  // indicator via env(safe-area-inset-bottom). Pinch-zoom stays allowed.
  viewportFit: "cover",
  // Colours the phone's status bar to match the dark top bar.
  themeColor: "#1B1511",
};

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://tiagongsg.com"),
  // The home page's title and description (ops/marketing/seo-and-sharing.md);
  // other pages set their own in their layout.js.
  title: "Learn Hokkien, Teochew & Cantonese | tiagongSG",
  description: "Learn Hokkien, Teochew, Cantonese, Hakka and Hainanese with your family: games, a dictionary of 1,000 words, and your own recordings. Free, no ads.",
  icons: {
    icon: [
      { url: "/icons/brand-seal-app-icon.svg", sizes: "any", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    // iPhones can't use an SVG here.
    apple: { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
  },
  // Home-screen app on iPhone: full-screen, with its own name under the icon.
  appleWebApp: { capable: true, title: "tiagongSG", statusBarStyle: "black-translucent" },
  openGraph: {
    title: "Learn Hokkien, Teochew & Cantonese | tiagongSG",
    description: "Learn Hokkien, Teochew, Cantonese, Hakka and Hainanese with your family: games, a dictionary of 1,000 words, and your own recordings. Free, no ads.",
    type: "website",
    url: "/",
    siteName: "tiagongSG",
    images: [{ url: "/images/og-image.jpg", width: 1200, height: 630, alt: "A Singapore shophouse street with clan-association signboards" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Learn Hokkien, Teochew & Cantonese | tiagongSG",
    description: "Learn Hokkien, Teochew, Cantonese, Hakka and Hainanese with your family: games, a dictionary of 1,000 words, and your own recordings. Free, no ads.",
    images: ["/images/og-image.jpg"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning /* the text-size script sets its font size before React starts */
      className={`${fraunces.variable} ${sourceSans.variable} ${romanisation.variable} ${wenKaiDisplay.variable}`}
    >
      <body className="app-shell">
        <a href="#main-content" className="skip-link">Skip to main content</a>
        {/* A plain script, so it runs before anything below it is drawn. next/script
            only queues it until React loads, and the page visibly jumped in size. */}
        <script id="boot" dangerouslySetInnerHTML={{ __html: TEXT_SCALE_BOOT + MEMBER_BOOT }} />
        <AppProvider>
          <Nav />
          {/* The only <main> on the site: pages use a plain wrapper. */}
          <main id="main-content" tabIndex={-1}>{children}</main>
          <Footer />
          <MobileTabBar />
          <XpToastHost />
          <AppInstall />
          <NameCard />
          <ReferralCounter />
          <BirthdatePrompt />
          <GuidelinesPrompt />
        </AppProvider>
      </body>
    </html>
  );
}
