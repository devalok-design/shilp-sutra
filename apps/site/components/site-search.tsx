'use client'

import { useCallback, useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'
import { IconSearch } from '@tabler/icons-react'
import { Button } from '@devalok/shilp-sutra/ui/button'
import { track } from '@/lib/analytics'

const SearchPalette = dynamic(() => import('./site-search-palette').then((m) => m.SearchPalette), { ssr: false })

/** Search in the header. The palette and its index load on first use, not with the page. */
export function SiteSearch() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [used, setUsed] = useState(false)

  const show = useCallback((from: string) => {
    setUsed(true)
    setOpen(true)
    track('search_opened', { from })
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      const typing = el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)
      const slash = e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey
      // The live CommandPalette examples on this site take Ctrl+K themselves while they are on the page.
      const modK = e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey
      if ((!slash && !modK) || e.defaultPrevented) return
      // An open dialog or menu of a live example keeps its keys.
      if (el.closest('[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]')) return
      e.preventDefault()
      show(slash ? 'slash' : 'mod+k')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [show])

  return (
    <>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Search"
        aria-keyshortcuts="/ Control+K Meta+K"
        className="lg:hidden text-surface-fg-muted hover:text-surface-fg"
        onClick={() => show('button')}
      >
        <IconSearch size={16} />
      </Button>
      <Button
        variant="soft"
        color="neutral"
        size="sm"
        aria-keyshortcuts="/ Control+K Meta+K"
        className="hidden lg:inline-flex"
        startIcon={<IconSearch size={16} />}
        onClick={() => show('button')}
      >
        Search
      </Button>
      {used && <SearchPalette open={open} onOpenChange={setOpen} onPick={(href) => router.push(href)} />}
    </>
  )
}
