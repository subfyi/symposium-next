const isProd = process.env.STAGE !== 'TEST' && process.env.NODE_ENV === 'production'
const endpoint = process.env.ENDPOINT || process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5088/api'
const domain = process.env.DOMAIN || process.env.NEXT_PUBLIC_SITE_URL || (isProd ? 'https://iseser.com' : 'http://localhost:3000')

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  turbopack: {root: __dirname},
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || endpoint,
    DOMAIN: domain,
    NEXT_PUBLIC_SITE_URL: domain
  },
  trailingSlash: true,
  typescript: {
    ignoreBuildErrors: true
  }
}

module.exports = nextConfig
