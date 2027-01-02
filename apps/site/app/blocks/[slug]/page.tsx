import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { BlockDetailShell } from '@/components/block-detail-shell'
import { PageHeader } from '@/components/page-header'
import { BreadcrumbJsonLd } from '@/components/breadcrumbs'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { getBlock, getBlockSlugs, getBlockSource } from '@/lib/blocks-registry'
import { pageMetadata } from '@/lib/page-metadata'

export async function generateStaticParams() {
  return getBlockSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const block = getBlock(slug)
  if (!block) return { title: 'Not found' }
  return pageMetadata({ path: `/blocks/${slug}`, title: block.title, description: block.description })
}

export default async function BlockDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const block = getBlock(slug)
  if (!block) notFound()

  const source = (await getBlockSource(slug)) ?? '// source unavailable'
  const { Component } = block

  return (
    <>
      <BreadcrumbJsonLd items={[{ label: 'Showcase', href: '/showcase' }, { label: block.title, href: `/blocks/${slug}` }]} />
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-6xl px-page-x pt-[5.5rem] sm:pt-[5rem] pb-ds-09">
          <nav aria-label="Breadcrumb" className="mb-ds-06">
            <Link
              href="/blocks"
              className="inline-flex items-center gap-ds-02 text-ds-sm text-surface-fg-muted hover:text-surface-fg transition-colors duration-fast-01"
            >
              ← All blocks
            </Link>
          </nav>

          <PageHeader
            title={block.title}
            description={block.description}
            meta={
              <span className="text-ds-sm text-surface-fg-muted">
                Block · {block.tags[0] ?? 'pattern'}
              </span>
            }
          />

          <BlockDetailShell source={source} uses={block.uses}>
            <Component />
          </BlockDetailShell>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
