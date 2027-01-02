import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { DataTable } from './data-table'
import type { ColumnDef } from '@tanstack/react-table'
import { Badge } from './badge'

/**
 * DataTableToolbar is rendered via the DataTable component's `toolbar` prop.
 * These stories demonstrate toolbar features through the parent DataTable,
 * which is how the toolbar is used in practice.
 */

type Employee = {
  id: string
  name: string
  department: string
  role: string
  status: 'active' | 'on-leave' | 'inactive'
}

const columns: ColumnDef<Employee>[] = [
  {
    accessorKey: 'id',
    header: 'ID',
  },
  {
    accessorKey: 'name',
    header: 'Name',
  },
  {
    accessorKey: 'department',
    header: 'Department',
  },
  {
    accessorKey: 'role',
    header: 'Role',
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const status = row.getValue('status') as string
      const variant =
        status === 'active'
          ? 'success'
          : status === 'on-leave'
            ? 'warning'
            : 'neutral'
      return (
        <Badge variant={variant}>
          {status}
        </Badge>
      )
    },
  },
]

const data: Employee[] = [
  { id: 'EMP-001', name: 'Aisha Patel', department: 'Engineering', role: 'Tech Lead', status: 'active' },
  { id: 'EMP-002', name: 'Rahul Sharma', department: 'Design', role: 'Senior Designer', status: 'active' },
  { id: 'EMP-003', name: 'Priya Singh', department: 'Engineering', role: 'Developer', status: 'on-leave' },
  { id: 'EMP-004', name: 'Vikram Reddy', department: 'Product', role: 'Product Manager', status: 'active' },
  { id: 'EMP-005', name: 'Neha Gupta', department: 'Engineering', role: 'Developer', status: 'inactive' },
  { id: 'EMP-006', name: 'Arjun Malhotra', department: 'Design', role: 'UX Researcher', status: 'active' },
  { id: 'EMP-007', name: 'Deepa Nair', department: 'Engineering', role: 'QA Engineer', status: 'active' },
  { id: 'EMP-008', name: 'Karan Joshi', department: 'Product', role: 'Analyst', status: 'on-leave' },
]

const meta: Meta = {
  title: 'Components/Data Display/DataTableToolbar',
  tags: ['autodocs', 'stable'],
  parameters: {
    docs: {
      description: {
        component: '**Barrel-isolated** — import via `import { DataTableToolbar } from "@devalok/shilp-sutra/ui/data-table-toolbar"` (not available from the main `ui` barrel).',
      },
    },
  },
}
export default meta
type Story = StoryObj

export const Default: Story = {
  render: () => (
    <DataTable
      columns={columns}
      data={data}
      toolbar
      density="standard"
    />
  ),
}

export const WithGlobalSearch: Story = {
  render: () => (
    <DataTable
      columns={columns}
      data={data}
      toolbar
      globalFilter
      density="standard"
    />
  ),
}

export const CompactDensity: Story = {
  render: () => (
    <DataTable
      columns={columns}
      data={data}
      toolbar
      density="compact"
    />
  ),
}

export const ComfortableDensity: Story = {
  render: () => (
    <DataTable
      columns={columns}
      data={data}
      toolbar
      density="comfortable"
    />
  ),
}

export const WithSortingAndFiltering: Story = {
  render: () => (
    <DataTable
      columns={columns}
      data={data}
      toolbar
      sortable
      filterable
      globalFilter
      density="standard"
    />
  ),
}

export const WithPagination: Story = {
  render: () => (
    <DataTable
      columns={columns}
      data={data}
      toolbar
      globalFilter
      sortable
      paginated
      pageSize={4}
      density="standard"
    />
  ),
}

function FullFeaturedToolbarDemo() {
  const [selected, setSelected] = useState<Employee[]>([])

  return (
    <div className="space-y-ds-04">
      <p className="text-ds-sm text-surface-fg-muted">
        {selected.length} of {data.length} row(s) selected
      </p>
      <DataTable
        columns={columns}
        data={data}
        toolbar
        sortable
        filterable
        globalFilter
        paginated
        pageSize={5}
        selectable
        onSelectionChange={setSelected}
        density="standard"
      />
    </div>
  )
}

export const FullFeatured: Story = {
  render: () => <FullFeaturedToolbarDemo />,
}

export const AllDensities: Story = {
  render: () => (
    <div className="space-y-ds-08">
      <div className="space-y-ds-03">
        <span className="text-ds-sm font-semibold text-surface-fg-muted">
          Compact
        </span>
        <DataTable
          columns={columns}
          data={data.slice(0, 3)}
          toolbar
          density="compact"
        />
      </div>
      <div className="space-y-ds-03">
        <span className="text-ds-sm font-semibold text-surface-fg-muted">
          Standard
        </span>
        <DataTable
          columns={columns}
          data={data.slice(0, 3)}
          toolbar
          density="standard"
        />
      </div>
      <div className="space-y-ds-03">
        <span className="text-ds-sm font-semibold text-surface-fg-muted">
          Comfortable
        </span>
        <DataTable
          columns={columns}
          data={data.slice(0, 3)}
          toolbar
          density="comfortable"
        />
      </div>
    </div>
  ),
}

const phone390 = {
  layout: 'fullscreen',
  viewport: {
    defaultViewport: 'phone390',
    options: { phone390: { name: 'Phone 390', styles: { width: '390px', height: '844px' } } },
  },
}

/** The page must not scroll sideways, and every control must stay inside the table's width. */
async function expectToolbarFits(canvasElement: HTMLElement) {
  const root = document.documentElement
  await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth)
  const canvas = within(canvasElement)
  // The table's scroll box is as wide as the space the DataTable has.
  const space = canvas.getByRole('table').parentElement!.getBoundingClientRect()
  const controls = [
    ...canvas.queryAllByRole('textbox', { name: 'Search all columns' }),
    canvas.getByRole('button', { name: /column visibility/i }),
    canvas.getByRole('button', { name: /table density/i }),
    canvas.getByRole('button', { name: /export/i }),
  ]
  for (const control of controls) {
    const box = control.getBoundingClientRect()
    await expect(box.left).toBeGreaterThanOrEqual(space.left - 1)
    await expect(box.right).toBeLessThanOrEqual(space.right + 1)
  }
}

/**
 * Search plus buttons on a 390 px phone. The buttons move to a second line, so
 * the search field gets the full width and the page does not scroll sideways.
 */
export const SearchOnPhone: Story = {
  parameters: phone390,
  render: () => (
    <DataTable columns={columns} data={data.slice(0, 4)} toolbar globalFilter />
  ),
  play: async ({ canvasElement }) => {
    await expectToolbarFits(canvasElement)
    const search = within(canvasElement).getByRole('textbox', { name: 'Search all columns' })
    // Wide enough to show its whole placeholder.
    await expect(search.scrollWidth).toBeLessThanOrEqual(search.clientWidth)
  },
}

/**
 * The same phone with the table inside a padded container, where the three
 * buttons alone are wider than the space left. They wrap, right-aligned.
 */
export const NarrowContainerOnPhone: Story = {
  parameters: phone390,
  render: () => (
    <div className="p-ds-05">
      <DataTable
        columns={columns}
        data={data.slice(0, 4)}
        toolbar
        density="comfortable"
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expectToolbarFits(canvasElement)
  },
}
