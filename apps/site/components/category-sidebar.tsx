'use client'

import { useState } from 'react'
import Link from 'next/link'
import { IconChevronDown } from '@tabler/icons-react'
import { Text } from '@devalok/shilp-sutra/ui/text'

export type CategorySidebarGroup = {
  key: string
  label: string
  items: { slug: string; title: string }[]
}

/**
 * Generalized from the original docs-only sidebar so /docs and /components
 * can share one categorized-nav component with a consistent look, each with
 * its own basePath and its own category groups.
 *
 * UX intent (unchanged from the docs-only version):
 *   <lg: per-category accordion. Only the category holding the current item
 *        is open by default; user can tap others to expand.
 *   lg+: always-open; plain headings; reads as a static sidebar.
 *
 * Every list is in the server HTML and CSS decides what shows. It used to wait
 * for a matchMedia effect, so on desktop the other categories appeared after
 * load and pushed the page (CLS 0.147), and their links were missing from the
 * HTML crawlers read.
 */
export function CategorySidebar({
  basePath,
  currentSlug,
  groups,
  currentCategory,
  navLabel = 'Category navigation',
}: {
  basePath: string
  currentSlug: string
  groups: CategorySidebarGroup[]
  currentCategory?: string
  navLabel?: string
}) {
  const [openMap, setOpenMap] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {}
    for (const g of groups) init[g.key] = g.key === currentCategory
    return init
  })

  return (
    <nav aria-label={navLabel} className="flex flex-col gap-ds-04 lg:gap-ds-06">
      {groups.map((group) => {
        if (group.items.length === 0) return null
        const expanded = Boolean(openMap[group.key])
        const listId = `category-list-${group.key}`
        return (
          <div key={group.key} className="flex flex-col">
            <button
              type="button"
              aria-controls={listId}
              aria-expanded={expanded}
              onClick={() => setOpenMap((m) => ({ ...m, [group.key]: !m[group.key] }))}
              className={[
                'flex lg:hidden items-center justify-between gap-ds-02 px-ds-03 py-ds-02 rounded-control-inner text-left',
                'cursor-pointer hover:bg-surface-panel-hover',
                'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-9',
              ].join(' ')}
            >
              <Text as="span" variant="label-sm" className="text-surface-fg-subtle">
                {group.label}
              </Text>
              <IconChevronDown
                size={14}
                aria-hidden
                className={[
                  'text-surface-fg-subtle transition-transform duration-fast-02 ease-productive-standard',
                  expanded ? 'rotate-180' : '',
                ].join(' ')}
              />
            </button>
            <Text
              as="span"
              variant="label-sm"
              className="hidden lg:block px-ds-03 py-ds-02 text-surface-fg-subtle"
            >
              {group.label}
            </Text>
            <ul
              id={listId}
              aria-label={group.label}
              className={['flex-col gap-ds-01 mt-ds-02 lg:flex', expanded ? 'flex' : 'hidden'].join(' ')}
            >
              {group.items.map((doc) => {
                const isActive = doc.slug === currentSlug
                return (
                  <li key={doc.slug}>
                    <Link
                      href={`${basePath}/${doc.slug}`}
                      aria-current={isActive ? 'page' : undefined}
                      className={[
                        'block px-ds-03 py-ds-02 rounded-control-inner text-ds-sm transition-colors duration-fast-01',
                        isActive
                          ? 'bg-accent-3 text-accent-11 font-medium'
                          : 'text-surface-fg-muted hover:bg-surface-panel-hover hover:text-surface-fg',
                      ].join(' ')}
                    >
                      {doc.title}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        )
      })}
    </nav>
  )
}
