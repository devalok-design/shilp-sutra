import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconBell, IconSettings } from '@tabler/icons-react'
import * as React from 'react'
import { expect, userEvent, waitFor,within } from 'storybook/test'

import { Icon } from './icon'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs'

const meta: Meta<typeof Tabs> = {
  title: 'Components/Navigation/Tabs',
  component: Tabs,
  tags: ['autodocs', 'stable'],
}
export default meta
type Story = StoryObj<typeof Tabs>

export const Line: Story = {
  render: () => (
    <Tabs defaultValue="overview" className="w-full max-w-lg">
      <TabsList variant="line">
        <TabsTrigger value="overview" variant="line">Overview</TabsTrigger>
        <TabsTrigger value="tasks" variant="line">Tasks</TabsTrigger>
        <TabsTrigger value="settings" variant="line">Settings</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">
        <p className="text-ds-sm text-surface-fg-muted">
          Project overview and summary information.
        </p>
      </TabsContent>
      <TabsContent value="tasks">
        <p className="text-ds-sm text-surface-fg-muted">
          Task list and kanban board view.
        </p>
      </TabsContent>
      <TabsContent value="settings">
        <p className="text-ds-sm text-surface-fg-muted">
          Project configuration and permissions.
        </p>
      </TabsContent>
    </Tabs>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    // Wait for initial tab content animation
    await waitFor(() => expect(canvas.getByText('Project overview and summary information.')).toBeVisible())
    // Click the "Tasks" tab
    const tasksTab = canvas.getByRole('tab', { name: /tasks/i })
    await userEvent.click(tasksTab)
    // Wait for new tab content animation
    await waitFor(() => expect(canvas.getByText('Task list and kanban board view.')).toBeVisible())
  },
}

export const Contained: Story = {
  render: () => (
    <Tabs defaultValue="all" className="w-full max-w-lg">
      <TabsList variant="contained">
        <TabsTrigger value="all" variant="contained">All</TabsTrigger>
        <TabsTrigger value="active" variant="contained">Active</TabsTrigger>
        <TabsTrigger value="archived" variant="contained">Archived</TabsTrigger>
      </TabsList>
      <TabsContent value="all">
        <p className="text-ds-sm text-surface-fg-muted">
          Showing all items.
        </p>
      </TabsContent>
      <TabsContent value="active">
        <p className="text-ds-sm text-surface-fg-muted">
          Showing active items only.
        </p>
      </TabsContent>
      <TabsContent value="archived">
        <p className="text-ds-sm text-surface-fg-muted">
          Showing archived items only.
        </p>
      </TabsContent>
    </Tabs>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)

    // Wait for initial tab content animation
    await waitFor(() => expect(canvas.getByText('Showing all items.')).toBeVisible())

    // Click the "Archived" tab
    await userEvent.click(canvas.getByRole('tab', { name: /archived/i }))
    await waitFor(() => expect(canvas.getByText('Showing archived items only.')).toBeVisible())

    // Click the "Active" tab
    await userEvent.click(canvas.getByRole('tab', { name: /active/i }))
    await waitFor(() => expect(canvas.getByText('Showing active items only.')).toBeVisible())
  },
}

