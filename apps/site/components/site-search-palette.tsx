'use client'

import { useEffect, useMemo, useState } from 'react'
import { CommandPalette } from '@devalok/shilp-sutra/composed/command-palette'
import type { SearchEntry } from '@/app/search-index.json/route'

const GROUPS = ['Components', 'Guides', 'Blocks', 'Pages'] as const

/** Lower is better: the name itself, then names that start with it, then names that hold it. */
function rank(entry: SearchEntry, query: string) {
  const title = entry.title.toLowerCase()
  if (title === query) return 0
  if (title.startsWith(query)) return 1
  if (title.includes(query)) return 2
  return 3
}

export function SearchPalette({
  open,
  onOpenChange,
  onPick,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onPick: (href: string) => void
}) {
  const [entries, setEntries] = useState<SearchEntry[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!open) return
    setQuery('')
    if (entries) return
    setFailed(false)
    fetch('/search-index.json')
      .then((r) => {
        if (!r.ok) throw new Error(`/search-index.json answered ${r.status}`)
        return r.json() as Promise<SearchEntry[]>
      })
      .then(setEntries)
      .catch((error) => {
        console.error(error)
        setFailed(true)
      })
  }, [open, entries])

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase()
    return GROUPS.map((label) => {
      const items = (entries ?? []).filter((e) => e.group === label)
      if (q) items.sort((a, b) => rank(a, q) - rank(b, q))
      return {
        label,
        items: items.map((e) => ({
          id: e.href,
          label: e.title,
          description: e.text,
          filterValue: `${e.title} ${e.words ?? ''}`,
          onSelect: () => onPick(e.href),
        })),
      }
    }).filter((g) => g.items.length > 0)
  }, [entries, query, onPick])

  return (
    <CommandPalette
      // Its built-in name and description are "Command Palette" and a list of an app's things.
      aria-label="Search this site"
      aria-labelledby={undefined}
      aria-describedby={undefined}
      open={open}
      onOpenChange={onOpenChange}
      keybinding={false}
      groups={groups}
      onSearch={setQuery}
      placeholder="Search components and guides"
      emptyMessage={
        failed ? "Search couldn't load. Check your connection and open it again." : entries ? 'Nothing matches. Try a shorter word.' : 'Loading'
      }
      maxHeight="min(26rem, 60dvh)"
      className="max-w-[min(35rem,calc(100%-2rem))]"
    />
  )
}
