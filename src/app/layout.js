import { Fraunces, Source_Sans_3, LXGW_WenKai_TC, Noto_Serif_SC } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";
import { Nav } from "@/components/Nav";
import MobileTabBar from "@/components/MobileTabBar";
import { Footer } from "@/components/Footer";
import { XpToastHost } from "@/components/XpToast";
import AppInstall from "@/components/AppInstall";
import ReferralCounter from "@/components/ReferralCounter";
import BirthdatePrompt from "@/components/BirthdatePrompt";
import GuidelinesPrompt from "@/components/GuidelinesPrompt";

// Display serif for headings: soft, slightly wonky optical sizes read as
// hand-set signage rather than a template serif.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "opsz"],
});

const sourceSans = Source_Sans_3({
  variable: "--font-source-sans",
  subsets: ["latin"],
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

// Brush-like Kai face for Chinese characters. Its CJK glyphs load on demand
// (per unicode-range), so it is not preloaded.
const wenKai = LXGW_WenKai_TC({
  variable: "--font-wenkai",
  subsets: ["latin"],
  weight: ["400", "700"],
  preload: false,
});

// Fallback for any character WenKai lacks.
const notoSerifSC = Noto_Serif_SC({
  variable: "--font-noto-serif-sc",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  preload: false,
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
    icon: { url: "/logo/08-app-icon-large.png", type: "image/png" },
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
      className={`${fraunces.variable} ${sourceSans.variable} ${romanisation.variable} ${wenKai.variable} ${notoSerifSC.variable}`}
    >
      <body className="app-shell">
        <AppProvider>
          <Nav />
          {children}
          <Footer />
          <MobileTabBar />
          <XpToastHost />
          <AppInstall />
          <ReferralCounter />
          <BirthdatePrompt />
          <GuidelinesPrompt />
        </AppProvider>
      </body>
    </html>
  );
}
