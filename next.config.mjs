/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    agentUpgrade: 'security',
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    unoptimized: true,
  },
  // v0-cms reads `.v0-cms` with `fs`, which file tracing cannot see, so deployed functions
  // lack the content unless it is listed here. `/` is rebuilt at runtime and shows CMS notes,
  // so without the content the first revalidation would drop them from the page.
  outputFileTracingIncludes: {
    '/*': ['./.v0-cms/**/*.md'],
  },
  // Temporary, so browsers do not cache them if these paths are reused.
  async redirects() {
    return [
      { source: '/portfolio', destination: '/results', permanent: false },
      { source: '/lab', destination: '/', permanent: false },
    ]
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
        ],
      },
    ]
  },
}

export default nextConfig
