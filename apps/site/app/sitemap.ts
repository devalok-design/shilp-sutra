import type { MetadataRoute } from 'next'
import { getRegistry } from '@/lib/component-registry'
import { getAllBlocks } from '@/lib/blocks-registry'
import { getAllShowcases } from '@/lib/showcase-registry'
import { getAllDocSlugs } from '@/lib/docs-registry'
import { getPresetSlugs } from '@/lib/presets-registry'
import { CLOSES_AT, isOpen } from '@/lib/buildathon'

const SITE_URL = 'https://shilp-sutra.devalok.in'

/**
 * Built once, at deploy. This route used to revalidate every 900s for the
 * buildathon deadline, but that passed on 2026-08-04, so isOpen() is false at
 * every build from now on and freezing it is correct. Revalidating was also
 * unsafe on Workers: getRegistry() reads the docs from disk, the Worker has no
 * filesystem, and its catch turns that into an EMPTY component list, which a
 * background regeneration would then cache as the live sitemap (2026-11-29).
 */
export const dynamic = 'force-static'

/**
 * Auto-generated sitemap. Lists every static route the site renders, plus
 * dynamic per-component, per-doc, per-block, per-preset, and per-showcase pages.
 *
 * No `lastModified`: it was the build time on every URL, and a date that moves
 * on every deploy teaches crawlers to ignore the field.
 *
 * Next 15 routes `/sitemap.xml` to this export at build time.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const buildathonIsOpen = isOpen()
  const components = await getRegistry()
  const blocks = getAllBlocks()
  const showcases = getAllShowcases()

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${SITE_URL}/components`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/showcase`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/theming`, changeFrequency: 'monthly', priority: 0.95 },
    { url: `${SITE_URL}/agents`, changeFrequency: 'monthly', priority: 0.8 },
    // Time-boxed, and self-demoting rather than a manual TODO: while entries are
    // open this is a daily-changing landing page worth a high priority; once they
    // close the URL still resolves (it carries the result), so it stays listed but
    // stops claiming freshness or competing with the docs for crawl budget.
    buildathonIsOpen
      ? { url: `${SITE_URL}/buildathon`, changeFrequency: 'daily', priority: 0.9 }
      : {
          url: `${SITE_URL}/buildathon`,
          lastModified: new Date(CLOSES_AT),
          changeFrequency: 'yearly',
          priority: 0.5,
        },
    { url: `${SITE_URL}/docs`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/presets`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/figma-make`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/aurora`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/lotus`, changeFrequency: 'monthly', priority: 0.5 },
  ]

  const componentRoutes: MetadataRoute.Sitemap = components.map((c) => ({
    url: `${SITE_URL}/components/${c.slug}`,
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  const docRoutes: MetadataRoute.Sitemap = getAllDocSlugs().map((slug) => ({
    url: `${SITE_URL}/docs/${slug}`,
    changeFrequency: 'monthly',
    priority: 0.8,
  }))

  const presetRoutes: MetadataRoute.Sitemap = getPresetSlugs().map((slug) => ({
    url: `${SITE_URL}/presets/${slug}`,
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  const blockRoutes: MetadataRoute.Sitemap = blocks.map((b) => ({
    url: `${SITE_URL}/blocks/${b.slug}`,
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  const showcaseRoutes: MetadataRoute.Sitemap = showcases.map((s) => ({
    url: `${SITE_URL}/showcase/${s.slug}`,
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  return [...staticRoutes, ...docRoutes, ...componentRoutes, ...blockRoutes, ...presetRoutes, ...showcaseRoutes]
}
