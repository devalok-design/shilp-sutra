import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  IconCalendar,
  IconCalendarFilled,
  IconFolder,
  IconFolderFilled,
  IconHome,
  IconListCheck,
  IconReceipt,
  IconUsers,
} from '@tabler/icons-react'
import type { CSSProperties } from 'react'
import { expect, within } from 'storybook/test'

import { Avatar, AvatarFallback } from '../ui/avatar'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { Checkbox } from '../ui/checkbox'
import { DataTable } from '../ui/data-table'
import type { SelectedMark } from '../ui/lib/selected-mark'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
} from '../ui/sidebar'
import { Table, TableBody, TableCell, TableRow } from '../ui/table'
import { Tabs, TabsList, TabsTrigger } from '../ui/tabs'
import { TreeItem, TreeView } from '../ui/tree-view'
import { MasterDetail } from './master-detail'

const invoices = [
  { id: 'a', client: 'Asha Textiles', status: 'Paid', amount: '₹1,84,500' },
  { id: 'b', client: 'कस्तूरी हस्तशिल्प समिति', status: 'Due', amount: '₹12,34,567' },
  { id: 'c', client: 'Meru Foods', status: 'Due', amount: '₹9,900' },
  { id: 'd', client: 'Lotus Clinics', status: 'Paid', amount: '₹3,20,000' },
]

function SideMenu() {
  return (
    <SidebarProvider className="min-h-0! w-52!">
      <Sidebar collapsible="none" className="h-auto w-52">
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton><IconHome />Home</SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton><IconListCheck />My tasks</SidebarMenuButton>
                <SidebarMenuBadge>4</SidebarMenuBadge>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton isActive><IconCalendarFilled />Attendance</SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton><IconUsers />हमारी टीम</SidebarMenuButton>
                <SidebarMenuSub>
                  <SidebarMenuSubItem>
                    <SidebarMenuSubButton href="#leave">Leave</SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                  <SidebarMenuSubItem>
                    <SidebarMenuSubButton href="#holidays" isActive>छुट्टियाँ</SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                </SidebarMenuSub>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton><IconReceipt />Pay</SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  )
}

function Everywhere({ mark }: { mark?: SelectedMark }) {
  return (
    <div data-selected-mark={mark} className="grid grid-cols-[210px_270px_220px_150px_360px] items-start gap-ds-07 p-ds-06">
      <SideMenu />
      <MasterDetail defaultSelected="c" masterWidth="270px" breakpoint="sm" className="overflow-hidden">
        <MasterDetail.List>
          <MasterDetail.ListItem value="a">Honey jar label</MasterDetail.ListItem>
          <MasterDetail.ListItem value="b">Logo, round three</MasterDetail.ListItem>
          <MasterDetail.ListItem value="c">होली अभियान के पोस्टर</MasterDetail.ListItem>
          <MasterDetail.ListItem value="d">Typeface selection</MasterDetail.ListItem>
        </MasterDetail.List>
        <MasterDetail.Detail>{null}</MasterDetail.Detail>
      </MasterDetail>
      <TreeView defaultExpanded={['x']} defaultSelected={['b']}>
        <TreeItem itemId="x" label="Brand refresh" icon={IconFolder}>
          <TreeItem itemId="a" label="Contracts" icon={IconFolder} />
          <TreeItem itemId="b" label="अंतिम आर्टवर्क" icon={IconFolder} selectedIcon={IconFolderFilled} />
          <TreeItem itemId="c" label="Invoices" icon={IconFolder} secondaryLabel="12" />
        </TreeItem>
      </TreeView>
      <Tabs defaultValue="leave" orientation="vertical">
        <TabsList className="w-36">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="leave">छुट्टियाँ</TabsTrigger>
          <TabsTrigger value="pay">Pay</TabsTrigger>
        </TabsList>
      </Tabs>
      <DataTable
        selectable
        selectedIds={new Set(['b', 'c'])}
        getRowId={(row) => row.id}
        data={invoices}
        columns={[
          { accessorKey: 'client', header: 'Client' },
          { accessorKey: 'status', header: 'Status', cell: ({ row }) => <Badge size="sm">{row.original.status}</Badge> },
          { accessorKey: 'amount', header: 'Amount', meta: { align: 'right' } },
        ]}
      />
    </div>
  )
}

