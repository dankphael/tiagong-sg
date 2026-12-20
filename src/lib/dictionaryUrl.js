import { preload } from "react-dom";

// The one URL the app fetches the dictionary from. ?v= is a hash of the
// file's contents (next.config.mjs), so it can be cached for a year.
export const DICTIONARY_URL = `/dictionary.json?v=${process.env.DICTIONARY_VERSION}`;

// Call from the layout of a page that loads the dictionary. It adds
// <link rel="preload" as="fetch"> to the HTML, so the browser starts the
// download straight away instead of waiting for the page's JavaScript to
// start up and run loadDictionary(). On a phone on 4G that wait was about
// 2.7 s, spent queued behind fonts and scripts. crossOrigin "anonymous"
// makes the preload match fetch()'s default same-origin request, so the
// fetch reuses it rather than downloading twice.
export function preloadDictionary() {
  preload(DICTIONARY_URL, { as: "fetch", crossOrigin: "anonymous" });
}
