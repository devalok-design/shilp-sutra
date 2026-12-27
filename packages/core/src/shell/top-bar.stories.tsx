import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  IconBell,
  IconCloudOff,
  IconDownload,
  IconFilter,
  IconKeyboard,
  IconLanguage,
  IconNews,
  IconSearch,
  IconSettings,
  IconShare,
  IconSparkles,
} from '@tabler/icons-react'
import * as React from 'react'
import { expect, fn, userEvent, within } from 'storybook/test'

import { useOnline } from '../hooks/use-online'
import { Alert } from '../ui/alert'
import { Button } from '../ui/button'
import { FormField } from '../ui/form'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { SidebarProvider, SidebarTrigger } from '../ui/sidebar'
import { Textarea } from '../ui/textarea'
import { NotificationCenter } from './notification-center'
import type { TopBarUser } from './top-bar'
import { TopBar } from './top-bar'

// ── Mock Data ────────────────────────────────────────────────

const mockUser: TopBarUser = {
  name: 'Aarav Sharma',
  email: 'aarav@devalok.com',
  image: null,
}

const mockUserWithImage: TopBarUser = {
  name: 'Priya Mehta',
  email: 'priya@devalok.com',
  image: 'https://i.pravatar.cc/150?u=priya-topbar',
}

// ── Meta ─────────────────────────────────────────────────────

const meta: Meta<typeof TopBar> = {
  title: 'Shell/TopBar',
  component: TopBar,
  tags: ['autodocs', 'stable'],
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [
    (Story) => (
      <SidebarProvider defaultOpen>
        <div style={{ width: '100%' }}>
          <Story />
        </div>
      </SidebarProvider>
    ),
  ],
}
export default meta
type Story = StoryObj<typeof TopBar>

// ── Stories ──────────────────────────────────────────────────

/** Basic two-zone layout with sidebar trigger, title, and user menu. */
export const Default: Story = {
  render: () => (
    <TopBar>
      <TopBar.Left>
        <SidebarTrigger className="hidden text-surface-fg-muted md:flex" />
        <TopBar.Title>Dashboard</TopBar.Title>
      </TopBar.Left>
      <TopBar.Right>
        <TopBar.Section gap="tight">
          <TopBar.IconButton icon={<IconSearch />} tooltip="Search (Ctrl+K)" onClick={fn()} />
        </TopBar.Section>
        <TopBar.UserMenu user={mockUser} onNavigate={fn()} onLogout={fn()} />
      </TopBar.Right>
    </TopBar>
  ),
}

/** Full layout with search, notifications, AI chat, and user menu. */
export const WithAllActions: Story = {
  render: () => (
    <TopBar>
      <TopBar.Left>
        <SidebarTrigger className="hidden text-surface-fg-muted md:flex" />
        <TopBar.Title>Projects</TopBar.Title>
      </TopBar.Left>
      <TopBar.Right>
        <TopBar.Section gap="tight">
          <TopBar.IconButton icon={<IconSearch />} tooltip="Search (Ctrl+K)" onClick={fn()} />
          <NotificationCenter
            notifications={[
              {
                id: '1',
                title: 'New task assigned',
                body: 'Fix login redirect bug',
                tier: 'IMPORTANT',
                isRead: false,
                createdAt: new Date(Date.now() - 300000).toISOString(),
                entityType: 'TASK',
                projectId: 'proj-1',
                project: { title: 'Website Redesign' },
              },
            ]}
            onMarkRead={() => {}}
            onMarkAllRead={() => {}}
            onNavigate={() => {}}
          />
          <TopBar.IconButton icon={<IconSparkles />} tooltip="AI Chat" onClick={fn()} />
        </TopBar.Section>
        <TopBar.UserMenu
          user={mockUserWithImage}
          onNavigate={fn()}
          onLogout={fn()}
        />
      </TopBar.Right>
    </TopBar>
  ),
}

