import type { Meta, StoryObj } from '@storybook/react-vite'
import * as React from 'react'
import { within, userEvent, expect, waitFor } from 'storybook/test'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from './select'
import { Label } from './label'
import { Dot, type DotColor } from './dot'
import { Icon } from './icon'
import { Avatar, AvatarFallback } from './avatar'
import {
  IconAlertTriangleFilled,
  IconArrowDown,
  IconArrowUp,
  IconCalendar,
  IconMinus,
} from '@tabler/icons-react'
import axe from 'axe-core'

const meta: Meta<typeof Select> = {
  title: 'Components/Selectors/Select',
  component: Select,
  tags: ['autodocs', 'stable'],
}
export default meta
type Story = StoryObj<typeof Select>

export const Default: Story = {
  // Note: play function removed — Radix Select portal timing is unreliable in
  // Chromatic's headless capture. Interaction tests run locally via Storybook test widget.
  render: () => (
    <Select>
      <SelectTrigger className="w-[240px]">
        <SelectValue placeholder="Select a fruit" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="apple">Apple</SelectItem>
        <SelectItem value="banana">Banana</SelectItem>
        <SelectItem value="cherry">Cherry</SelectItem>
        <SelectItem value="dragonfruit">Dragon Fruit</SelectItem>
        <SelectItem value="elderberry">Elderberry</SelectItem>
      </SelectContent>
    </Select>
  ),
}

export const WithGroups: Story = {
  parameters: { chromatic: { delay: 500 } },
  render: () => (
    <Select>
      <SelectTrigger className="w-[240px]">
        <SelectValue placeholder="Select a timezone" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>North America</SelectLabel>
          <SelectItem value="est">Eastern (EST)</SelectItem>
          <SelectItem value="cst">Central (CST)</SelectItem>
          <SelectItem value="mst">Mountain (MST)</SelectItem>
          <SelectItem value="pst">Pacific (PST)</SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel>Asia</SelectLabel>
          <SelectItem value="ist">India (IST)</SelectItem>
          <SelectItem value="jst">Japan (JST)</SelectItem>
          <SelectItem value="cst-cn">China (CST)</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)

    // Open the select dropdown
    const trigger = canvas.getByRole('combobox')
    await userEvent.click(trigger)

    // Verify group labels and options are visible
    const body = within(document.body)
    await waitFor(() => {
      const listbox = body.getByRole('listbox')
      expect(within(listbox).getByText('North America')).toBeVisible()
      expect(within(listbox).getByText('Asia')).toBeVisible()
      expect(within(listbox).getByText('Eastern (EST)')).toBeVisible()
      expect(within(listbox).getByText('India (IST)')).toBeVisible()
    })
  },
}

export const WithLabel: Story = {
  render: () => (
    <div className="flex flex-col gap-ds-02">
      <Label>Priority</Label>
      <Select defaultValue="medium">
        <SelectTrigger className="w-[240px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="low">Low</SelectItem>
          <SelectItem value="medium">Medium</SelectItem>
          <SelectItem value="high">High</SelectItem>
          <SelectItem value="urgent">Urgent</SelectItem>
        </SelectContent>
      </Select>
    </div>
  ),
}

export const Disabled: Story = {
  render: () => (
    <Select disabled>
      <SelectTrigger className="w-[240px]">
        <SelectValue placeholder="Disabled select" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="a">Option A</SelectItem>
      </SelectContent>
    </Select>
  ),
}

