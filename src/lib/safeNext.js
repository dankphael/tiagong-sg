// Where to go after signing in, from ?next=. Anyone can write that address,
// so only a path on this site is allowed: never another site.
const HERE = "https://site.invalid";

export function safeNext(raw) {
  if (!raw || typeof raw !== "string" || !raw.startsWith("/")) return null;
  try {
    // Browsers read "/\x" as "//x", which is another site.
    const url = new URL(raw, HERE);
    if (url.origin !== HERE) return null;
    // Tidying "/.//x" or "/a/..//x" leaves "//x", so check the result too.
    const path = url.pathname + url.search + url.hash;
    // Next's own name for the 404 page: never somewhere to land.
    if (url.pathname.startsWith("/_not-found")) return null;
    return path.startsWith("//") ? null : path;
  } catch {
    return null;
  }
}
