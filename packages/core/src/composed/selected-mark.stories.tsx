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
import { expect, within } from 'storybook/test'

import { Badge } from '../ui/badge'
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

function checkMark(mark: SelectedMark | undefined): Story['play'] {
  return async ({ canvasElement }) => {
    const items = marked(canvasElement)
    for (const [name, el] of Object.entries(items)) {
      const end = getComputedStyle(el, '::after')
      await expect(getComputedStyle(el).fontWeight, name).toBe('600')
      await expect(isClear(el), `${name} has no fill`).toBe(mark !== 'block')
      const arrow = name === 'option' && (mark === undefined || mark === 'icon')
      await expect(end.content !== 'none', `${name} ends in a mark`).toBe(arrow || mark === 'dot' || mark === 'tick')
      if (mark === 'dot') await expect(end.width, name).toBe('7px')
      if (mark === 'tick') await expect(end.rotate, name).toBe('45deg')
    }
    const name = canvasElement.querySelector('tr[data-state=selected] [data-row-name]')!
    await expect(getComputedStyle(name).fontWeight).toBe('600')
    await expect(isClear(name)).toBe(mark !== 'block')
    await expect(getComputedStyle(items.tree.querySelector('[id]')!).fontWeight).toBe('600')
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
    // The mark and the picked state change no row height.
    for (const table of canvasElement.querySelectorAll('table')) {
      const heights = [...table.rows].map((row) => row.getBoundingClientRect().height)
      await expect(Math.max(...heights) - Math.min(...heights)).toBeLessThan(1.5)
    }
  },
}

/** Collapsed to icons there are no words, so the item gets a grey block by default. */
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
                  <SidebarMenuItem><SidebarMenuButton aria-label="Leave" isActive><IconCalendar /></SidebarMenuButton></SidebarMenuItem>
                  <SidebarMenuItem><SidebarMenuButton aria-label="People"><IconUsers /></SidebarMenuButton></SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>
        </SidebarProvider>
      ))}
    </div>
  ),
}
