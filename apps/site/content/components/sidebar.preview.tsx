'use client'

import { useState } from 'react'
import {
  IconCalendar,
  IconCalendarFilled,
  IconFolder,
  IconFolderFilled,
  IconHome,
  IconHomeFilled,
  IconSettings,
  IconSettingsFilled,
} from '@tabler/icons-react'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from '@devalok/shilp-sutra/ui/sidebar'

const ITEMS = [
  { title: 'Home', icon: <IconHome />, activeIcon: <IconHomeFilled /> },
  { title: 'Projects', icon: <IconFolder />, activeIcon: <IconFolderFilled />, count: 4 },
  { title: 'Calendar', icon: <IconCalendar />, activeIcon: <IconCalendarFilled /> },
]

export function SidebarHero() {
  const [current, setCurrent] = useState('Projects')
  return (
    <div className="w-full overflow-hidden rounded-ds-md border border-surface-border-subtle">
      <SidebarProvider className="h-96 min-h-0">
        <Sidebar collapsible="none" className="w-48 shrink-0 border-r border-surface-border-subtle sm:w-60">
          <SidebarHeader className="px-ds-05 py-ds-04 text-ds-md font-medium">Studio</SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Work</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {ITEMS.map(({ title, icon, activeIcon, count }) => (
                    <SidebarMenuItem key={title}>
                      <SidebarMenuButton isActive={current === title} onClick={() => setCurrent(title)}>
                        {current === title ? activeIcon : icon}
                        <span>{title}</span>
                      </SidebarMenuButton>
                      {count && <SidebarMenuBadge>{count}</SidebarMenuBadge>}
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive={current === 'Settings'} onClick={() => setCurrent('Settings')}>
                  {current === 'Settings' ? <IconSettingsFilled /> : <IconSettings />}
                  <span>Settings</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        <main className="flex-1 p-ds-05 text-ds-md text-surface-fg">{current}</main>
      </SidebarProvider>
    </div>
  )
}
