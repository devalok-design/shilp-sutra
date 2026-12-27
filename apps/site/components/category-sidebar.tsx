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
 *   <lg: one closed button, so the page opens with its own title. It opens a
 *        per-category accordion, with the current item's category open.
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
  listLabel,
}: {
  basePath: string
  currentSlug: string
  groups: CategorySidebarGroup[]
  currentCategory?: string
  navLabel?: string
  /** What the closed button on a small screen says, such as "All components". */
  listLabel: string
}) {
  const [listOpen, setListOpen] = useState(false)
  const [openMap, setOpenMap] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {}
    for (const g of groups) init[g.key] = g.key === currentCategory
    return init
  })

  return (
    <nav aria-label={navLabel} className="rounded-control border border-surface-border bg-surface-panel lg:border-0 lg:bg-transparent">
      <button
        type="button"
        aria-controls="category-lists"
        aria-expanded={listOpen}
        onClick={() => setListOpen((v) => !v)}
        className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-ds-03 rounded-control px-ds-04 text-left text-ds-md font-medium text-surface-fg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-9 lg:hidden"
      >
        {listLabel}
        <IconChevronDown
          size={16}
          aria-hidden
          className={`text-surface-fg-muted transition-transform duration-fast-02 motion-reduce:transition-none ${listOpen ? 'rotate-180' : ''}`}
        />
      </button>
      <div
        id="category-lists"
        className={`flex-col gap-ds-04 px-ds-02 pt-ds-02 pb-ds-04 lg:flex lg:gap-ds-06 lg:p-0 ${listOpen ? 'flex' : 'hidden'}`}
      >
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
                      onClick={() => setListOpen(false)}
                      className={[
                        'block px-ds-03 py-ds-02 rounded-control-inner text-ds-sm transition-colors duration-fast-01',
                        isActive
                          ? 'font-semibold text-surface-fg'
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
      </div>
    </nav>
  )
}
