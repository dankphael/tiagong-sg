import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

// The dictionary is cached for a year (see headers below), so the app
// fetches it as /dictionary.json?v=<hash of its contents>: a changed
// dictionary gets a new URL and every visitor picks it up on the next deploy.
const DICTIONARY_VERSION = createHash('sha256')
  .update(readFileSync(new URL('./public/dictionary.json', import.meta.url)))
  .digest('hex')
  .slice(0, 12);

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    DICTIONARY_VERSION,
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
