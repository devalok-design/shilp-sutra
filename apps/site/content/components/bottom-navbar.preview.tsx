'use client'

import { type MouseEvent, useState } from 'react'
import {
  IconCalendar,
  IconCalendarFilled,
  IconHome,
  IconHomeFilled,
  IconSquareCheck,
  IconSquareCheckFilled,
} from '@tabler/icons-react'
import { BottomNavbar } from '@devalok/shilp-sutra/shell/bottom-navbar'

const ITEMS = [
  { title: 'Home', href: '#/home', icon: <IconHome />, activeIcon: <IconHomeFilled /> },
  { title: 'Tasks', href: '#/tasks', icon: <IconSquareCheck />, activeIcon: <IconSquareCheckFilled />, badge: 3 },
  { title: 'Calendar', href: '#/calendar', icon: <IconCalendar />, activeIcon: <IconCalendarFilled /> },
]

/** Keeps a click on a demo link inside the frame. */
function useDemoPath() {
  const [path, setPath] = useState('#/home')
  const onClickCapture = (event: MouseEvent) => {
    const link = (event.target as HTMLElement).closest('a')
    if (!link) return
    event.preventDefault()
    setPath(link.getAttribute('href') ?? '#/home')
  }
  return { path, onClickCapture }
}

export function BottomNavbarHero() {
  const { path, onClickCapture } = useDemoPath()
  return (
    <div
      onClickCapture={onClickCapture}
      className="relative h-72 w-full max-w-xs overflow-hidden rounded-ds-md border border-surface-border-subtle bg-surface-panel p-ds-05 text-ds-sm text-surface-fg-muted"
    >
      Current path: {path.slice(1)}
      <BottomNavbar className="absolute md:flex" currentPath={path} primaryItems={ITEMS} />
    </div>
  )
}

export function BottomNavbarVariants() {
  return (
    <div className="grid grid-cols-1 gap-ds-06 sm:grid-cols-2">
      {(['none', 'underline', 'pill', 'tint'] as const).map((indicator) => (
        <Block key={indicator} title={`indicator="${indicator}"`}>
          <Bar indicator={indicator} />
        </Block>
      ))}
    </div>
  )
}

function Bar({ indicator }: { indicator: 'pill' | 'underline' | 'tint' | 'none' }) {
  const { path, onClickCapture } = useDemoPath()
  return (
    <div onClickCapture={onClickCapture} className="relative h-20 overflow-hidden rounded-ds-md">
      <BottomNavbar className="absolute md:flex" indicator={indicator} currentPath={path} primaryItems={ITEMS} />
    </div>
  )
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-ds-03 p-ds-05 rounded-ds-md border border-surface-border-subtle bg-surface-panel">
      <span className="text-ds-xs font-mono text-surface-fg-subtle">{title}</span>
      {children}
    </div>
  )
}