export const Disabled: Story = {
  render: () => (
    <Tabs defaultValue="tab1" className="w-full max-w-lg">
      <TabsList variant="line">
        <TabsTrigger value="tab1" variant="line">Enabled</TabsTrigger>
        <TabsTrigger value="tab2" variant="line" disabled>Disabled</TabsTrigger>
        <TabsTrigger value="tab3" variant="line">Also Enabled</TabsTrigger>
      </TabsList>
      <TabsContent value="tab1">
        <p className="text-ds-sm text-surface-fg-muted">First tab content.</p>
      </TabsContent>
      <TabsContent value="tab3">
        <p className="text-ds-sm text-surface-fg-muted">Third tab content.</p>
      </TabsContent>
    </Tabs>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-ds-08 w-full max-w-lg">
      <div>
        <p className="mb-ds-03 text-ds-sm font-semibold text-surface-fg-muted">Small</p>
        <Tabs defaultValue="overview">
          <TabsList variant="line" size="sm">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="overview">
            <p className="text-ds-sm text-surface-fg-muted">Small line tabs.</p>
          </TabsContent>
        </Tabs>
      </div>
      <div>
        <p className="mb-ds-03 text-ds-sm font-semibold text-surface-fg-muted">Medium (default)</p>
        <Tabs defaultValue="overview">
          <TabsList variant="line" size="md">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="overview">
            <p className="text-ds-sm text-surface-fg-muted">Medium line tabs.</p>
          </TabsContent>
        </Tabs>
      </div>
      <div>
        <p className="mb-ds-03 text-ds-sm font-semibold text-surface-fg-muted">Large</p>
        <Tabs defaultValue="overview">
          <TabsList variant="line" size="lg">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="overview">
            <p className="text-ds-sm text-surface-fg-muted">Large line tabs.</p>
          </TabsContent>
        </Tabs>
      </div>
      <div>
        <p className="mb-ds-03 text-ds-sm font-semibold text-surface-fg-muted">Contained — Small / Medium / Large</p>
        <div className="flex flex-col gap-ds-05">
          <Tabs defaultValue="all">
            <TabsList variant="contained" size="sm">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="active">Active</TabsTrigger>
              <TabsTrigger value="archived">Archived</TabsTrigger>
            </TabsList>
          </Tabs>
          <Tabs defaultValue="all">
            <TabsList variant="contained" size="md">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="active">Active</TabsTrigger>
              <TabsTrigger value="archived">Archived</TabsTrigger>
            </TabsList>
          </Tabs>
          <Tabs defaultValue="all">
            <TabsList variant="contained" size="lg">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="active">Active</TabsTrigger>
              <TabsTrigger value="archived">Archived</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>
    </div>
  ),
}

export const Colors: Story = {
  render: () => (
    <div className="flex flex-col gap-ds-08 w-full max-w-lg">
      <div>
        <p className="mb-ds-03 text-ds-sm font-semibold text-surface-fg-muted">Accent (default)</p>
        <Tabs defaultValue="overview">
          <TabsList variant="line" color="accent">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="overview">
            <p className="text-ds-sm text-surface-fg-muted">Accent color — active tab uses accent tokens.</p>
          </TabsContent>
        </Tabs>
      </div>
      <div>
        <p className="mb-ds-03 text-ds-sm font-semibold text-surface-fg-muted">Neutral</p>
        <Tabs defaultValue="overview">
          <TabsList variant="line" color="neutral">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="overview">
            <p className="text-ds-sm text-surface-fg-muted">Neutral color — active tab uses surface-fg tokens.</p>
          </TabsContent>
        </Tabs>
      </div>
      <div>
        <p className="mb-ds-03 text-ds-sm font-semibold text-surface-fg-muted">Contained — Accent vs Neutral</p>
        <div className="flex flex-col gap-ds-05">
          <Tabs defaultValue="all">
            <TabsList variant="contained" color="accent">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="active">Active</TabsTrigger>
            </TabsList>
          </Tabs>
          <Tabs defaultValue="all">
            <TabsList variant="contained" color="neutral">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="active">Active</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>
    </div>
  ),
}

export const WithIcons: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-ds-06">
      {(['line', 'contained'] as const).flatMap((variant) =>
        (['sm', 'md', 'lg'] as const).map((size) => (
          <Tabs key={variant + size} defaultValue="notifications">
            <TabsList variant={variant} size={size} aria-label={`${variant} ${size}`}>
              <TabsTrigger value="notifications" startIcon={<Icon icon={IconBell} />}>Notifications</TabsTrigger>
              <TabsTrigger value="preferences" startIcon={<Icon icon={IconSettings} />}>Preferences</TabsTrigger>
            </TabsList>
          </Tabs>
        )),
      )}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const tab of within(canvasElement).getAllByRole('tab')) {
      const icon = tab.querySelector('svg')!.getBoundingClientRect()
      const label = tab.querySelector('.truncate')!.getBoundingClientRect()
      await expect(icon.right).toBeLessThan(label.left)
      await expect(Math.abs(icon.top + icon.height / 2 - (label.top + label.height / 2))).toBeLessThan(1.5)
    }
  },
}

