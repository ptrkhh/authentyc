/** @type {import('next').NextConfig} */
const nextConfig = {
  // Titles, canonical links and share cards belong in <head> for every visitor, not only the bots Next.js knows.
  htmlLimitedBots: /.*/,
  // The judge starts this file as a thread by its path, so the build cannot see that it and QuickJS are needed.
  outputFileTracingIncludes: {
    '/api/**': ['./lib/worktest/judge-worker.mjs', './node_modules/quickjs-emscripten-core/**', './node_modules/@jitl/**'],
    // The link previews read this font by its path too (lib/og.tsx).
    '/lvc/**': ['./app/fonts/Geist-ExtraBold.ttf'],
  },
  // Enable file watching for WSL2 (Windows filesystem mounted in Linux)
  webpack: (config) => {
    config.watchOptions = {
      poll: 3000, // Check for changes every 3 seconds (less aggressive)
      aggregateTimeout: 500,
      ignored: ['**/node_modules', '**/.git', '**/.next'],
    };
    return config;
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'epdjtermjtfijzmhxzoo.supabase.co',
      },
    ],
  },
};

export default nextConfig;