/**
 * `data-selected-mark` on any element sets the mark for everything inside it, and
 * the nearest one counts. Put it on `<html>` for a whole app. `Sidebar`,
 * `MasterDetail`, `TreeView`, `TabsList`, `Table` and `DataTable` also take
 * `selectedMark` for one place.
 *
 * - `icon` (default) is the calmest. An item without an icon has only its heavier words.
 * - `block` is the easiest to spot. But pointing at a row also turns it grey.
 * - `dot` is small and clear. But a dot often means unread, or a status.
 * - `tick` is right for picking. In a menu, or beside a task, it can read as done.
 */
const meta: Meta<typeof Everywhere> = {
  title: 'Patterns/Selected mark',
  component: Everywhere,
  parameters: { layout: 'fullscreen' },
  argTypes: { mark: { control: 'inline-radio', options: ['icon', 'block', 'dot', 'tick'] } },
}
export default meta
type Story = StoryObj<typeof Everywhere>

const CLEAR = /^rgba\(.*, 0\)$|\/ 0\)$/
const marked = (root: HTMLElement) => ({
  menu: within(root).getByRole('button', { name: 'Attendance' }),
  sub: within(root).getByRole('link', { name: 'छुट्टियाँ' }),
  option: within(root).getByRole('option', { selected: true }),
  tree: root.querySelector<HTMLElement>('[data-tree-item="b"]')!,
  tab: within(root).getByRole('tab', { selected: true }),
})
const fill = (el: Element) => getComputedStyle(el).backgroundImage.match(/gradient\((.*)\)$/)![1]
const isClear = (el: Element) => fill(el).split(/,\s*(?=rgb|color|oklab|oklch)/).every((c) => CLEAR.test(c.trim()))

const isHeavier = (el: Element) => getComputedStyle(el).webkitTextStrokeWidth !== '0px'

function checkMark(mark: SelectedMark | undefined): Story['play'] {
  return async ({ canvasElement }) => {
    const items = marked(canvasElement)
    for (const [name, el] of Object.entries(items)) {
      const end = getComputedStyle(el, '::after')
      await expect(isHeavier(el), name).toBe(true)
      await expect(isClear(el), `${name} has no fill`).toBe(mark !== 'block')
      const arrow = name === 'option' && (mark === undefined || mark === 'icon')
      await expect(end.content !== 'none', `${name} ends in a mark`).toBe(arrow || mark === 'dot' || mark === 'tick')
      if (mark === 'dot') await expect(end.width, name).toBe('6px')
      // Clear of the line beside the list, as far as in the menu (its own padding is 12px more).
      if (name === 'option' && end.content !== 'none') await expect(end.marginInlineEnd).toBe('16px')
      if (mark === 'tick') await expect(end.rotate, name).toBe('45deg')
    }
    const name = canvasElement.querySelector('tr[data-state=selected] [data-row-name]')!
    await expect(isHeavier(name)).toBe(true)
    await expect(isClear(name)).toBe(mark !== 'block')
    await expect(isHeavier(items.tree.querySelector('[id]')!)).toBe(true)
    // The ticked checkbox is the tick already, so only the dot is added.
    await expect(getComputedStyle(name, '::before').content !== 'none').toBe(mark === 'dot')
  }
}

/** No setting at all looks like `icon`. */
export const Default: Story = { play: checkMark(undefined) }
export const Icon: Story = { args: { mark: 'icon' }, play: checkMark('icon') }
export const Block: Story = { args: { mark: 'block' }, play: checkMark('block') }
export const Dot: Story = { args: { mark: 'dot' }, play: checkMark('dot') }
export const Tick: Story = { args: { mark: 'tick' }, play: checkMark('tick') }

