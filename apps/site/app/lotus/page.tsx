import type { Metadata } from 'next'

import { LotusShowcase } from '@/components/lotus-showcase'
import { PageHeader } from '@/components/page-header'
import { BreadcrumbJsonLd } from '@/components/breadcrumbs'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata: Metadata = pageMetadata({
  path: '/lotus',
  title: 'Lotus',
  description:
    'LotusBloom. A five-stage WebGL composition that mimics the daily bloom cycle of Nelumbo nucifera. Sibling to AuroraBloom; same mesh primitives, different choreography.',
})

export default function LotusPage() {
  return (
    <>
      <BreadcrumbJsonLd items={[{ label: 'Shilp Sutra', href: '/' }, { label: 'Lotus', href: '/lotus' }]} />
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-7xl px-page-x pt-[5.5rem] sm:pt-[5rem] pb-ds-09">
          <div className="flex flex-col gap-ds-09">
            <PageHeader
              eyebrow="Lotus"
              title="A field of lotuses."
              subtitle="Eight petals out, six in, every one a little different."
              description="Each petal gets seeded jitter. Rotation ±4°, scale ±10 %, tip distance ±3 px. No two read identically and the flower feels hand-arranged. Devalok paper grain woven into the petal fill via a single SVG filter; brand colour follows your accent ramp live."
            />
            <LotusShowcase />
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
