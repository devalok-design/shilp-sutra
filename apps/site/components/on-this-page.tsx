'use client'

import { useEffect, useState } from 'react'
import { IconChevronDown } from '@tabler/icons-react'
import type { Section } from '@/lib/doc-sections'

/** Where a followed link puts its heading: `scroll-padding-top` plus `scroll-mt-24`, and a little more. */
const HEADING_TOP = 200

/** The last section whose heading has reached that line, or the first one. */
function useCurrentSection(sections: Section[]) {
  const [current, setCurrent] = useState(sections[0]?.id)
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      let id = sections[0]?.id
      for (const s of sections) {
        const el = document.getElementById(s.id)
        if (el && el.getBoundingClientRect().top <= HEADING_TOP) id = s.id
      }
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      if (atEnd) {
        // The page cannot scroll far enough to bring a short section near the end up to
        // the line, so there the followed link decides, as long as its heading is on screen.
        const followed = sections.find((s) => `#${s.id}` === window.location.hash)
        const top = (followed && document.getElementById(followed.id)?.getBoundingClientRect().top) ?? 0
        id = followed && top > 0 ? followed.id : sections[sections.length - 1]?.id
      }
      setCurrent(id)
    }
    const onScroll = () => {
      frame ||= requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.addEventListener('hashchange', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('hashchange', onScroll)
    }
  }, [sections])
  return current
}

const link =
  'block rounded-control-inner py-ds-02 text-ds-sm transition-colors duration-fast-01 hover:text-surface-fg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-9'

/** The sections of the page, beside it on a wide screen. */
export function OnThisPage({ sections }: { sections: Section[] }) {
  const current = useCurrentSection(sections)
  return (
    <nav aria-labelledby="on-this-page" className="hidden xl:block sticky top-24 self-start max-h-[calc(100vh-7rem)] overflow-y-auto">
      <p id="on-this-page" className="py-ds-02 text-ds-sm font-semibold text-surface-fg">
        On this page
      </p>
      <ul>
        {sections.map((s) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              aria-current={s.id === current ? 'location' : undefined}
              className={`${link} ${s.id === current ? 'font-semibold text-surface-fg' : 'text-surface-fg-muted'}`}
            >
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** The same list on narrower screens: closed, under the page title. */
export function OnThisPageMenu({ sections }: { sections: Section[] }) {
  const [open, setOpen] = useState(false)
  return (
    <details
      open={open}
      onToggle={(e) => setOpen(e.currentTarget.open)}
      className="group xl:hidden -mt-ds-05 mb-ds-08 rounded-control border border-surface-border bg-surface-panel"
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-ds-03 rounded-control px-ds-04 text-ds-md font-medium text-surface-fg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-9 [&::-webkit-details-marker]:hidden">
        On this page
        <IconChevronDown size={16} aria-hidden className="text-surface-fg-muted transition-transform duration-fast-02 group-open:rotate-180 motion-reduce:transition-none" />
      </summary>
      <ul className="px-ds-04 pb-ds-03">
        {sections.map((s) => (
          <li key={s.id}>
            <a href={`#${s.id}`} onClick={() => setOpen(false)} className={`${link} min-h-11 content-center text-ds-md text-surface-fg-muted`}>
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </details>
  )
}
