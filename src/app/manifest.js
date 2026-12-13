// Web app manifest (served at /manifest.webmanifest): what lets phones
// install tiagongSG with its own icon, name and full-screen window, and what
// the Play Store wrapper (Phase 2) is built from.
export default function manifest() {
  return {
    id: "/",
    name: "tiagongSG: Singapore dialects",
    short_name: "tiagongSG",
    description: "Learn, hear and record Singapore’s Hokkien, Teochew, Cantonese, Hakka and Hainanese.",
    start_url: "/?source=app",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#1B1511",
    theme_color: "#1B1511",
    lang: "en-SG",
    categories: ["education", "books"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Search the dictionary", short_name: "Dictionary", url: "/dictionary", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Today's challenge", short_name: "Challenge", url: "/learn", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Messages", short_name: "Messages", url: "/messages", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
