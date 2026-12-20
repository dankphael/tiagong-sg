// The Family Recording Link page (ops/tech/family-link.md): private, so
// never indexed, and the token in its URL is never sent on as a referrer.
export const metadata = {
  title: "录音 Record words — tiagongSG",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function FamilyRecordLayout({ children }) {
  return children;
}
