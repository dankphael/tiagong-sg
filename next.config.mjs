import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

// The dictionary is cached for a year (see headers below), so the app
// fetches it as /dictionary.json?v=<hash of its contents>: a changed
// dictionary gets a new URL and every visitor picks it up on the next deploy.
const DICTIONARY_VERSION = createHash('sha256')
  .update(readFileSync(new URL('./public/dictionary.json', import.meta.url)))
  .digest('hex')
  .slice(0, 12);

// The home hero says "0 of N words recorded"; N is counted here, once per
// build, so the home page doesn't have to fetch the dictionary for it.
const DICTIONARY_WORD_COUNT = String(
  JSON.parse(readFileSync(new URL('./public/dictionary.json', import.meta.url), 'utf8')).words?.length || 0,
);

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // No 2048/3840 widths: the largest picture is 2400px wide and phones
    // never need more than ~1200. The live hero was fetched at w=3840.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
  },
  env: {
    DICTIONARY_VERSION,
    DICTIONARY_WORD_COUNT,
    // See src/lib/guestRecording.js. Missing or anything else means off.
    GUEST_RECORDING: process.env.GUEST_RECORDING === 'on' ? 'on' : 'off',
  },
  // /api/word-of-the-day reads these with fs, which the file tracer can't
  // see on its own; without this they'd be missing on Vercel.
  outputFileTracingIncludes: {
    '/api/word-of-the-day': ['./public/word-of-the-day.json', './public/dictionary.json'],
  },
  // The old Network page was split up: messages moved to /messages and the
  // directory to Community → People. Keep old links (and the chat links in
  // past notifications) working. Query strings pass through, so
  // /network?view=chats&c=12 lands on /messages?view=chats&c=12.
  async redirects() {
    return [
      { source: '/network', has: [{ type: 'query', key: 'view', value: 'chats' }], destination: '/messages', permanent: false },
      { source: '/network', has: [{ type: 'query', key: 'view', value: 'mentorships' }], destination: '/messages?view=requests', permanent: false },
      { source: '/network', destination: '/community/people', permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin-allow-popups',
          },
        ],
      },
      {
        // Family Recording Links (ops/tech/family-link.md): the token in
        // the URL must never leave as a referrer.
        source: '/r/:path*',
        headers: [{ key: 'Referrer-Policy', value: 'no-referrer' }],
      },
      {
        // The service worker (public/sw.js) must never be served stale, or
        // phones keep running an old copy. It may only load same-origin code.
        source: '/sw.js',
        headers: [
          { key: 'Content-Type', value: 'application/javascript; charset=utf-8' },
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
          { key: 'Content-Security-Policy', value: "default-src 'self'; script-src 'self'" },
        ],
      },
      {
        // Safe to cache for a year: the app always asks for it with
        // ?v=<content hash> (DICTIONARY_VERSION above), so new contents
        // mean a new URL.
        source: '/dictionary.json',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
