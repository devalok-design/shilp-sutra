import { BelowFold } from '@/components/below-fold'
import { Hero } from '@/components/hero'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import type { Metadata } from 'next'
import { SHILP_SUTRA_VERSION } from '@/lib/version'

// The home page's own canonical. The root layout no longer sets one, because
// Next inherited it into every route (see app/layout.tsx).
export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

// What the project IS, for search engines and answer engines (SEO estate audit
// 2026-12-03: no JSON-LD anywhere on the site). Every value is a fact already
// published elsewhere: the description is packages/core/package.json's, the
// repository is the one package.json names, the publisher is devalok.in's own
// Organization @id so the two sites resolve to one entity.
const SOURCE_CODE_LD = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareSourceCode',
  '@id': 'https://shilp-sutra.devalok.in/#source',
  name: 'Shilp Sutra',
  alternateName: ['shilp-sutra', 'ShilpSutra'],
  description:
    'Devalok Design System — accessible React components, OKLCH design tokens, and Tailwind 4 CSS-first setup. Ships with AI-agent setup recipes.',
  url: 'https://shilp-sutra.devalok.in/',
  codeRepository: 'https://github.com/devalok-design/shilp-sutra',
  programmingLanguage: 'TypeScript',
  runtimePlatform: 'React',
  license: 'https://opensource.org/licenses/MIT',
  version: SHILP_SUTRA_VERSION,
  sameAs: ['https://www.npmjs.com/package/@devalok/shilp-sutra'],
  publisher: {
    '@type': 'Organization',
    '@id': 'https://devalok.in/#organization',
    name: 'Devalok',
    url: 'https://devalok.in',
  },
}

// The name Google shows above the result. Without it, it guesses from the domain.
const WEBSITE_LD = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': 'https://shilp-sutra.devalok.in/#website',
  name: 'Shilp Sutra',
  alternateName: ['shilp-sutra', 'ShilpSutra'],
  url: 'https://shilp-sutra.devalok.in/',
  publisher: { '@id': 'https://devalok.in/#organization' },
}

/**
 * Landing flow. Only the lander (header + full-height hero) paints on load; the
 * rest is deferred via <BelowFold> (lazy chunks, mounted on scroll/idle) for a
 * faster first paint. Section order + rationale per
 * docs/copy/shilp-sutra-copy-context.md §2/§5/§6/§7:
 *
 *   1. Hero              — what we are (full viewport height)
 *   — below the fold (lazy) —
 *   2. StackSupport      — framework strip; kills the "my stack?" doubt (§6)
 *   3. UnifiedCanvas     — six industries in one tabbed canvas, all live
 *   4. ButtonShowcase    — one component, ten worlds (close-up craft)
 *   5. BuiltWith         — Devalok's own products carrying shilp-sutra
 *   6. ComponentShowcase — curated grid of components in context
 *   7. FeatureGrid       — three pillars + builder promise
 *   8. AgentCallout      — teaser; full pitch at /agents
 *   9. DevalokBlock      — who's behind this, with a quiet link to devalok.in
 */
export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        // `<` escaped so no string value can close the script element.
        dangerouslySetInnerHTML={{ __html: JSON.stringify([WEBSITE_LD, SOURCE_CODE_LD]).replace(/</g, '\\u003c') }}
      />
      <SiteHeader />
      <main id="main" className="flex-1">
        <Hero />
        <BelowFold />
      </main>
      <SiteFooter />
    </>
  )
}
