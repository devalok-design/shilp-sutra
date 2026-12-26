'use client'

import { useState } from 'react'
import { IconLayoutSidebar } from '@tabler/icons-react'
import {
  AppShell,
  AppShellBar,
  AppShellBody,
  AppShellCanvas,
  AppShellSidebar,
} from '@devalok/shilp-sutra/shell/app-shell'
import { IconButton } from '@devalok/shilp-sutra/ui/icon-button'
import { Text } from '@devalok/shilp-sutra/ui/text'

export function AppShellHero() {
  const [collapsed, setCollapsed] = useState(false)
  return (
    <div className="w-full overflow-hidden rounded-ds-md border border-surface-border-subtle">
      <AppShell variant="inset" className="h-80 min-h-0">
        <AppShellBar className="flex items-center gap-ds-03 px-ds-03">
          <IconButton
            variant="ghost"
            size="sm"
            icon={<IconLayoutSidebar />}
            aria-label={collapsed ? 'Expand the sidebar' : 'Collapse the sidebar'}
            onClick={() => setCollapsed((now) => !now)}
          />
          <Text variant="body-sm">AppShellBar</Text>
        </AppShellBar>
        <AppShellBody>
          <AppShellSidebar collapsed={collapsed} className="overflow-hidden p-ds-04" style={{ width: collapsed ? '3rem' : '9rem' }}>
            {!collapsed && <Text variant="body-sm">AppShellSidebar</Text>}
          </AppShellSidebar>
          <AppShellCanvas className="p-ds-05">
            <Text variant="body-sm">AppShellCanvas: your page goes here.</Text>
          </AppShellCanvas>
        </AppShellBody>
      </AppShell>
    </div>
  )
}

export function AppShellVariants() {
  return (
    <Block title='variant="flat"'>
      <div className="overflow-hidden rounded-ds-md border border-surface-border-subtle">
        <AppShell className="h-56 min-h-0">
          <AppShellBar className="flex items-center px-ds-04"><Text variant="body-sm">AppShellBar</Text></AppShellBar>
          <AppShellBody>
            <AppShellSidebar className="p-ds-04" style={{ width: '9rem' }}><Text variant="body-sm">AppShellSidebar</Text></AppShellSidebar>
            <AppShellCanvas className="p-ds-05"><Text variant="body-sm">AppShellCanvas</Text></AppShellCanvas>
          </AppShellBody>
        </AppShell>
      </div>
    </Block>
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
