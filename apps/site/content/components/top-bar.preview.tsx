'use client'

import { IconSearch, IconSettings, IconSparkles } from '@tabler/icons-react'
import { TopBar } from '@devalok/shilp-sutra/shell/top-bar'

export function TopBarHero() {
  return (
    <div className="w-full overflow-hidden rounded-ds-md border border-surface-border-subtle">
      <TopBar>
        <TopBar.Left>
          <TopBar.Title>Projects</TopBar.Title>
        </TopBar.Left>
        <TopBar.Right>
          <TopBar.Section gap="tight">
            <TopBar.IconButton icon={<IconSearch />} tooltip="Search" />
            <TopBar.IconButton icon={<IconSparkles />} tooltip="Assistant" />
          </TopBar.Section>
          <TopBar.UserMenu
            user={{ name: 'Asha Rao', email: 'asha@example.com' }}
            onLogout={() => {}}
            userMenuItems={[{ label: 'Settings', icon: <IconSettings />, onClick: () => {} }]}
          />
        </TopBar.Right>
      </TopBar>
    </div>
  )
}
