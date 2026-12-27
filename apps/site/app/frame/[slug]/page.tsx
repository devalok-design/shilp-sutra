import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ExperienceFrame } from '@/content/experiences'
import { EXPERIENCE_SLUGS, isExperienceSlug } from '@/lib/component-experiences'
import { getRegistry } from '@/lib/component-registry'

/**
 * A live example without the site around it: the phone view of a component page
 * shows this in a frame, and "Open on its own" opens it in a tab.
 */
export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return EXPERIENCE_SLUGS.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const item = (await getRegistry()).find((i) => i.slug === slug)
  return {
    title: `${item?.name ?? slug} on its own`,
    alternates: { canonical: `/components/${slug}` },
    robots: { index: false, follow: false },
  }
}

export default async function FramePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!isExperienceSlug(slug)) notFound()
  const item = (await getRegistry()).find((i) => i.slug === slug)
  return (
    <main id="main" className="flex-1 p-ds-05">
      <h1 className="sr-only">{item?.name ?? slug} example</h1>
      <ExperienceFrame slug={slug} />
    </main>
  )
}
