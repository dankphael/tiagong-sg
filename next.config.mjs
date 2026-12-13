/** @type {import('next').NextConfig} */
const nextConfig = {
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
        // Unversioned but effectively static between deploys — a new
        // dictionary build should ship under a new URL/query if it ever
        // needs to bust this cache.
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
