import localFont from "next/font/local";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";
import { Nav } from "@/components/Nav";
import MobileTabBar from "@/components/MobileTabBar";
import { Footer } from "@/components/Footer";
import { XpToastHost } from "@/components/XpToast";
import AppInstall from "@/components/AppInstall";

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

// Brush-like Kai face, only for the Chinese written into the site itself:
// headings, seals, dialect names (~60 characters, 16 KB per weight; see
// scripts/subset_display_font.py). Dictionary words and examples use the
// phone's own Chinese font (--font-chinese in globals.css), which costs
// nothing to download; the full web font was 2.3 MB on the dictionary page.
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
  title: "tiagongSG",
  description: "Learn, hear and record Singapore\u2019s Hokkien, Teochew, Cantonese, Hakka and Hainanese.",
  icons: {
    icon: { url: "/logo/08-app-icon-large.png", type: "image/png" },
    apple: { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
  },
  // Home-screen app on iPhone: full-screen, with its own name under the icon.
  appleWebApp: { capable: true, title: "tiagongSG", statusBarStyle: "black-translucent" },
  openGraph: {
    title: "tiagongSG",
    description: "Preserve Singapore's Chinese dialect heritage",
    type: "website",
    url: "/",
    siteName: "tiagongSG",
    images: [{ url: "/images/og-image.jpg", width: 1200, height: 630, alt: "A Singapore shophouse street with clan-association signboards" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "tiagongSG",
    description: "Preserve Singapore's Chinese dialect heritage",
    images: ["/images/og-image.jpg"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${sourceSans.variable} ${romanisation.variable} ${wenKaiDisplay.variable}`}
    >
      <body className="app-shell">
        <AppProvider>
          <Nav />
          {children}
          <Footer />
          <MobileTabBar />
          <XpToastHost />
          <AppInstall />
        </AppProvider>
      </body>
    </html>
  );
}