/** Many icon buttons — demonstrates unlimited action slots. */
export const ManyActions: Story = {
  render: () => (
    <TopBar>
      <TopBar.Left>
        <SidebarTrigger className="hidden text-surface-fg-muted md:flex" />
        <TopBar.Title>Reports</TopBar.Title>
      </TopBar.Left>
      <TopBar.Right>
        <TopBar.Section gap="tight">
          <TopBar.IconButton icon={<IconSearch />} tooltip="Search" onClick={fn()} />
          <TopBar.IconButton icon={<IconFilter />} tooltip="Filter" onClick={fn()} />
          <TopBar.IconButton icon={<IconDownload />} tooltip="Export" onClick={fn()} />
          <TopBar.IconButton icon={<IconShare />} tooltip="Share" onClick={fn()} />
          <TopBar.IconButton icon={<IconSettings />} tooltip="Settings" onClick={fn()} className="hidden md:flex" />
        </TopBar.Section>
        <TopBar.UserMenu user={mockUser} onNavigate={fn()} onLogout={fn()} />
      </TopBar.Right>
    </TopBar>
  ),
}

/** Multiple sections with different gap values. */
export const SectionGaps: Story = {
  render: () => (
    <TopBar>
      <TopBar.Left>
        <SidebarTrigger className="hidden text-surface-fg-muted md:flex" />
        <TopBar.Title>Section Gaps Demo</TopBar.Title>
      </TopBar.Left>
      <TopBar.Right>
        <TopBar.Section gap="tight">
          <TopBar.IconButton icon={<IconSearch />} tooltip="Search" onClick={fn()} />
          <TopBar.IconButton icon={<IconFilter />} tooltip="Filter" onClick={fn()} />
        </TopBar.Section>
        <TopBar.Section gap="loose">
          <TopBar.IconButton icon={<IconBell />} tooltip="Notifications" onClick={fn()} />
          <TopBar.IconButton icon={<IconSparkles />} tooltip="AI Chat" onClick={fn()} />
        </TopBar.Section>
        <TopBar.UserMenu user={mockUser} onNavigate={fn()} onLogout={fn()} />
      </TopBar.Right>
    </TopBar>
  ),
}

/** Three-zone layout with centered search bar trigger. */
export const WithCenterZone: Story = {
  render: () => (
    <TopBar>
      <TopBar.Left>
        <SidebarTrigger className="hidden text-surface-fg-muted md:flex" />
        <TopBar.Title>Dashboard</TopBar.Title>
      </TopBar.Left>
      <TopBar.Center>
        <button
          type="button"
          className="flex h-ds-sm w-[320px] items-center gap-ds-03 rounded-surface border border-surface-border bg-surface-panel-hover px-ds-04 text-ds-md text-surface-fg-subtle transition-colors hover:bg-surface-panel-active"
          onClick={fn()}
        >
          <IconSearch className="h-ico-sm w-ico-sm shrink-0" />
          <span>Search...</span>
          <kbd className="ml-auto text-ds-sm text-surface-fg-subtle">Ctrl+K</kbd>
        </button>
      </TopBar.Center>
      <TopBar.Right>
        <TopBar.Section gap="tight">
          <TopBar.IconButton icon={<IconBell />} tooltip="Notifications" onClick={fn()} />
          <TopBar.IconButton icon={<IconSparkles />} tooltip="AI Chat" onClick={fn()} />
        </TopBar.Section>
        <TopBar.UserMenu user={mockUser} onNavigate={fn()} onLogout={fn()} />
      </TopBar.Right>
    </TopBar>
  ),
}

/**
 * The three-zone bar on a 390 px phone. The bar stays inside the screen, and
 * the avatar's focus ring is round and fully on screen.
 */
export const WithCenterZoneOnPhone: Story = {
  ...WithCenterZone,
  parameters: {
    viewport: {
      defaultViewport: 'phone390',
      options: { phone390: { name: 'Phone 390', styles: { width: '390px', height: '844px' } } },
    },
  },
  play: async ({ canvasElement }) => {
    const root = document.documentElement
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth)
    const avatar = within(canvasElement).getAllByRole('button').at(-1) as HTMLElement
    // Reach the avatar by keyboard so the focus-visible ring paints.
    avatar.focus()
    await userEvent.tab({ shift: true })
    await userEvent.tab()
    await expect(avatar).toHaveFocus()
    const rect = avatar.getBoundingClientRect()
    const ring = 4 // ring-2 + ring-offset-2
    await expect(rect.left - ring).toBeGreaterThanOrEqual(0)
    await expect(rect.right + ring).toBeLessThanOrEqual(root.clientWidth)
    await expect(parseFloat(getComputedStyle(avatar).borderTopLeftRadius)).toBeGreaterThanOrEqual(rect.height / 2)
  },
}

