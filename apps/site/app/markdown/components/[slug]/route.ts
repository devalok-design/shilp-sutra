import { findLayerForSlug, getComponentDocRaw, getRegistry } from '@/lib/component-registry'
import { markdownResponse } from '@/lib/markdown-response'

/** /components/<slug>.md, through a rewrite in next.config.ts. */
export const dynamic = 'force-static'
export const dynamicParams = false

export async function generateStaticParams() {
  return (await getRegistry()).map(({ slug }) => ({ slug }))
}

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const layer = await findLayerForSlug(slug)
  const raw = layer && (await getComponentDocRaw(layer, slug))
  if (!raw) return new Response('Not found\n', { status: 404 })
  return markdownResponse(raw, `/components/${slug}`)
}
