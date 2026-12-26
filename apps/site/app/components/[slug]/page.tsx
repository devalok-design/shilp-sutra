import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { IconShieldCheck } from '@tabler/icons-react'
import { Text } from '@devalok/shilp-sutra/ui/text'
import { Breadcrumbs } from '@/components/breadcrumbs'
import { CategorySidebar, type CategorySidebarGroup } from '@/components/category-sidebar'
import { Markdown } from '@/components/markdown'
import { PageHeader } from '@/components/page-header'
import { PreviewCodeTabs } from '@/components/preview-code-tabs'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { FUNCTION_CATEGORIES } from '@/lib/component-categories'
import {
  extractExampleCode,
  findLayerForSlug,
  getComponentDocRaw,
  getRegistry,
  groupByFunction,
  type Layer,
} from '@/lib/component-registry'
import { getPreview, hasPreview } from '@/lib/preview-registry'
import { pageMetadata } from '@/lib/page-metadata'

const LAYER_LABELS: Record<Layer, string> = {
  ui: 'Primitive',
  composed: 'Composed pattern',
  shell: 'Shell',
  ai: 'AI',
}

export async function generateStaticParams() {
  const items = await getRegistry()
  return items.map((item) => ({ slug: item.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const layer = await findLayerForSlug(slug)
  if (!layer) return { title: 'Not found' }
  const items = await getRegistry()
  const item = items.find((i) => i.slug === slug && i.layer === layer)
  if (!item) return { title: 'Not found' }
  return pageMetadata({
    path: `/components/${slug}`,
    title: item.name,
    description: `${item.name} from shilp-sutra. ${item.serverSafe ? 'Server-safe.' : 'Client component.'} Variants: ${item.variants.join(', ') || 'no variant axes'}.`,
  })
}

export default async function ComponentDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const layer = await findLayerForSlug(slug)
  if (!layer) notFound()

  const items = await getRegistry()
  const item = items.find((i) => i.slug === slug && i.layer === layer)
  if (!item) notFound()

  const raw = await getComponentDocRaw(layer, slug)
  if (!raw) notFound()

  // Strip the H1 and the leading bullets block from the markdown — we render
  // those ourselves above the content. What's left starts at the first H2.
  const stripped = raw.replace(/^#\s+.+$/m, '').replace(/^([-*]\s+.+\n)+/m, '').trim()

  // The version history runs longer than the reference on many pages, so it
  // sits in a closed <details> at the end instead of the reading flow.
  const [reference, changes] = stripped.split(/^## Changes\s*$/m)

  const preview = hasPreview(slug) ? getPreview(slug) : null
  const exampleCode = extractExampleCode(raw)

  const grouped = groupByFunction(items)
  const sidebarGroups: CategorySidebarGroup[] = FUNCTION_CATEGORIES.map(({ key, label }) => ({
    key,
    label,
    items: grouped[key].map((c) => ({ slug: c.slug, title: c.name })),
  }))

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-6xl px-page-x pt-[5.5rem] sm:pt-[5rem] pb-ds-09 grid grid-cols-1 lg:grid-cols-[14rem_1fr] gap-ds-06 lg:gap-ds-09">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <CategorySidebar
              basePath="/components"
              currentSlug={slug}
              groups={sidebarGroups}
              currentCategory={item.functionCategory}
              navLabel="Component categories"
            />
          </aside>
          <div className="min-w-0">
          <Breadcrumbs
            items={[
              { label: 'Components', href: '/components' },
              { label: item.name, href: `/components/${slug}` },
            ]}
          />

          <PageHeader
            eyebrow={
              <span className="inline-flex flex-wrap items-center gap-ds-02">
                <span>
                  {item.layer} · {LAYER_LABELS[item.layer]}
                </span>
                {item.serverSafe && (
                  <span className="inline-flex items-center gap-ds-01 rounded-control-inner bg-success-3 text-success-11 px-ds-02 py-[1px] font-mono normal-case tracking-normal">
                    <IconShieldCheck size={12} /> rsc-safe
                  </span>
                )}
              </span>
            }
            title={item.name}
            meta={
              <div className="flex flex-wrap items-center gap-ds-04">
                <code className="text-ds-sm font-mono text-surface-fg-muted">{item.importPath}</code>
              </div>
            }
          />

          {preview ? (
            <>
              <section aria-labelledby="preview" className="mb-ds-09">
                <Text as="h2" id="preview" variant="heading-md" className="text-surface-fg mb-ds-04">
                  Preview
                </Text>
                <PreviewCodeTabs preview={<preview.Hero />} code={exampleCode} />
              </section>
              {preview.Variants && (
                <section aria-labelledby="variants" className="mb-ds-09">
                  <Text as="h2" id="variants" variant="heading-md" className="text-surface-fg mb-ds-04">
                    Variants
                  </Text>
                  <preview.Variants />
                </section>
              )}
            </>
          ) : (
            <section className="mb-ds-09 p-ds-06 rounded-control border border-warning-6 bg-warning-2">
              <Text variant="label-sm" className="text-warning-11">
                Live preview coming
              </Text>
              <Text variant="body-sm" className="text-surface-fg mt-ds-02">
                Hand-curated previews ship in rolling waves.
              </Text>
            </section>
          )}

          <section aria-labelledby="reference">
            <Text as="h2" id="reference" variant="heading-md" className="text-surface-fg mb-ds-04">
              Reference
            </Text>
            <Markdown source={reference} />
          </section>

          {changes && (
            <details className="mt-ds-09 rounded-control border border-surface-border-subtle px-ds-05 py-ds-04">
              <summary className="cursor-pointer text-ds-md font-semibold text-surface-fg">Changes by version</summary>
              <Markdown source={changes} />
            </details>
          )}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