export const Vertical: Story = {
  render: () => (
    <Tabs defaultValue="overview" orientation="vertical" className="w-full max-w-lg">
      <TabsList variant="line">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="tasks">Tasks</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">
        <p className="text-ds-sm text-surface-fg-muted">
          Vertical line tabs — the indicator appears on the left edge.
        </p>
      </TabsContent>
      <TabsContent value="tasks">
        <p className="text-ds-sm text-surface-fg-muted">
          Task list and kanban board view.
        </p>
      </TabsContent>
      <TabsContent value="settings">
        <p className="text-ds-sm text-surface-fg-muted">
          Project configuration and permissions.
        </p>
      </TabsContent>
    </Tabs>
  ),
}

export const VerticalContained: Story = {
  render: () => (
    <Tabs defaultValue="all" orientation="vertical" className="w-full max-w-lg">
      <TabsList variant="contained">
        <TabsTrigger value="all">All</TabsTrigger>
        <TabsTrigger value="active">Active</TabsTrigger>
        <TabsTrigger value="archived">Archived</TabsTrigger>
      </TabsList>
      <TabsContent value="all">
        <p className="text-ds-sm text-surface-fg-muted">
          Vertical contained tabs — showing all items.
        </p>
      </TabsContent>
      <TabsContent value="active">
        <p className="text-ds-sm text-surface-fg-muted">
          Showing active items only.
        </p>
      </TabsContent>
      <TabsContent value="archived">
        <p className="text-ds-sm text-surface-fg-muted">
          Showing archived items only.
        </p>
      </TabsContent>
    </Tabs>
  ),
}

export const ManyTabs: Story = {
  render: () => (
    <Tabs defaultValue="board" className="w-full max-w-2xl">
      <TabsList variant="line">
        <TabsTrigger value="board" variant="line">Board</TabsTrigger>
        <TabsTrigger value="list" variant="line">List</TabsTrigger>
        <TabsTrigger value="timeline" variant="line">Timeline</TabsTrigger>
        <TabsTrigger value="calendar" variant="line">Calendar</TabsTrigger>
        <TabsTrigger value="files" variant="line">Files</TabsTrigger>
      </TabsList>
      <TabsContent value="board">
        <p className="text-ds-sm text-surface-fg-muted">Kanban board view.</p>
      </TabsContent>
      <TabsContent value="list">
        <p className="text-ds-sm text-surface-fg-muted">List view.</p>
      </TabsContent>
      <TabsContent value="timeline">
        <p className="text-ds-sm text-surface-fg-muted">Timeline/Gantt view.</p>
      </TabsContent>
      <TabsContent value="calendar">
        <p className="text-ds-sm text-surface-fg-muted">Calendar view.</p>
      </TabsContent>
      <TabsContent value="files">
        <p className="text-ds-sm text-surface-fg-muted">Project files.</p>
      </TabsContent>
    </Tabs>
  ),
}

const tabNames = ['Overview', 'Tasks', 'Deliverables', 'Messages', 'Files', 'Settings']

