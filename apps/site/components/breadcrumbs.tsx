import Link from 'next/link'

const SITE_URL = 'https://shilp-sutra.devalok.in'

export type Crumb = { label: string; href: string }

/** BreadcrumbList JSON-LD on its own, for pages that show no trail. */
export function BreadcrumbJsonLd({ items }: { items: Crumb[] }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.label,
      item: `${SITE_URL}${item.href}`,
    })),
  }
  return (
    <script
      type="application/ld+json"
      // `<` escaped so no string value can close the script element.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
    />
  )
}

/**
 * Visible breadcrumb trail plus the matching BreadcrumbList JSON-LD, from one
 * list so the two cannot disagree. The last crumb is the current page.
 */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-ds-06">
      <BreadcrumbJsonLd items={items} />
      <ol className="flex flex-wrap items-center gap-ds-02 text-ds-sm text-surface-fg-muted">
        {items.map((item, i) => {
          const isLast = i === items.length - 1
          return (
            <li key={item.href} className="inline-flex items-center gap-ds-02">
              {i > 0 && <span aria-hidden="true">/</span>}
              {isLast ? (
                <span aria-current="page" className="text-surface-fg">
                  {item.label}
                </span>
              ) : (
                <Link href={item.href} className="hover:text-surface-fg transition-colors duration-fast-01">
                  {item.label}
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
