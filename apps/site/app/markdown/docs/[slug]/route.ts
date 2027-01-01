import { getAllDocSlugs, getDoc } from '@/lib/docs-registry'
import { markdownResponse } from '@/lib/markdown-response'

/** /docs/<slug>.md, through a rewrite in next.config.ts. */
export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return getAllDocSlugs().map((slug) => ({ slug }))
}

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const doc = await getDoc(slug)
  if (!doc) return new Response('Not found\n', { status: 404 })
  return markdownResponse(doc.source, `/docs/${slug}`)
}
