import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { IconShieldCheck } from '@tabler/icons-react'
import { Text } from '@devalok/shilp-sutra/ui/text'
import { Breadcrumbs } from '@/components/breadcrumbs'
import { CategorySidebar, type CategorySidebarGroup } from '@/components/category-sidebar'
import { Markdown } from '@/components/markdown'
import { OnThisPage, OnThisPageMenu } from '@/components/on-this-page'
import { PageHeader } from '@/components/page-header'
import { PageMarkdownActions } from '@/components/page-markdown-actions'
import { PropsSection } from '@/components/props-section'
import { PreviewCodeTabs } from '@/components/preview-code-tabs'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { Experience } from '@/content/experiences'
import { FUNCTION_CATEGORIES } from '@/lib/component-categories'
import { experienceSections, isExperienceSlug } from '@/lib/component-experiences'
import {
  extractExampleCode,
  findLayerForSlug,
  splitIntro,
  getComponentDocRaw,
  getRegistry,
  groupByFunction,
  type Layer,
} from '@/lib/component-registry'
import { sectionsOf, type Section } from '@/lib/doc-sections'
import { getPreview, hasPreview } from '@/lib/preview-registry'
import { pageMetadata } from '@/lib/page-metadata'

const LAYER_LABELS: Record<Layer, string> = {
  ui: 'Primitive',
  composed: 'Composed pattern',
  shell: 'Shell',
  ai: 'AI',
}

/** Whole sentences of the summary that fit a search result, then the package name if there is room. */
function metaDescription(summary: string) {
  let out = ''
  for (const sentence of summary.split(/(?<=[.!?])\s+/)) {
    if (out && out.length + sentence.length > 155) break
    out = out ? `${out} ${sentence}` : sentence
  }
  const suffix = ' A React component from the Shilp Sutra design system.'
  return out.length + suffix.length <= 160 ? out + suffix : out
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
    description: metaDescription(item.summary),
    markdown: true,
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

  // The H1, header bullets and opening paragraph are rendered in the page header.
  const { rest: stripped } = splitIntro(raw)

  // The version history runs longer than the reference on many pages, so it
  // sits in a closed <details> at the end instead of the reading flow.
  const [reference, changes] = stripped.split(/^## Changes\s*$/m)
  const [beforeProps, fromProps] = reference.split(/^## Props\s*$/m)
  const afterPropsAt = fromProps?.search(/^## /m) ?? -1
  const props = afterPropsAt < 0 ? fromProps : fromProps.slice(0, afterPropsAt)
  const afterProps = afterPropsAt < 0 ? '' : fromProps.slice(afterPropsAt)
  const defaults = reference.match(/^## Defaults\s*$([\s\S]*?)(?=^## |(?![\s\S]))/m)?.[1] ?? ''

  const experience = isExperienceSlug(slug) ? slug : null
  const preview = !experience && hasPreview(slug) ? getPreview(slug) : null
  const exampleCode = extractExampleCode(raw)

  const sections: Section[] = [
    ...(experience ? experienceSections(experience) : []),
    ...(preview ? [{ id: 'preview', label: 'Preview' }] : []),
    ...(preview?.Variants ? [{ id: 'variants', label: 'Variants' }] : []),
    // Two docs have a Variants heading of their own, below the live ones.
    ...sectionsOf(reference).filter((s) => !(s.id === 'variants' && preview?.Variants)),
    ...(changes ? [{ id: 'changes', label: 'Changes by version' }] : []),
  ]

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
        <div className="mx-auto max-w-6xl xl:max-w-7xl px-page-x pt-[5.5rem] sm:pt-[5rem] pb-ds-09 grid grid-cols-1 lg:grid-cols-[14rem_minmax(0,1fr)] xl:grid-cols-[14rem_minmax(0,1fr)_11rem] gap-ds-06 lg:gap-ds-09">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <CategorySidebar
              basePath="/components"
              currentSlug={slug}
              groups={sidebarGroups}
              currentCategory={item.functionCategory}
              navLabel="Component categories"
              listLabel="All components"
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
            title={item.name}
            subtitle={item.summary}
            meta={
              <div className="flex flex-col gap-ds-04">
              <div className="flex flex-wrap items-center gap-ds-04">
                <span className="inline-flex flex-wrap items-center gap-ds-02 text-ds-sm text-surface-fg-muted">
                  <span>
                    {item.layer} · {LAYER_LABELS[item.layer]}
                  </span>
                  {item.serverSafe && (
                    <span className="inline-flex items-center gap-ds-01 rounded-control-inner bg-success-3 text-success-11 px-ds-02 py-px font-mono">
                      <IconShieldCheck size={12} /> rsc-safe
                    </span>
                  )}
                </span>
                <code className="text-ds-sm font-mono text-surface-fg-muted">{item.importPath}</code>
              </div>
              <PageMarkdownActions href={`/components/${slug}.md`} />
              </div>
            }
          />

          <OnThisPageMenu sections={sections} />

          {experience ? (
            <Experience slug={experience} />
          ) : preview ? (
            <>
              <section aria-labelledby="preview" className="mb-ds-09">
                <Text as="h2" id="preview" variant="heading-md" className="scroll-mt-24 text-surface-fg mb-ds-04">
                  Preview
                </Text>
                <PreviewCodeTabs preview={<preview.Hero />} code={exampleCode} />
              </section>
              {preview.Variants && (
                <section aria-labelledby="variants" className="mb-ds-09">
                  <Text as="h2" id="variants" variant="heading-md" className="scroll-mt-24 text-surface-fg mb-ds-04">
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

          <section id="reference" aria-label="Reference" className="scroll-mt-24">
            <Markdown source={beforeProps} />
            {props && <PropsSection body={props} defaults={defaults} name={item.name} />}
            <Markdown source={afterProps} />
          </section>

          {changes && (
            <details id="changes" className="scroll-mt-24 mt-ds-09 rounded-control border border-surface-border-subtle px-ds-05 py-ds-04">
              <summary className="cursor-pointer text-ds-md font-semibold text-surface-fg">Changes by version</summary>
              <Markdown source={changes} />
            </details>
          )}
          </div>
          <OnThisPage sections={sections} />
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