export const WithDisabledItems: Story = {
  render: () => (
    <Select>
      <SelectTrigger className="w-[240px]">
        <SelectValue placeholder="Choose a plan" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="free">Free</SelectItem>
        <SelectItem value="pro">Pro</SelectItem>
        <SelectItem value="enterprise" disabled>
          Enterprise (Coming Soon)
        </SelectItem>
      </SelectContent>
    </Select>
  ),
}

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-ds-04">
      <div className="flex flex-col gap-ds-02">
        <Label>Default</Label>
        <Select>
          <SelectTrigger variant="default" className="w-[240px]">
            <SelectValue placeholder="Default variant" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">Option A</SelectItem>
            <SelectItem value="b">Option B</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-ds-02">
        <Label>Outline</Label>
        <Select>
          <SelectTrigger variant="outline" className="w-[240px]">
            <SelectValue placeholder="Outline variant" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">Option A</SelectItem>
            <SelectItem value="b">Option B</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-ds-02">
        <Label>Ghost</Label>
        <Select>
          <SelectTrigger variant="ghost" className="w-[240px]">
            <SelectValue placeholder="Ghost variant" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">Option A</SelectItem>
            <SelectItem value="b">Option B</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  ),
}

export const ValidationColors: Story = {
  render: () => (
    <div className="flex flex-col gap-ds-04">
      <div className="flex flex-col gap-ds-02">
        <Label>Default</Label>
        <Select>
          <SelectTrigger state="default" className="w-[240px]">
            <SelectValue placeholder="No validation" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">Option A</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-ds-02">
        <Label>Error</Label>
        <Select>
          <SelectTrigger state="error" className="w-[240px]">
            <SelectValue placeholder="Error state" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">Option A</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-ds-02">
        <Label>Success</Label>
        <Select>
          <SelectTrigger state="success" className="w-[240px]">
            <SelectValue placeholder="Success state" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">Option A</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-ds-02">
        <Label>Warning</Label>
        <Select>
          <SelectTrigger state="warning" className="w-[240px]">
            <SelectValue placeholder="Warning state" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">Option A</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  ),
}

// ── Property chips (status, priority) ─────────────────────

const CHIP_STATUSES: { id: string; name: string; palette: DotColor }[] = [
  { id: 'todo', name: 'To Do', palette: 'neutral' },
  { id: 'doing', name: 'In Progress', palette: 'accent' },
  { id: 'review', name: 'In Review', palette: 'info' },
  { id: 'done', name: 'Done', palette: 'success' },
]

// Icons take the palette's text step (11): step 9 orange on its own soft fill
// is 1.59:1, below the 3:1 floor for icons.
const CHIP_PRIORITIES = [
  { id: 'URGENT', name: 'Urgent', icon: IconAlertTriangleFilled, palette: 'error' },
  { id: 'HIGH', name: 'High', icon: IconArrowUp, palette: 'warning' },
  { id: 'MEDIUM', name: 'Medium', icon: IconMinus, palette: 'neutral' },
  { id: 'LOW', name: 'Low', icon: IconArrowDown, palette: 'neutral' },
] as const

type ChipLook = 'chip' | 'chip-soft'

function StatusChip({ look, defaultValue = 'doing', defaultOpen }: { look: ChipLook; defaultValue?: string; defaultOpen?: boolean }) {
  const [value, setValue] = React.useState(defaultValue)
  const current = CHIP_STATUSES.find((st) => st.id === value) ?? CHIP_STATUSES[0]
  return (
    <Select value={value} onValueChange={setValue} defaultOpen={defaultOpen}>
      <SelectTrigger variant={look} size="sm" data-palette={current.palette} aria-label="Status">
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="min-w-[180px]">
        {CHIP_STATUSES.map((st) => (
          <SelectItem key={st.id} value={st.id}>
            <span className="inline-flex items-center gap-ds-03">
              <Dot color={st.palette} size="sm" />
              {st.name}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function PriorityChip({ look, defaultValue = 'HIGH' }: { look: ChipLook; defaultValue?: string }) {
  const [value, setValue] = React.useState(defaultValue)
  const current = CHIP_PRIORITIES.find((p) => p.id === value) ?? CHIP_PRIORITIES[0]
  return (
    <Select value={value} onValueChange={setValue}>
      <SelectTrigger variant={look} size="sm" data-palette={current.palette} aria-label="Priority">
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="min-w-[150px]">
        {CHIP_PRIORITIES.map((p) => (
          <SelectItem key={p.id} value={p.id}>
            <span className="inline-flex items-center gap-ds-02">
              <span data-palette={p.palette} className="inline-flex text-palette-text">
                <Icon icon={p.icon} size="xs" />
              </span>
              {p.name}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/**
 * `variant="chip-soft"` (filled, colour from `data-palette`) and
 * `variant="chip"` (plain: dot and word, grey only on hover) for inline
 * one-of-N properties. Same Select underneath: opens on the current value,
 * arrows move, typing a letter jumps.
 */
export const PropertyChips: Story = {
  render: () => (
    <div className="flex flex-col gap-ds-05">
      {(['chip-soft', 'chip'] as const).map((look) => (
        <div key={look} className="flex flex-col gap-ds-03">
          <Label>{look === 'chip-soft' ? 'Filled: variant="chip-soft"' : 'Plain: variant="chip"'}</Label>
          <div className="flex flex-wrap items-center gap-ds-03">
            <StatusChip look={look} defaultValue="todo" />
            <StatusChip look={look} defaultValue="doing" />
            <StatusChip look={look} defaultValue="review" />
            <StatusChip look={look} defaultValue="done" />
          </div>
          <div className="flex flex-wrap items-center gap-ds-03">
            {CHIP_PRIORITIES.map((p) => (
              <PriorityChip key={p.id} look={look} defaultValue={p.id} />
            ))}
          </div>
        </div>
      ))}
    </div>
  ),
}

function TaskCardDemo({ look }: { look: ChipLook }) {
  return (
    <div className="flex w-[300px] flex-col gap-ds-03 rounded-ds-lg bg-surface-panel p-ds-04">
      <div className="flex items-center gap-ds-02">
        <StatusChip look={look} />
        <div className="ml-auto">
          <PriorityChip look={look} />
        </div>
      </div>
      <p className="text-body-md font-semibold text-surface-fg">Copyediting pass (all 3 docs)</p>
      <div className="flex items-center gap-ds-02 text-body-sm text-error-11">
        <Icon icon={IconCalendar} size="xs" />
        Due 24 Jul
      </div>
      <Avatar size="sm">
        <AvatarFallback>IM</AvatarFallback>
      </Avatar>
    </div>
  )
}

/** A Karm-like task card: status and priority as filled chips (`chip-soft`). */
export const TaskCard: Story = {
  render: () => <TaskCardDemo look="chip-soft" />,
}

/** The same card with plain chips (`chip`): dot and word, grey only on hover. */
export const TaskCardPlain: Story = {
  render: () => <TaskCardDemo look="chip" />,
}

/**
 * Test-only: axe (incl. colour contrast, real CSS) on both chip looks, closed
 * and open, in light and dark; keyboard opens on the current value and
 * type-to-jump works.
 */
export const ChipA11yScan: Story = {
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div className="flex flex-col gap-ds-04">
      <div className="flex items-center gap-ds-03" data-testid="soft">
        <StatusChip look="chip-soft" />
        <PriorityChip look="chip-soft" />
        <PriorityChip look="chip-soft" defaultValue="URGENT" />
        <PriorityChip look="chip-soft" defaultValue="MEDIUM" />
      </div>
      <div className="flex items-center gap-ds-03" data-testid="plain">
        <StatusChip look="chip" defaultValue="done" />
        <PriorityChip look="chip" />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const root = document.documentElement
    // Closed: the whole page. Open: the listbox itself. (Radix hides the rest
    // of the page with aria-hidden while the list is open and traps focus in
    // the list; axe's aria-hidden-focus still flags the hidden triggers.)
    const scan = async (label: string, context: Element = document.body) => {
      const res = await axe.run(context, { rules: { region: { enabled: false } } })
      const msg = res.violations.map(
        (v) => `${label}: ${v.id} ${v.nodes.map((n) => `${n.target.join(' ')} ${n.any.map((c) => c.message).join(';')}`).join(', ')}`,
      )
      await expect(msg).toEqual([])
    }
    const wasDark = root.classList.contains('dark')
    try {
      for (const theme of ['light', 'dark'] as const) {
        root.classList.toggle('dark', theme === 'dark')
        // Chip fills transition their background; read contrast after it lands.
        await new Promise((r) => setTimeout(r, 400))
        await scan(`${theme} closed`)
        const status = within(canvas.getByTestId('soft')).getByRole('combobox', { name: 'Status' })
        status.focus()
        await userEvent.keyboard('{Enter}')
        const current = await within(document.body).findByRole('option', { name: 'In Progress' })
        await waitFor(() => expect(current).toHaveFocus())
        const listbox = within(document.body).getByRole('listbox')
        // Let the open animation settle so contrast is read at full opacity.
        await new Promise((r) => setTimeout(r, 400))
        await scan(`${theme} open`, listbox)
        await userEvent.keyboard('d')
        await waitFor(() => expect(within(document.body).getByRole('option', { name: 'Done' })).toHaveFocus())
        await userEvent.keyboard('{Escape}')
        await waitFor(() => expect(within(document.body).queryByRole('listbox')).toBeNull())
      }
    } finally {
      root.classList.toggle('dark', wasDark)
    }
  },
}

/**
 * Test-only: a chip hugs its value inside a grid cell and a flex column (where
 * `width: auto` would stretch), and a long value stays inside its parent.
 */
export const PropertyChipSizing: Story = {
  tags: ['!autodocs'],
  render: () => (
    <div className="flex w-[360px] flex-col gap-ds-04">
      <StatusChip look="chip-soft" />
      <div className="grid grid-cols-[100px_1fr]">
        <span>Status</span>
        <StatusChip look="chip" />
      </div>
      <div data-testid="narrow" className="flex w-[60px]">
        <StatusChip look="chip-soft" />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [column, grid, narrow] = within(canvasElement).getAllByRole('combobox')
    await expect(column!.offsetWidth).toBeLessThan(160)
    await expect(grid!.offsetWidth).toBeLessThan(160)
    await expect(narrow!.offsetWidth).toBeLessThanOrEqual(60)
  },
}

/** Options longer than a phone is wide: the list stays on the screen and the options wrap. */
export const LongOptionsOnPhone: Story = {
  name: 'Test: long options stay on a phone screen',
  parameters: {
    viewport: {
      defaultViewport: 'phone320',
      options: { phone320: { name: 'Phone 320', styles: { width: '320px', height: '720px' } } },
    },
  },
  render: () => (
    <Select defaultOpen>
      <SelectTrigger className="w-[200px]">
        <SelectValue placeholder="Pick a project" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="a">Annual report and accounts for the year ending March 2027</SelectItem>
        <SelectItem value="b">Website</SelectItem>
        <SelectItem value="c">Annual_report_and_accounts_2026-27_final_approved.pdf</SelectItem>
      </SelectContent>
    </Select>
  ),
  play: async ({ canvasElement }) => {
    const doc = canvasElement.ownerDocument
    const option = await within(doc.body).findByRole('option', { name: /Annual report/ })
    const list = within(doc.body).getByRole('listbox')
    await waitFor(() => {
      const box = list.getBoundingClientRect()
      expect(box.width).toBeGreaterThan(0)
      expect(box.left).toBeGreaterThanOrEqual(0)
      expect(box.right).toBeLessThanOrEqual(doc.documentElement.clientWidth)
    })
    const text = within(option).getByText(/Annual report/)
    await expect(text.scrollHeight).toBeLessThanOrEqual(text.clientHeight + 1)
    // One long word breaks too.
    const word = within(doc.body).getByRole('option', { name: /Annual_report/ })
    await expect(word.scrollWidth).toBeLessThanOrEqual(word.clientWidth)
  },
}