/** No user — logged out state. */
export const NoUser: Story = {
  render: () => (
    <TopBar>
      <TopBar.Left>
        <TopBar.Title>Login</TopBar.Title>
      </TopBar.Left>
      <TopBar.Right>
        <TopBar.Section gap="tight">
          <TopBar.IconButton icon={<IconSearch />} tooltip="Search" onClick={fn()} />
        </TopBar.Section>
      </TopBar.Right>
    </TopBar>
  ),
}

/** Mobile logo in the left zone. */
export const WithMobileLogo: Story = {
  render: () => (
    <TopBar>
      <TopBar.Left>
        <SidebarTrigger className="hidden text-surface-fg-muted md:flex" />
        <div className="flex items-center gap-ds-02 md:hidden">
          <div className="h-6 w-6 rounded-control bg-linear-to-br from-pink-7 to-red-7" />
          <span className="text-ds-md font-semibold text-surface-fg">Karm</span>
        </div>
        <TopBar.Title>Dashboard</TopBar.Title>
      </TopBar.Left>
      <TopBar.Right>
        <TopBar.Section gap="tight">
          <TopBar.IconButton icon={<IconSearch />} tooltip="Search" onClick={fn()} />
        </TopBar.Section>
        <TopBar.UserMenu user={mockUser} onNavigate={fn()} onLogout={fn()} />
      </TopBar.Right>
    </TopBar>
  ),
}

/** User menu with custom items, badges, and disabled state. */
export const WithUserMenuItems: Story = {
  render: () => (
    <TopBar>
      <TopBar.Left>
        <SidebarTrigger className="hidden text-surface-fg-muted md:flex" />
        <TopBar.Title>Dashboard</TopBar.Title>
      </TopBar.Left>
      <TopBar.Right>
        <TopBar.Section gap="tight">
          <TopBar.IconButton icon={<IconSearch />} tooltip="Search" onClick={fn()} />
        </TopBar.Section>
        <TopBar.UserMenu
          user={mockUser}
          onNavigate={fn()}
          onLogout={fn()}
          userMenuItems={[
            { label: 'Changelog', icon: <IconNews />, href: '/changelog', badge: '3' },
            { label: 'Keyboard Shortcuts', icon: <IconKeyboard />, onClick: fn() },
            { separator: true, label: 'Notification Preferences', icon: <IconBell />, href: '/settings/notifications' },
            { label: 'Language', icon: <IconLanguage />, href: '/settings/language', disabled: true },
          ]}
        />
      </TopBar.Right>
    </TopBar>
  ),
}

function OfflineBar({ offline }: { offline: boolean }) {
  return (
    <TopBar>
      <TopBar.Left>
        <SidebarTrigger />
        <TopBar.Title>My tasks</TopBar.Title>
        <TopBar.Status show={offline} icon={IconCloudOff} title="Offline." short="Can’t save now">
          You can read, but not save yet
        </TopBar.Status>
      </TopBar.Left>
      <TopBar.Right>
        <TopBar.IconButton icon={<IconSearch />} tooltip="Search" onClick={fn()} />
        <TopBar.UserMenu user={mockUser} onNavigate={fn()} onLogout={fn()} />
      </TopBar.Right>
    </TopBar>
  )
}

/** A few words that stay until it is over. The page below does not move, and nothing covers it. */
export const Offline: Story = {
  render: () => <OfflineBar offline />,
  play: async ({ canvas }) => {
    const status = canvas.getByRole('status')
    await expect(status).toBeVisible()
    await expect(status.scrollWidth).toBeLessThanOrEqual(status.clientWidth + 1)
  },
}

const screenOf = (width: number) => ({
  viewport: {
    defaultViewport: `w${width}`,
    options: { [`w${width}`]: { name: `${width} px`, styles: { width: `${width}px`, height: '640px' } } },
  },
})

/** With shorter words and two buttons, the bar on a phone is as tall as without a status. */
export const OfflineOnAPhone: Story = {
  parameters: screenOf(360),
  render: () => <OfflineBar offline />,
  play: async ({ canvasElement }) => {
    await expect(window.innerWidth).toBeLessThan(768)
    // 36px buttons, 12px above and below, and the line.
    await expect(canvasElement.querySelector('header')!.offsetHeight).toBe(61)
  },
}

