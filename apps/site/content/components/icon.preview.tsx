'use client'

import { IconBell, IconCheck, IconRefresh, IconSettings } from '@tabler/icons-react'
import { Icon } from '@devalok/shilp-sutra/ui/icon'

export function IconHero() {
  return (
    <div className="flex items-center gap-ds-05">
      <Icon icon={IconBell} size="lg" />
      <Icon icon={IconSettings} size="lg" />
      <Icon icon={IconCheck} size="lg" label="Done" className="text-success-11" />
    </div>
  )
}

export function IconVariants() {
  return (
    <div className="grid grid-cols-1 gap-ds-06 sm:grid-cols-2">
      <Block title="size">
        <Icon icon={IconBell} size="xs" />
        <Icon icon={IconBell} size="sm" />
        <Icon icon={IconBell} size="md" />
        <Icon icon={IconBell} size="lg" />
        <Icon icon={IconBell} size="xl" />
        <Icon icon={IconBell} size="2xl" />
      </Block>
      <Block title="stroke">
        <Icon icon={IconSettings} size="xl" stroke="light" />
        <Icon icon={IconSettings} size="xl" stroke="regular" />
        <Icon icon={IconSettings} size="xl" stroke="bold" />
      </Block>
      <Block title="animate">
        <Icon icon={IconRefresh} size="lg" animate="spin" />
        <Icon icon={IconBell} size="lg" animate="pulse" />
      </Block>
      <Block title="state">
        <Icon icon={IconBell} size="lg" state="loading" />
        <Icon icon={IconBell} size="lg" state="success" />
        <Icon icon={IconBell} size="lg" state="error" />
      </Block>
    </div>
  )
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-ds-03 p-ds-05 rounded-ds-md border border-surface-border-subtle bg-surface-panel">
      <span className="text-ds-xs font-mono text-surface-fg-subtle">{title}</span>
      <div className="flex flex-wrap items-center gap-ds-04">{children}</div>
    </div>
  )
}
