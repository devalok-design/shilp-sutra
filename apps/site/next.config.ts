import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { NextConfig } from 'next'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = join(here, '..', '..')

// Read shilp-sutra core version at build time so site chips don't drift.
// Exposed as NEXT_PUBLIC_* so client components (SiteHeader, Hero) can read
// it without an fs hop at runtime.
const corePkg = JSON.parse(
  readFileSync(join(repoRoot, 'packages', 'core', 'package.json'), 'utf8'),
) as { version: string }

// Standalone packaging is enabled only when building inside Docker (Railway).
// Windows can't create the symlinks Next 15's standalone tracer needs, so
// local `pnpm -F site build` skips it. Dockerfile sets BUILD_STANDALONE=1.
const standalone = process.env.BUILD_STANDALONE === '1'

const config: NextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_SHILP_SUTRA_VERSION: corePkg.version,
  },
  // Build-time lint runs the root monorepo's flat config, which references
  // `react-hooks/exhaustive-deps` — a rule provided by a plugin not installed
  // inside apps/site. Lint runs in CI / pre-publish-audit; skipping during
  // Next build keeps shipping unblocked.
  eslint: { ignoreDuringBuilds: true },
  ...(standalone
    ? {
        output: 'standalone' as const,
        // Standalone tracing must walk up to the monorepo root so workspace
        // dependencies (`@devalok/shilp-sutra` and its dist/) are included.
        outputFileTracingRoot: repoRoot,
      }
    : {}),
  transpilePackages: ['@devalok/shilp-sutra'],
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'assets.devalok.in' },
    ],
  },
  experimental: {
    optimizePackageImports: ['@tabler/icons-react'],
  },
  async redirects() {
    return [
      // Chip was removed from the package; Badge took over its use case.
      { source: '/components/chip', destination: '/components/badge', permanent: true },
      // Internal parts had pages of their own; they cannot be imported.
      { source: '/components/button-processing', destination: '/components/button', permanent: true },
      {
        source: '/components/data-table-:part(body|bulk-actions|card|context|header|pagination)',
        destination: '/components/data-table',
        permanent: true,
      },
    ]
  },
  // The markdown of a component or guide page is at its address plus .md.
  async rewrites() {
    return [{ source: '/:section(components|docs)/:slug.md', destination: '/markdown/:section/:slug' }]
  },
  // The Preset Library registry lives as static files in public/r/ (generated
  // by scripts/build-registry.mjs at prebuild). Open CORS so the shadcn CLI,
  // the shilp-sutra MCP, and browser-based registry viewers can fetch it.
  async headers() {
    return [
      {
        source: '/r/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET, OPTIONS' },
          { key: 'Cache-Control', value: 'public, s-maxage=300, stale-while-revalidate=86400' },
        ],
      },
    ]
  },
  // NOTE: /mcp is proxied by app/mcp/route.ts (runtime env read), NOT a
  // rewrite here — rewrites bake at build time and Docker builds don't see
  // Railway service variables unless declared as ARGs.
}

export default config