/** Without shorter words the text wraps on a phone. It is never cut and never leaves the screen. */
export const StatusWithLongWords: Story = {
  parameters: screenOf(360),
  render: () => (
    <TopBar>
      <TopBar.Left>
        <SidebarTrigger />
        <TopBar.Status icon={IconCloudOff} title="ऑफ़लाइन।">
          आप पढ़ सकते हैं, पर अभी कुछ सेव नहीं होगा
        </TopBar.Status>
      </TopBar.Left>
      <TopBar.Right>
        <TopBar.UserMenu user={mockUser} onNavigate={fn()} onLogout={fn()} />
      </TopBar.Right>
    </TopBar>
  ),
  play: async ({ canvas, canvasElement }) => {
    const bar = canvasElement.querySelector('header')!
    await expect(window.innerWidth).toBeLessThan(768)
    await expect(bar.scrollWidth).toBeLessThanOrEqual(bar.clientWidth)
    const status = canvas.getByRole('status').getBoundingClientRect()
    const avatar = canvas.getAllByRole('button').at(-1)!.getBoundingClientRect()
    await expect(status.right).toBeLessThanOrEqual(avatar.left)
  },
}

/** Beside a search field there is room for the title only. */
const statusBesideSearch = (title?: string): Story => ({
  render: () => (
    <div className="flex flex-col gap-ds-06">
      {[false, true].map((offline) => (
        <TopBar key={String(offline)}>
          <TopBar.Left>
            <SidebarTrigger />
            {title && <TopBar.Title>{title}</TopBar.Title>}
            <TopBar.Status show={offline} icon={IconCloudOff} title="Offline." short="Can’t save now">
              You can read, but not save yet
            </TopBar.Status>
          </TopBar.Left>
          <TopBar.Center>
            <Input aria-label="Search" placeholder="Search" className="w-full max-w-md" />
          </TopBar.Center>
          <TopBar.Right>
            <TopBar.UserMenu user={mockUser} onNavigate={fn()} onLogout={fn()} />
          </TopBar.Right>
        </TopBar>
      ))}
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const [online, offline] = [...canvasElement.querySelectorAll('header')]
    await expect(offline!.offsetHeight).toBe(online!.offsetHeight)
    const [first, second] = canvas.getAllByRole('textbox', { name: 'Search' })
    const trigger = online!.querySelector('button')!.getBoundingClientRect()
    await expect(first!.getBoundingClientRect().left).toBeGreaterThanOrEqual(trigger.right)
    const words = canvas.getAllByRole('status')[1]!.getBoundingClientRect()
    await expect(second!.getBoundingClientRect().left).toBeGreaterThanOrEqual(words.right)
  },
})
export const StatusBesideSearchWide: Story = { ...statusBesideSearch('Quarterly review of the office'), parameters: screenOf(1440) }
export const StatusBesideSearchPhone: Story = { ...statusBesideSearch(), parameters: screenOf(360) }
export const StatusBesideSearchTablet: Story = { ...statusBesideSearch('My tasks'), parameters: screenOf(768) }

function NoteForm({ startOffline }: { startOffline: boolean }) {
  const online = useOnline() && !startOffline
  const [refused, setRefused] = React.useState(false)
  return (
    <>
      <OfflineBar offline={!online} />
      <form
        className="flex max-w-md flex-col gap-ds-05 p-ds-06"
        onSubmit={(event) => {
          event.preventDefault()
          setRefused(!online)
        }}
      >
        <FormField>
          <Label>Note for the printer</Label>
          <Textarea defaultValue="Second label, lighter green" rows={3} />
        </FormField>
        <div className="flex flex-wrap items-center gap-ds-04 sm:flex-nowrap">
          <Button type="submit">Save</Button>
          {refused && !online && (
            <Alert color="warning" size="sm" title="Not saved. You are offline.">
              Your words stay here. Save again when you are back.
            </Alert>
          )}
        </div>
      </form>
    </>
  )
}

/** Someone tries to save while offline: say it again beside the button, and keep what they wrote. */
export const OfflineBesideSave: Story = {
  render: () => <NoteForm startOffline />,
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('alert')).toBeNull()
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }))
    await expect(await canvas.findByRole('alert')).toHaveTextContent('Not saved. You are offline.')
    await expect(canvas.getByRole('textbox')).toHaveValue('Second label, lighter green')
  },
}
