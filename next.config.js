/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Native module must be loaded by Node at runtime, not bundled by webpack
    serverComponentsExternalPackages: ["better-sqlite3", "web-push"],
  },
}

module.exports = nextConfig
