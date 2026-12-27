import type { Metadata } from 'next'

const MAX_DESCRIPTION = 160

/** Search results cut long descriptions mid-word, so keep the whole sentences that fit. */
function fitDescription(text: string): string {
  if (text.length <= MAX_DESCRIPTION) return text
  let kept = ''
  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    const next = kept ? `${kept} ${sentence}` : sentence
    if (next.length > MAX_DESCRIPTION) break
    kept = next
  }
  return kept || text
}

/**
 * Per-page metadata: canonical, Open Graph and Twitter from one call.
 *
 * Next replaces a parent's `openGraph` object wholesale, never merging it, so a
 * page that set only `title` and `description` still shared the home page's
 * og:title and og:url (161 pages, crawled 2026-12-26). Every route except the
 * home page goes through this.
 *
 * `path` is site-relative; metadataBase in app/layout.tsx makes it absolute.
 */
export function pageMetadata({
  path,
  title,
  description: fullDescription,
  markdown,
}: {
  path: string
  title: string
  description: string
  /** The page's markdown is at `path` plus .md. */
  markdown?: boolean
}): Metadata {
  const description = fitDescription(fullDescription)
  const fullTitle = `${title} · Shilp Sutra`
  return {
    title,
    description,
    alternates: { canonical: path, ...(markdown && { types: { 'text/markdown': `${path}.md` } }) },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName: 'Shilp Sutra',
      locale: 'en_US',
      type: 'website',
      images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'shilp-sutra. Your brand. Every component. Out of the box.' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      creator: '@devalok_in',
      images: ['/opengraph-image'],
    },
  }
}
