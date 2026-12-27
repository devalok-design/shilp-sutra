'use client'

import { IconBell, IconInbox } from '@tabler/icons-react'
import { BadgeIndicator } from '@devalok/shilp-sutra/ui/badge-indicator'
import { IconButton } from '@devalok/shilp-sutra/ui/icon-button'

export function BadgeIndicatorHero() {
  return (
    <div className="flex items-center gap-ds-06">
      <BadgeIndicator count={5}>
        <IconButton icon={<IconBell />} variant="soft" aria-label="Notifications, 5 unread" />
      </BadgeIndicator>
      <BadgeIndicator dot color="success">
        <IconButton icon={<IconInbox />} variant="soft" aria-label="Inbox, new messages" />
      </BadgeIndicator>
    </div>
  )
}

export function BadgeIndicatorVariants() {
  return (
    <div className="grid grid-cols-1 gap-ds-06 sm:grid-cols-2">
      <Block title="color">
        <BadgeIndicator count={3} color="error"><Tile /></BadgeIndicator>
        <BadgeIndicator count={3} color="warning"><Tile /></BadgeIndicator>
        <BadgeIndicator count={3} color="success"><Tile /></BadgeIndicator>
        <BadgeIndicator count={3} color="info"><Tile /></BadgeIndicator>
        <BadgeIndicator count={3} color="accent"><Tile /></BadgeIndicator>
      </Block>
      <Block title="max">
        <BadgeIndicator count={120}><Tile /></BadgeIndicator>
        <BadgeIndicator count={12} max={9}><Tile /></BadgeIndicator>
      </Block>
      <Block title="placement">
        <BadgeIndicator dot placement="top-left"><Tile /></BadgeIndicator>
        <BadgeIndicator dot placement="top-right"><Tile /></BadgeIndicator>
        <BadgeIndicator dot placement="bottom-left"><Tile /></BadgeIndicator>
        <BadgeIndicator dot placement="bottom-right"><Tile /></BadgeIndicator>
      </Block>
      <Block title="count={0}, then showZero">
        <BadgeIndicator count={0}><Tile /></BadgeIndicator>
        <BadgeIndicator count={0} showZero><Tile /></BadgeIndicator>
      </Block>
    </div>
  )
}

function Tile() {
  return <span className="block size-ds-md rounded-ds-md bg-surface-raised-hover" />
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-ds-03 p-ds-05 rounded-ds-md border border-surface-border-subtle bg-surface-panel">
      <span className="text-ds-xs font-mono text-surface-fg-subtle">{title}</span>
      <div className="flex flex-wrap items-center gap-ds-05">{children}</div>
    </div>
  )
}
