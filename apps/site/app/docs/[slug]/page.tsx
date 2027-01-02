import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { IconArrowLeft, IconArrowRight } from '@tabler/icons-react'
import { Text } from '@devalok/shilp-sutra/ui/text'
import { Breadcrumbs } from '@/components/breadcrumbs'
import { CategorySidebar, type CategorySidebarGroup } from '@/components/category-sidebar'
import { Markdown } from '@/components/markdown'
import { OnThisPage, OnThisPageMenu } from '@/components/on-this-page'
import { PageHeader } from '@/components/page-header'
import { PageMarkdownActions } from '@/components/page-markdown-actions'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { sectionsOf } from '@/lib/doc-sections'
import { getAllDocSlugs, getCategoryLabel, getDoc, getDocMeta, groupedDocs } from '@/lib/docs-registry'
import { pageMetadata } from '@/lib/page-metadata'

export async function generateStaticParams() {
  return getAllDocSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const meta = getDocMeta(slug)
  if (!meta) return { title: 'Not found' }
  return pageMetadata({
    path: `/docs/${slug}`,
    title: meta.searchTitle,
    description: meta.description,
    markdown: true,
  })
}

export default async function DocPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const doc = await getDoc(slug)
  if (!doc) notFound()

  const sections = sectionsOf(doc.source)
  const slugs = getAllDocSlugs()
  const idx = slugs.indexOf(slug)
  const prev = idx > 0 ? slugs[idx - 1] : null
  const next = idx < slugs.length - 1 ? slugs[idx + 1] : null

  const grouped = groupedDocs()
  const sidebarGroups: CategorySidebarGroup[] = (['install', 'customize', 'reference', 'troubleshoot'] as const).map((key) => ({
    key,
    label: getCategoryLabel(key),
    items: grouped[key]
      .map((s) => {
        const meta = getDocMeta(s)
        return meta ? { slug: s, title: meta.title } : null
      })
      .filter((d): d is { slug: string; title: string } => d !== null),
  }))

  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-6xl xl:max-w-7xl px-page-x pt-[5.5rem] sm:pt-[5rem] pb-ds-09 grid grid-cols-1 lg:grid-cols-[14rem_minmax(0,1fr)] xl:grid-cols-[14rem_minmax(0,1fr)_11rem] gap-ds-06 lg:gap-ds-09">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <CategorySidebar
              basePath="/docs"
              currentSlug={slug}
              groups={sidebarGroups}
              currentCategory={doc.category}
              navLabel="Docs navigation"
              listLabel="All guides"
            />
          </aside>
          <article className="min-w-0">
            <Breadcrumbs
              items={[
                { label: 'Docs', href: '/docs' },
                { label: doc.title, href: `/docs/${slug}` },
              ]}
            />
            <PageHeader
              title={doc.title}
              subtitle={doc.description}
              meta={
                <PageMarkdownActions href={`/docs/${slug}.md`} />
              }
            />
            <OnThisPageMenu sections={sections} />
            <Markdown source={doc.source.replace(/^#\s+.+\n/, '')} />

            <nav className="mt-ds-12 pt-ds-06 border-t border-surface-border-subtle grid grid-cols-2 gap-ds-04">
              {prev ? (
                <Link
                  href={`/docs/${prev}`}
                  className="flex flex-col items-start gap-ds-02 p-ds-04 rounded-control border border-surface-border-subtle hover:border-surface-border transition-colors duration-fast-01"
                >
                  <span className="inline-flex items-center gap-ds-02 text-ds-xs text-surface-fg-subtle">
                    <IconArrowLeft size={14} /> Previous
                  </span>
                  <Text variant="body-sm" className="text-surface-fg">
                    {getDocMeta(prev)?.title}
                  </Text>
                </Link>
              ) : (
                <div />
              )}
              {next ? (
                <Link
                  href={`/docs/${next}`}
                  className="flex flex-col items-end gap-ds-02 p-ds-04 rounded-control border border-surface-border-subtle hover:border-surface-border transition-colors duration-fast-01 text-right"
                >
                  <span className="inline-flex items-center gap-ds-02 text-ds-xs text-surface-fg-subtle">
                    Next <IconArrowRight size={14} />
                  </span>
                  <Text variant="body-sm" className="text-surface-fg">
                    {getDocMeta(next)?.title}
                  </Text>
                </Link>
              ) : (
                <div />
              )}
            </nav>
          </article>
          <OnThisPage sections={sections} />
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