/** One place can differ from the rest of the app. */
export const OnePlaceDiffers: Story = {
  render: () => (
    <div data-selected-mark="tick" className="flex gap-ds-07 p-ds-06">
      {(['block', undefined, 'icon'] as const).map((mark) => (
        <TreeView key={String(mark)} aria-label={mark ?? 'from the app'} selectedMark={mark} defaultSelected={['b']} className="w-52">
          <TreeItem itemId="a" label="Contracts" icon={IconFolder} />
          <TreeItem itemId="b" label="Invoices" icon={IconFolder} selectedIcon={IconFolderFilled} />
        </TreeView>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [block, fromApp, icon] = [...canvasElement.querySelectorAll('[data-tree-item="b"]')]
    const end = (el: Element) => getComputedStyle(el, '::after').content
    await expect(isClear(block)).toBe(false)
    await expect(end(block)).toBe('none')
    await expect(end(fromApp)).not.toBe('none')
    await expect(isClear(fromApp)).toBe(true)
    await expect(end(icon)).toBe('none')
    await expect(isClear(icon)).toBe(true)
  },
}

/** A table without checkboxes gets the tick, in the space at the end of the name. */
export const PlainTable: Story = {
  render: () => (
    <div className="grid w-96 gap-ds-07 p-ds-06">
      {(['icon', 'block', 'dot', 'tick'] as const).map((mark) => (
        <Table key={mark} selectedMark={mark}>
          <TableBody>
            {invoices.slice(0, 3).map((row, i) => (
              <TableRow key={row.id} data-state={i === 1 ? 'selected' : undefined}>
                <TableCell>{row.client}</TableCell>
                <TableCell>{row.status}</TableCell>
                <TableCell numeric>{row.amount}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const names = [...canvasElement.querySelectorAll('tr[data-state=selected] > :first-child')]
    await expect(names.map((el) => getComputedStyle(el, '::before').content !== 'none')).toEqual([false, false, true, true])
  },
}

const LONG = 'Kasturi Handicrafts Cooperative Society of Jaipur'
const SIZES = [260, 300, 340, 380, 400]

/** Picking or opening an item changes no width and no height, so no row jumps. */
export const NothingMoves: Story = {
  name: 'Test: picking moves nothing',
  render: () => (
    <div className="flex flex-wrap items-start gap-ds-06 p-ds-06">
      {(['icon', 'dot', 'tick'] as const).flatMap((mark) =>
        SIZES.map((width) => (
          <div key={`${mark}${width}`} data-selected-mark={mark} style={{ width }}>
            <Table>
              <TableBody>
                {[LONG, 'कस्तूरी हस्तशिल्प सहकारी समिति, जयपुर'].map((name) => (
                  <TableRow key={name} data-state="selected">
                    <TableCell>{name}</TableCell>
                    <TableCell numeric>₹12,34,567</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <MasterDetail defaultSelected="a" masterWidth={`${width / 2}px`} breakpoint="sm">
              <MasterDetail.List>
                <MasterDetail.ListItem value="a"><span className="size-4 shrink-0" /><span>{LONG}</span></MasterDetail.ListItem>
              </MasterDetail.List>
              <MasterDetail.Detail>{null}</MasterDetail.Detail>
            </MasterDetail>
          </div>
        )),
      )}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const boxes = () =>
      [...canvasElement.querySelectorAll('td, [role=option], [role=option] > span')].map((el) => {
        const { x, width, height } = el.getBoundingClientRect()
        return [x, width, height].map(Math.round)
      })
    const picked = boxes()
    await expect(picked).toHaveLength(3 * SIZES.length * 7)
    canvasElement.querySelectorAll('tr').forEach((row) => row.removeAttribute('data-state'))
    canvasElement.querySelectorAll('[role=option]').forEach((row) => row.removeAttribute('data-active'))
    await expect(isHeavier(canvasElement.querySelector('td')!)).toBe(false)
    await expect(boxes()).toEqual(picked)
  },
}

/** Only the name gets heavier. A second line, a badge, a button and initials keep their weight. */
export const OnlyTheName: Story = {
  name: 'Test: only the name gets heavier',
  render: () => {
    const cell = (
      <span className="flex items-center gap-ds-03">
        <Avatar size="sm"><AvatarFallback data-keeps>AT</AvatarFallback></Avatar>
        <span className="flex flex-col">
          <span data-name>Asha Textiles</span>
          <span data-keeps className="text-body-sm text-surface-fg-muted">Pune, since 2019</span>
        </span>
        <Badge data-keeps>New</Badge>
        <Button data-keeps size="sm" variant="soft" asChild><span>Open</span></Button>
      </span>
    )
    return (
      <div className="flex flex-wrap items-start gap-ds-06 p-ds-06">
        {(['icon', 'dot', 'tick'] as const).map((mark) => (
          <div key={mark} data-selected-mark={mark}>
            <Table>
              <TableBody>
                <TableRow data-state="selected"><TableCell>{cell}</TableCell><TableCell numeric>₹1,84,500</TableCell></TableRow>
              </TableBody>
            </Table>
            <MasterDetail defaultSelected="a" masterWidth="400px" breakpoint="sm">
              <MasterDetail.List><MasterDetail.ListItem value="a">{cell}</MasterDetail.ListItem></MasterDetail.List>
              <MasterDetail.Detail>{null}</MasterDetail.Detail>
            </MasterDetail>
          </div>
        ))}
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const all = (selector: string) => [...canvasElement.querySelectorAll(selector)]
    await expect(all('[data-name]').map(isHeavier)).toEqual(Array(6).fill(true))
    await expect(all('[data-keeps]').map(isHeavier)).toEqual(Array(24).fill(false))
  },
}

const OTHER_THEME = {
  '--color-accent-9': 'var(--color-success-9)',
  '--color-surface-panel-active': 'var(--color-success-3)',
} as CSSProperties

/** The mark is set far above, and an area with its own theme still gets its own colours. */
export const ThemedArea: Story = {
  name: 'Test: an area with another theme',
  render: () => (
    <div className="flex gap-ds-06 p-ds-06">
      {(['block', 'dot'] as const).map((mark) => (
        <div key={mark} data-selected-mark={mark} className="flex gap-ds-06">
          {[undefined, OTHER_THEME].map((style, i) => (
            <div key={i} style={style}>
              <TreeView aria-label={`${mark} ${i}`} defaultSelected={['a']} className="w-40">
                <TreeItem itemId="a" label="Invoices" icon={IconFolder} />
              </TreeView>
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [block, themedBlock, dot, themedDot] = canvasElement.querySelectorAll('[data-tree-item]')
    await expect(isClear(block)).toBe(false)
    await expect(fill(themedBlock)).not.toBe(fill(block))
    const colour = (el: Element) => getComputedStyle(el, '::after').backgroundColor
    await expect(colour(dot)).not.toMatch(CLEAR)
    await expect(colour(themedDot)).not.toBe(colour(dot))
  },
}

/** A second label, an own colour and a second checkbox column keep their own look. */
export const OwnParts: Story = {
  name: 'Test: parts of a picked item',
  render: () => (
    <div className="flex items-start gap-ds-06 p-ds-06">
      {(['icon', 'block', 'dot', 'tick'] as const).map((mark) => (
        <div key={mark} data-selected-mark={mark} className="w-60">
          <TreeView aria-label={mark} defaultSelected={['a']}>
            <TreeItem itemId="a" label="Invoices" icon={IconFolder} secondaryLabel="12" />
          </TreeView>
          <SidebarProvider className="min-h-0! w-52!">
            <Sidebar collapsible="none" className="h-auto w-52">
              <SidebarGroup>
                <SidebarMenu>
                  <SidebarMenuItem><SidebarMenuButton>Home</SidebarMenuButton></SidebarMenuItem>
                  <SidebarMenuItem><SidebarMenuButton className="text-error-11">Sign out</SidebarMenuButton></SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroup>
            </Sidebar>
          </SidebarProvider>
          <Table>
            <TableBody>
              <TableRow data-state="selected">
                <TableCell className="font-medium">Meru Foods</TableCell>
                <TableCell><Checkbox aria-label="Billable" /></TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const shown = (selector: string, pseudo: string) =>
      [...canvasElement.querySelectorAll(selector)].map((el) => getComputedStyle(el, pseudo).content !== 'none')
    await expect(shown('[data-tree-item]', '::after')).toEqual([false, false, true, true])
    // Only a row that starts with its checkbox has the tick already.
    await expect(shown('td:first-child', '::before')).toEqual([false, false, true, true])
    await expect(isHeavier(canvasElement.querySelector('td')!)).toBe(true)
    const [home, out] = canvasElement.querySelectorAll('[data-sidebar=menu-button]')
    await expect(getComputedStyle(out).color).not.toBe(getComputedStyle(home).color)
  },
}

/** Collapsed to icons, the filled icon is the mark. An outline icon gets a grey block, or nothing would show. */
export const CollapsedMenu: Story = {
  render: () => (
    <div className="flex">
      {(['icon', 'block', 'dot', 'tick'] as const).map((mark) => (
        <SidebarProvider key={mark} defaultOpen={false} className="relative min-h-64! w-28!">
          <Sidebar collapsible="icon" selectedMark={mark} className="absolute! h-64!">
            <SidebarContent>
              <SidebarGroup>
                <SidebarMenu>
                  <SidebarMenuItem><SidebarMenuButton aria-label="Home"><IconHome /></SidebarMenuButton></SidebarMenuItem>
                  <SidebarMenuItem><SidebarMenuButton aria-label="Leave" isActive><IconCalendarFilled /></SidebarMenuButton></SidebarMenuItem>
                  <SidebarMenuItem><SidebarMenuButton aria-label="Leave, outline icon" isActive><IconCalendar /></SidebarMenuButton></SidebarMenuItem>
                  <SidebarMenuItem><SidebarMenuButton aria-label="People"><IconUsers /></SidebarMenuButton></SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>
        </SidebarProvider>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const items = [...canvasElement.querySelectorAll('[data-active=true]')]
    await expect(items.map((el) => getComputedStyle(el, '::after').content !== 'none')).toEqual([false, false, false, false, true, true, true, true])
    await expect(items.map((el) => isClear(el))).toEqual([true, false, false, false, true, true, true, true])
  },
}
