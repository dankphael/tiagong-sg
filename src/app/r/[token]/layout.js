// The Family Recording Link page (ops/tech/family-link.md): private, so
// never indexed, and the token in its URL is never sent on as a referrer.
// The preview WhatsApp shows is the same for every link: no names, no
// dialect, and no og:url (it would repeat the private address).
const title = "用您的方言录几个词 Record a few words in your dialect";
const description = "这是您的家人为您做的链接。不用登入。Someone in your family made this link for you. No account needed.";
const image = { url: "/images/family-link-share.jpg", width: 1200, height: 630, alt: "An older person's hands and a younger person's hands meeting across a tea table" };

export const metadata = {
  title: "录音 Record words — tiagongSG",
  description,
  robots: { index: false, follow: false },
  referrer: "no-referrer",
  openGraph: { title, description, type: "website", siteName: "tiagongSG", images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image.url] },
};

export default function FamilyRecordLayout({ children }) {
  return children;
}
