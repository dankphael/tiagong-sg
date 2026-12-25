import { useSyncExternalStore } from "react";
import { readTextScale, setTextScale, subscribeTextScale } from "@/lib/textSize";

// A−/A+ on the big recording screens: the site-wide setting, so a press
// resizes the whole page at once. The first render matches the server's
// HTML, then React switches to the saved size.
export function useTextScale() {
  return [useSyncExternalStore(subscribeTextScale, readTextScale, () => 1), setTextScale];
}
