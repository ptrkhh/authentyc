/** @type {import('next').NextConfig} */
const nextConfig = {
  // The QuickJS build inlines its WebAssembly in a string that the minifier breaks, so Node loads it as is.
  serverExternalPackages: ['quickjs-emscripten-core', '@jitl/quickjs-singlefile-cjs-release-sync'],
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
