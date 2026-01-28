/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  images: {
    domains: ['localhost'],
  },
  poweredByHeader: false,
  compress: true,
  async redirects() {
    return [
      { source: '/comparison', destination: '/journey/comparison', permanent: false },
    ]
  },
  webpack: (config, { isServer, dev }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
      }
    }
    // Disable webpack disk cache in dev to avoid ENOENT on .pack.gz and chunk mismatches
    if (dev) {
      config.cache = false
    }
    return config
  },
}

module.exports = nextConfig