/** More tabs than fit: the list scrolls and the page does not. The focused tab comes into view. */
export const MoreTabsThanFit: Story = {
  name: 'Test: the tab list scrolls, not the page',
  render: () => (
    <div data-testid="narrow" style={{ width: 280 }}>
      <Tabs defaultValue="overview">
        <TabsList>
          {tabNames.map((name) => (
            <TabsTrigger key={name} value={name.toLowerCase()}>{name}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const narrow = canvas.getByTestId('narrow')
    const list = canvas.getByRole('tablist')
    await expect(narrow.scrollWidth).toBeLessThanOrEqual(narrow.clientWidth)
    await expect(list.scrollWidth).toBeGreaterThan(list.clientWidth)
    await userEvent.click(canvas.getByRole('tab', { name: 'Overview' }))
    // Every tab shows in full when the arrow keys reach it, in both directions.
    const expectInView = (name: string) =>
      waitFor(() => {
        const tab = canvas.getByRole('tab', { name })
        expect(tab).toHaveFocus()
        const frame = list.getBoundingClientRect()
        const { left, right } = tab.getBoundingClientRect()
        expect(left).toBeGreaterThanOrEqual(frame.left - 1)
        expect(right).toBeLessThanOrEqual(frame.right + 1)
      })
    for (const name of tabNames.slice(1)) {
      await userEvent.keyboard('{ArrowRight}')
      await expectInView(name)
    }
    for (const name of [...tabNames].reverse().slice(1)) {
      await userEvent.keyboard('{ArrowLeft}')
      await expectInView(name)
    }
  },
}

/** A flex parent with too little room must not squash the list: a scrolling box has no minimum size. */
export const InTightFlexParents: Story = {
  name: 'Test: a flex parent does not squash the list',
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      {(['line', 'contained'] as const).map((variant) => (
        <React.Fragment key={variant}>
          <Tabs defaultValue="one" style={{ display: 'flex', flexDirection: 'column', height: 160, overflow: 'hidden' }}>
            <TabsList variant={variant} aria-label={`${variant} column`}>
              <TabsTrigger value="one">One</TabsTrigger>
              <TabsTrigger value="two">Two</TabsTrigger>
            </TabsList>
            <div style={{ height: 600 }} />
          </Tabs>
          <Tabs defaultValue="one" style={{ display: 'flex', width: 360 }}>
            <TabsList variant={variant} aria-label={`${variant} row`}>
              <TabsTrigger value="one">One tab</TabsTrigger>
              <TabsTrigger value="two">Two tab</TabsTrigger>
            </TabsList>
            <div style={{ width: '100%' }} />
          </Tabs>
        </React.Fragment>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const list of within(canvasElement).getAllByRole('tablist')) {
      await expect(list.getBoundingClientRect().height).toBeGreaterThanOrEqual(32)
      await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth)
    }
  },
}

/** A page that opens on a later tab shows that tab, not the start of the list. */
export const OpensOnALaterTab: Story = {
  name: 'Test: the chosen tab is in view at the start',
  render: () => (
    <div style={{ width: 280 }}>
      <Tabs defaultValue="settings">
        <TabsList>
          {tabNames.map((name) => (
            <TabsTrigger key={name} value={name.toLowerCase()}>{name}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const list = within(canvasElement).getByRole('tablist')
    await waitFor(() => expect(list.scrollLeft).toBeGreaterThan(0))
  },
}

/** The pill of a contained tab fills the tab, so its focus ring sits outside, and the scrolling list must not clip it. */
export const ContainedFocusRing: Story = {
  name: 'Test: the focus ring of a contained tab is not covered or cut',
  render: () => (
    <div style={{ width: 260 }}>
      <Tabs defaultValue="Overview">
        <TabsList variant="contained">
          {tabNames.map((name) => (
            <TabsTrigger key={name} value={name}>{name}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const list = canvas.getByRole('tablist')
    await expect(list.scrollWidth).toBeGreaterThan(list.clientWidth)
    await userEvent.tab()
    for (const [i, name] of tabNames.entries()) {
      if (i > 0) await userEvent.keyboard('{ArrowRight}')
      const tab = canvas.getByRole('tab', { name })
      await waitFor(() => {
        expect(tab).toHaveFocus()
        expect(getComputedStyle(tab).getPropertyValue('--tw-ring-inset').trim()).not.toBe('inset')
        // A 2px ring and its 1px offset, on both sides.
        const frame = list.getBoundingClientRect()
        const { left, right } = tab.getBoundingClientRect()
        expect(left - frame.left).toBeGreaterThanOrEqual(3)
        expect(frame.right - right).toBeGreaterThanOrEqual(3)
      })
    }
  },
}

/** A line list takes the full row, but leaves room for what stands beside it. A set height is kept. */
export const BesideOtherControls: Story = {
  name: 'Test: the list leaves room for a button beside it',
  render: () => (
    <div style={{ width: 360, display: 'grid', gap: 24 }}>
      {([3, 6] as const).map((count) => (
        <div key={count} data-testid={`row-${count}`} style={{ display: 'flex', gap: 8 }}>
          <Tabs defaultValue={tabNames[0]} style={{ display: 'contents' }}>
            <TabsList>
              {tabNames.slice(0, count).map((name) => (
                <TabsTrigger key={name} value={name}>{name}</TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <button type="button">Add</button>
        </div>
      ))}
      <Tabs defaultValue="Overview">
        <TabsList data-testid="own-height" className="h-8">
          <TabsTrigger value="Overview">Overview</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    for (const count of [3, 6]) {
      const row = canvas.getByTestId(`row-${count}`)
      await expect(within(row).getByRole('button').getBoundingClientRect().right).toBeLessThanOrEqual(row.getBoundingClientRect().right + 0.5)
      await expect(within(row).getByRole('tablist').offsetHeight).toBe(40)
    }
    await expect(canvas.getByTestId('own-height').offsetHeight).toBe(32)
  },
}
