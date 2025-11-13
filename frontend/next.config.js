/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    API_URL: process.env.API_URL || 'http://localhost:3000',
    WS_URL: process.env.WS_URL || 'ws://localhost:3001',
    DOMAIN: process.env.DOMAIN || 'zapcrest.cab'
  }
}

module.exports = nextConfig
