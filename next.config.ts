import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Vercel's image optimizer returns 402 once the plan's quota is used up, so
  // serve the files in public/ as they are. Compress new images before adding them.
  images: { unoptimized: true },
  // ADK lazily requires optional Google Cloud telemetry packages that are not
  // installed; loading it with Node's require keeps the bundler from failing on them.
  serverExternalPackages: ['@google/adk'],
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        {
          key: 'Permissions-Policy',
          value: 'camera=(), microphone=(), geolocation=()',
        },
      ],
    },
  ],
};

export default nextConfig;
