import type { Meta, StoryObj } from '@storybook/react-vite'
import { within, userEvent, expect, waitFor } from 'storybook/test'
import { useState } from 'react'
import { IconArchive } from '@tabler/icons-react'
import { DataTable } from './data-table'
import type { ColumnDef, Table as TableInstance } from '@tanstack/react-table'
import { Badge } from './badge'
import { IconButton } from './icon-button'

type Task = {
  id: string
  title: string
  status: 'todo' | 'in-progress' | 'done'
  priority: 'low' | 'medium' | 'high'
}

const columns: ColumnDef<Task>[] = [
  {
    accessorKey: 'id',
    header: 'ID',
  },
  {
    accessorKey: 'title',
    header: 'Title',
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const status = row.getValue('status') as string
      const variant = status === 'done' ? 'success' : status === 'in-progress' ? 'info' : 'neutral'
      return <Badge color={variant}>{status}</Badge>
    },
  },
  {
    accessorKey: 'priority',
    header: 'Priority',
    cell: ({ row }) => {
      const priority = row.getValue('priority') as string
      const variant = priority === 'high' ? 'error' : priority === 'medium' ? 'warning' : 'neutral'
      return <Badge color={variant}>{priority}</Badge>
    },
  },
]

const data: Task[] = [
  { id: 'TASK-001', title: 'Design system tokens', status: 'done', priority: 'high' },
  { id: 'TASK-002', title: 'Component extraction', status: 'in-progress', priority: 'high' },
  { id: 'TASK-003', title: 'Storybook setup', status: 'in-progress', priority: 'medium' },
  { id: 'TASK-004', title: 'Write unit tests', status: 'todo', priority: 'medium' },
  { id: 'TASK-005', title: 'Documentation', status: 'todo', priority: 'low' },
]

const meta: Meta<typeof DataTable> = {
  title: 'Components/Data Display/DataTable',
  component: DataTable,
  tags: ['autodocs', 'stable'],
  parameters: {
    docs: {
      description: {
        component: '**Barrel-isolated** — import via `import { DataTable } from "@devalok/shilp-sutra/ui/data-table"` (not available from the main `ui` barrel).',
      },
    },
  },
}
export default meta
type Story = StoryObj<typeof DataTable>

export const Default: Story = {
  render: () => <DataTable columns={columns} data={data} />,
}

export const Empty: Story = {
  render: () => <DataTable columns={columns} data={[]} />,
}

export const CustomNoResults: Story = {
  render: () => (
    <DataTable
      columns={columns}
      data={[]}
      noResultsText="No tasks match your filter criteria."
    />
  ),
}

export const SingleRow: Story = {
  render: () => <DataTable columns={columns} data={[data[0]]} />,
}

export const Sortable: Story = {
  render: () => <DataTable columns={columns} data={data} sortable />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    // Click the "Title" column header to sort
    const titleHeader = canvas.getByRole('columnheader', { name: /title/i })
    await userEvent.click(titleHeader)
    // Verify the sort indicator appeared (the header should now have an aria-sort attribute)
    await waitFor(() => expect(titleHeader).toHaveAttribute('aria-sort'))
  },
}

const filterData: Task[] = [
  { id: 'TASK-001', title: 'Design system tokens', status: 'done', priority: 'high' },
  { id: 'TASK-002', title: 'Component extraction', status: 'in-progress', priority: 'high' },
  { id: 'TASK-003', title: 'Storybook setup', status: 'in-progress', priority: 'medium' },
  { id: 'TASK-004', title: 'Write unit tests', status: 'todo', priority: 'medium' },
  { id: 'TASK-005', title: 'Documentation', status: 'todo', priority: 'low' },
  { id: 'TASK-006', title: 'Accessibility audit', status: 'in-progress', priority: 'high' },
  { id: 'TASK-007', title: 'Deploy pipeline', status: 'done', priority: 'medium' },
  { id: 'TASK-008', title: 'Dark mode support', status: 'todo', priority: 'high' },
  { id: 'TASK-009', title: 'Performance optimization', status: 'in-progress', priority: 'medium' },
  { id: 'TASK-010', title: 'Release v1.0', status: 'todo', priority: 'low' },
]

export const Filterable: Story = {
  render: () => (
    <DataTable
      columns={columns}
      data={filterData}
      sortable
      filterable
      globalFilter
    />
  ),
}

export const Paginated: Story = {
  render: () => (
    <DataTable
      columns={columns}
      data={filterData}
      paginated
      pageSize={3}
    />
  ),
}

const largeData: Task[] = Array.from({ length: 50 }, (_, i) => ({
  id: `TASK-${String(i + 1).padStart(3, '0')}`,
  title: `Task item ${i + 1}`,
  status: (['todo', 'in-progress', 'done'] as const)[i % 3],
  priority: (['low', 'medium', 'high'] as const)[i % 3],
}))

/**
 * Keyboard regression test: Enter on Next until the last page disables the
 * button. Focus must move to the page number instead of falling to <body>,
 * and the same on the way back to the first page.
 */
export const PaginationKeepsFocus: Story = {
  tags: ['!autodocs'],
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => <DataTable columns={columns} data={data} paginated pageSize={2} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const next = canvas.getByRole('button', { name: 'Next page' })
    const previous = canvas.getByRole('button', { name: 'Previous page' })

    next.focus()
    await userEvent.keyboard('{Enter}{Enter}')
    await expect(next).toBeDisabled()
    await waitFor(() => expect(canvas.getByText('Page 3 of 3')).toHaveFocus())

    await userEvent.tab({ shift: true })
    await expect(previous).toHaveFocus()
    await userEvent.keyboard('{Enter}{Enter}')
    await expect(previous).toBeDisabled()
    await waitFor(() => expect(canvas.getByText('Page 1 of 3')).toHaveFocus())
  },
}

export const PaginatedLargeDataset: Story = {
  render: () => (
    <DataTable
      columns={columns}
      data={largeData}
      sortable
      paginated
      pageSize={10}
      pageSizeOptions={[5, 10, 25, 50]}
    />
  ),
}

function SelectableDemo() {
  const [selected, setSelected] = useState<Task[]>([])

  return (
    <div className="space-y-ds-04">
      <p className="text-ds-sm text-surface-fg-muted">
        {selected.length} of {filterData.length} row(s) selected
      </p>
      <DataTable
        columns={columns}
        data={filterData}
        selectable
        onSelectionChange={setSelected}
      />
    </div>
  )
}

export const Selectable: Story = {
  render: () => <SelectableDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    // Click the first row checkbox (skip the header checkbox)
    const checkboxes = canvas.getAllByRole('checkbox')
    // checkboxes[0] is the header "select all", checkboxes[1] is the first row
    await userEvent.click(checkboxes[1])
    // Verify the selection count updated
    await waitFor(() => expect(canvas.getByText(/1 of 10 row\(s\) selected/)).toBeVisible())
  },
}

export const WithToolbar: Story = {
  render: () => (
    <DataTable
      columns={columns}
      data={filterData}
      sortable
      filterable
      globalFilter
      paginated
      selectable
      toolbar
      density="standard"
    />
  ),
}

export const CompactDensity: Story = {
  render: () => (
    <DataTable
      columns={columns}
      data={filterData}
      density="compact"
      toolbar
    />
  ),
}

export const ComfortableDensity: Story = {
  render: () => (
    <DataTable
      columns={columns}
      data={filterData}
      density="comfortable"
      toolbar
    />
  ),
}

export const WithColumnPinning: Story = {
  render: () => (
    <div className="max-w-[500px] overflow-auto">
      <DataTable
        columns={columns}
        data={filterData}
        toolbar
        columnPinning={{ left: ['id'], right: ['priority'] }}
      />
    </div>
  ),
}

/** Every mark over a pinned column, in both directions. Only `block` changes the row's background. */
export const PickedRows: Story = {
  name: 'Test: picked rows show the chosen mark',
  render: () => (
    <div style={{ display: 'grid', gap: 32 }}>
      {(['icon', 'block', 'dot', 'tick'] as const).flatMap((mark) =>
        (['ltr', 'rtl'] as const).map((dir) => (
          <div key={mark + dir} dir={dir} style={{ maxWidth: 500 }}>
            <DataTable
              columns={columns}
              data={filterData.slice(0, 4)}
              getRowId={(row) => row.id}
              selectable
              selectedMark={mark}
              selectedIds={new Set([filterData[1]!.id, filterData[2]!.id])}
              columnPinning={{ left: ['_select', 'id'] }}
            />
          </div>
        )),
      )}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const filled = (cell: Element) => {
      const style = getComputedStyle(cell)
      return style.backgroundImage.startsWith('linear-gradient') && !/, 0\)|\/ 0\)/.test(style.backgroundImage)
    }
    for (const table of canvasElement.querySelectorAll('table')) {
      const mark = table.closest('[data-selected-mark]')!.getAttribute('data-selected-mark')
      const rows = [...table.tBodies[0]!.rows]
      await expect(rows.length).toBe(4)
      for (const [index, row] of rows.entries()) {
        const picked = index === 1 || index === 2
        const cells = [...row.cells]
        const names = cells.filter((cell) => cell.hasAttribute('data-row-name'))
        await expect(row.dataset.state === 'selected').toBe(picked)
        await expect(names.length).toBe(1)
        await expect(getComputedStyle(names[0]!).webkitTextStrokeWidth !== '0px', `${mark} row ${index} name`).toBe(picked)
        await expect(getComputedStyle(names[0]!, '::before').content !== 'none').toBe(picked && mark === 'dot')
        for (const cell of cells) await expect(filled(cell), `${mark} row ${index} fill`).toBe(picked && mark === 'block')
      }
      // Picking a row moves nothing.
      const heights = rows.map((row) => Math.round(row.getBoundingClientRect().height))
      await expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(1)
    }
  },
}

/** Two pinned columns on a side stand next to each other, whatever their real widths are. */
export const TwoPinnedColumns: Story = {
  name: 'Test: pinned columns do not leave a gap or overlap',
  render: () => (
    <div style={{ display: 'grid', gap: 32 }}>
      {([undefined, 'rtl'] as const).map((dir) => (
        <div key={dir ?? 'ltr'} dir={dir} style={{ width: 280 }}>
          <DataTable
            columns={columns}
            data={filterData.slice(0, 4)}
            getRowId={(row) => row.id}
            selectable
            filterable
            columnPinning={{ left: ['_select', 'id'], right: ['status', 'priority'] }}
          />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const x = (el: Element) => el.getBoundingClientRect()
    for (const table of canvasElement.querySelectorAll<HTMLElement>('table')) {
      const box = table.parentElement!
      await expect(box.scrollWidth).toBeGreaterThan(box.clientWidth)
      const rtl = getComputedStyle(table).direction === 'rtl'
      for (const scroll of [0, 40, 1000]) {
        box.scrollLeft = rtl ? -scroll : scroll
        await waitFor(() => {
          for (const row of table.querySelectorAll('tr')) {
            const pinned = [...row.querySelectorAll('[data-pinned]')].map(x)
            const [a, b, c, d] = rtl ? pinned.reverse() : pinned
            // Each pair touches, and stays at its side of the box.
            expect(Math.abs(a!.left - x(box).left)).toBeLessThan(1)
            expect(Math.abs(b!.left - a!.right)).toBeLessThan(1)
            expect(Math.abs(d!.left - c!.right)).toBeLessThan(1)
            expect(Math.abs(d!.right - x(box).right)).toBeLessThan(1)
          }
        })
      }
    }
  },
}

/** Another column pinned in the same position: its own width counts, not the old one's. */
export const PinnedColumnSwapped: Story = {
  name: 'Test: pinning another column measures again',
  render: () => (
    <div style={{ width: 280 }}>
      <DataTable
        columns={[
          { accessorKey: 'id', header: 'ID' },
          { accessorKey: 'title', header: 'Title' },
          {
            accessorKey: 'status',
            header: ({ table }) => (
              <button type="button" onClick={() => table.setColumnPinning({ left: ['priority', 'id'], right: [] })}>
                Pin priority
              </button>
            ),
          },
          { accessorKey: 'priority', header: 'P' },
        ]}
        data={filterData.slice(0, 4)}
        getRowId={(row) => row.id}
        columnPinning={{ left: ['title', 'id'] }}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const touching = (name: string) =>
      waitFor(() => {
        const [first, second] = [...canvasElement.querySelectorAll('thead [data-pinned=left]')]
        expect(first).toHaveTextContent(name)
        expect(Math.abs(second!.getBoundingClientRect().left - first!.getBoundingClientRect().right)).toBeLessThan(1)
      })
    const box = canvasElement.querySelector('table')!.parentElement!
    box.scrollLeft = 1000
    await touching('Title')
    // The button may sit under the pinned columns, so not a pointer click.
    within(canvasElement).getByRole('button', { name: 'Pin priority' }).click()
    await touching('P')
  },
}

// --- Cell Editing ---

/** Editable columns — ID is not editable, rest are */
const editableColumns: ColumnDef<Task>[] = [
  {
    accessorKey: 'id',
    header: 'ID',
    meta: { enableEditing: false },
  },
  {
    accessorKey: 'title',
    header: 'Title',
  },
  {
    accessorKey: 'status',
    header: 'Status',
  },
  {
    accessorKey: 'priority',
    header: 'Priority',
  },
]

function EditableDemo() {
  const [tableData, setTableData] = useState<Task[]>([...filterData])
  const [lastEdit, setLastEdit] = useState<string>('')

  return (
    <div className="space-y-ds-04">
      <p className="text-ds-sm text-surface-fg-muted">
        Double-click a cell to edit. ID column is read-only.
      </p>
      {lastEdit && (
        <p className="text-ds-sm text-accent-11 font-medium">
          Last edit: {lastEdit}
        </p>
      )}
      <DataTable
        columns={editableColumns}
        data={tableData}
        editable
        onCellEdit={(rowIndex, columnId, value) => {
          setLastEdit(`Row ${rowIndex}, column "${columnId}" => "${String(value)}"`)
          setTableData((prev) => {
            const next = [...prev]
            next[rowIndex] = { ...next[rowIndex], [columnId]: value } as Task
            return next
          })
        }}
      />
    </div>
  )
}

export const Editable: Story = {
  render: () => <EditableDemo />,
}

// --- Row Expansion ---

function ExpandableDemo() {
  return (
    <div className="space-y-ds-04">
      <p className="text-ds-sm text-surface-fg-muted">
        Click the chevron to expand a row and see its detail panel.
      </p>
      <DataTable
        columns={columns}
        data={filterData}
        expandable
        renderExpanded={(row) => (
          <div className="space-y-ds-02">
            <h4 className="text-ds-md font-semibold text-surface-fg">
              {row.title}
            </h4>
            <dl className="grid grid-cols-[auto_1fr] gap-x-ds-04 gap-y-ds-02 text-ds-sm">
              <dt className="text-surface-fg-muted font-medium">ID:</dt>
              <dd className="text-surface-fg">{row.id}</dd>
              <dt className="text-surface-fg-muted font-medium">Status:</dt>
              <dd className="text-surface-fg">{row.status}</dd>
              <dt className="text-surface-fg-muted font-medium">Priority:</dt>
              <dd className="text-surface-fg">{row.priority}</dd>
              <dt className="text-surface-fg-muted font-medium">Description:</dt>
              <dd className="text-surface-fg">
                This is a detailed description of {row.title.toLowerCase()}.
                It contains additional context that does not fit in the main table row.
              </dd>
            </dl>
          </div>
        )}
      />
    </div>
  )
}

export const Expandable: Story = {
  render: () => <ExpandableDemo />,
}

// --- Virtualized Large Dataset ---

const hugeData: Task[] = Array.from({ length: 10000 }, (_, i) => ({
  id: `TASK-${String(i + 1).padStart(5, '0')}`,
  title: `Task item ${i + 1}`,
  status: (['todo', 'in-progress', 'done'] as const)[i % 3],
  priority: (['low', 'medium', 'high'] as const)[i % 3],
}))

/** Plain text columns for virtualized table (no Badge for performance) */
const plainColumns: ColumnDef<Task>[] = [
  { accessorKey: 'id', header: 'ID' },
  { accessorKey: 'title', header: 'Title' },
  { accessorKey: 'status', header: 'Status' },
  { accessorKey: 'priority', header: 'Priority' },
]

export const VirtualizedLargeDataset: Story = {
  render: () => (
    <div className="space-y-ds-04">
      <p className="text-ds-sm text-surface-fg-muted">
        10,000 rows rendered with virtualization. Scroll to see smooth performance.
      </p>
      <DataTable
        columns={plainColumns}
        data={hugeData}
        virtualRows
        virtualRowHeight={48}
        maxHeight={600}
        sortable
      />
    </div>
  ),
}

/**
 * `virtualRows` + `expandable`. Each windowed row is its own measured row group,
 * so an expanded panel of any height pushes the rows below it instead of painting
 * over them — `virtualRowHeight` is only the pre-measurement estimate.
 */
export const VirtualizedExpandable: Story = {
  render: () => (
    <div className="space-y-ds-04">
      <p className="text-ds-sm text-surface-fg-muted">
        10,000 virtualized rows with expandable detail panels. Expand a row, then
        scroll — the rows below shift down by the panel&apos;s real height.
      </p>
      <DataTable
        columns={plainColumns}
        data={hugeData}
        virtualRows
        virtualRowHeight={48}
        maxHeight={600}
        expandable
        renderExpanded={(row) => (
          <div className="space-y-ds-02 text-ds-sm">
            <p className="font-semibold text-surface-fg">{row.title}</p>
            <p className="text-surface-fg-muted">
              Deliberately tall content so the height difference is visible: this
              panel is several lines of prose plus a metadata list, none of which
              would fit inside a 48px row.
            </p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-ds-04 gap-y-ds-01">
              <dt className="font-medium text-surface-fg-muted">ID</dt>
              <dd className="text-surface-fg">{row.id}</dd>
              <dt className="font-medium text-surface-fg-muted">Status</dt>
              <dd className="text-surface-fg">{row.status}</dd>
              <dt className="font-medium text-surface-fg-muted">Priority</dt>
              <dd className="text-surface-fg">{row.priority}</dd>
            </dl>
          </div>
        )}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getAllByLabelText('Expand row')[0])
    await waitFor(() =>
      expect(canvas.getByText('TASK-00001', { selector: 'dd' })).toBeVisible(),
    )
  },
}

// --- Full Featured ---

function FullFeaturedDemo() {
  const [tableData, setTableData] = useState<Task[]>([...filterData])
  const [selected, setSelected] = useState<Task[]>([])
  const [lastEdit, setLastEdit] = useState<string>('')

  return (
    <div className="space-y-ds-04">
      <p className="text-ds-sm text-surface-fg-muted">
        All features enabled: sorting, filtering, pagination, selection, toolbar,
        density, editable cells, and expandable rows.
      </p>
      <div className="flex gap-ds-04 text-ds-sm text-surface-fg-muted">
        <span>{selected.length} selected</span>
        {lastEdit && <span>Last edit: {lastEdit}</span>}
      </div>
      <DataTable
        columns={editableColumns}
        data={tableData}
        sortable
        filterable
        globalFilter
        paginated
        pageSize={5}
        selectable
        onSelectionChange={setSelected}
        toolbar
        density="standard"
        editable
        onCellEdit={(rowIndex, columnId, value) => {
          setLastEdit(`[${rowIndex}].${columnId} = "${String(value)}"`)
          setTableData((prev) => {
            const next = [...prev]
            next[rowIndex] = { ...next[rowIndex], [columnId]: value } as Task
            return next
          })
        }}
        expandable
        renderExpanded={(row) => (
          <div className="text-ds-sm text-surface-fg">
            <strong>Detail panel for {row.id}:</strong> {row.title} — Status: {row.status}, Priority: {row.priority}
          </div>
        )}
      />
    </div>
  )
}

export const FullFeatured: Story = {
  render: () => <FullFeaturedDemo />,
}

// --- Time Off Calendar (Karm Demo) ---

type TimeOffRow = { name: string } & Record<string, string | undefined>

const timeOffEmployees = [
  'Aisha Patel',
  'Rahul Sharma',
  'Priya Singh',
  'Vikram Reddy',
  'Neha Gupta',
  'Arjun Malhotra',
  'Deepa Nair',
  'Karan Joshi',
]

/**
 * Seed-based pseudo-random number generator so the story renders
 * the same leave pattern on every mount (no flicker on HMR).
 */
function seededRandom(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807 + 0) % 2147483647
    return (s - 1) / 2147483646
  }
}

function formatDate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function buildTimeOffColumns(): ColumnDef<TimeOffRow>[] {
  const today = new Date()
  const year = today.getFullYear()
  const month = today.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const dayColumns: ColumnDef<TimeOffRow>[] = Array.from(
    { length: daysInMonth },
    (_, i) => {
      const date = new Date(year, month, i + 1)
      const dayKey = formatDate(date)
      const isWeekend = date.getDay() === 0 || date.getDay() === 6

      return {
        accessorKey: dayKey,
        header: String(i + 1),
        cell: ({ row }) => {
          const status = row.getValue(dayKey) as string | undefined
          if (!status) {
            return isWeekend ? (
              <span className="text-disabled">&mdash;</span>
            ) : null
          }
          const color = {
            approved: 'success' as const,
            pending: 'warning' as const,
            rejected: 'error' as const,
            holiday: 'info' as const,
          }[status]
          return (
            <Badge color={color} size="sm">
              {status[0].toUpperCase()}
            </Badge>
          )
        },
        enableSorting: false,
        enableColumnFilter: false,
        size: 40,
      }
    },
  )

  return [
    {
      accessorKey: 'name',
      header: 'Employee',
      enableSorting: false,
      size: 160,
    },
    ...dayColumns,
  ]
}

function generateTimeOffData(): TimeOffRow[] {
  const today = new Date()
  const year = today.getFullYear()
  const month = today.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const rand = seededRandom(42)
  const statuses = ['approved', 'pending', 'rejected'] as const

  return timeOffEmployees.map((name) => {
    const row: TimeOffRow = { name }
    const leaveCount = Math.floor(rand() * 5) + 2
    for (let i = 0; i < leaveCount; i++) {
      const dayIdx = Math.floor(rand() * daysInMonth)
      const date = new Date(year, month, dayIdx + 1)
      row[formatDate(date)] = statuses[Math.floor(rand() * statuses.length)]
    }
    // Common holiday on the 15th
    row[formatDate(new Date(year, month, 15))] = 'holiday'
    return row
  })
}

const timeOffColumns = buildTimeOffColumns()
const timeOffData = generateTimeOffData()

/** Karm-style time-off / leave calendar view. */
export const TimeOffCalendar: Story = {
  render: () => (
    <div className="max-w-[900px]">
      <DataTable
        columns={timeOffColumns}
        data={timeOffData}
        toolbar
        density="compact"
        columnPinning={{ left: ['name'] }}
      />
    </div>
  ),
}

// --- Loading State ---

export const Loading: Story = {
  render: () => (
    <DataTable
      columns={columns}
      data={[]}
      loading
      paginated
      pageSize={5}
    />
  ),
}

// --- Empty State ---

export const EmptyState: Story = {
  render: () => (
    <DataTable
      columns={columns}
      data={[]}
      emptyState={
        <div className="flex flex-col items-center gap-ds-03 py-ds-07">
          <span className="text-ds-lg text-surface-fg-subtle">No projects found</span>
          <span className="text-ds-sm text-surface-fg-subtle">Create your first project to get started.</span>
        </div>
      }
    />
  ),
}

// --- Server-Side Pagination ---

function ServerSidePaginationDemo() {
  const [page, setPage] = useState(1)
  const pageSize = 3
  const total = filterData.length
  const pageData = filterData.slice((page - 1) * pageSize, page * pageSize)

  return (
    <div className="space-y-ds-04">
      <p className="text-ds-sm text-surface-fg-muted">
        Server-side pagination — page {page} of {Math.ceil(total / pageSize)}, {total} total rows.
      </p>
      <DataTable
        columns={columns}
        data={pageData}
        pagination={{ page, pageSize, total, onPageChange: setPage }}
        getRowId={(row) => row.id}
      />
    </div>
  )
}

export const ServerSidePagination: Story = {
  render: () => <ServerSidePaginationDemo />,
}

// --- Server-Side Sort ---

function ServerSideSortDemo() {
  const [sortedData, setSortedData] = useState([...filterData])

  return (
    <div className="space-y-ds-04">
      <p className="text-ds-sm text-surface-fg-muted">
        Server-side sorting — onSort callback handles the sort, no client-side sort model.
      </p>
      <DataTable
        columns={columns}
        data={sortedData}
        sortable
        onSort={(key, direction) => {
          if (!direction) {
            setSortedData([...filterData])
            return
          }
          const sorted = [...filterData].sort((a, b) => {
            const aVal = String((a as Record<string, unknown>)[key] ?? '')
            const bVal = String((b as Record<string, unknown>)[key] ?? '')
            return direction === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal)
          })
          setSortedData(sorted)
        }}
        getRowId={(row) => row.id}
      />
    </div>
  )
}

export const ServerSideSort: Story = {
  render: () => <ServerSideSortDemo />,
}

// --- Controlled Selection ---

function ControlledSelectionDemo() {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set(['TASK-001', 'TASK-003']))

  return (
    <div className="space-y-ds-04">
      <p className="text-ds-sm text-surface-fg-muted">
        Selected: {selectedIds.size === 0 ? 'none' : Array.from(selectedIds).join(', ')}
      </p>
      <DataTable
        columns={columns}
        data={filterData}
        selectable
        selectedIds={selectedIds}
        onSelectionChange={(rows) => setSelectedIds(new Set(rows.map((r) => r.id)))}
        getRowId={(row) => row.id}
      />
    </div>
  )
}

export const ControlledSelection: Story = {
  render: () => <ControlledSelectionDemo />,
}

// --- Bulk Actions ---

export const BulkActions: Story = {
  render: () => (
    <DataTable
      columns={columns}
      data={filterData}
      selectable
      getRowId={(row) => row.id}
      bulkActions={[
        { label: 'Archive', onClick: (rows) => alert(`Archive ${rows.length} rows`), icon: IconArchive },
        { label: 'Add Label', onClick: (rows) => alert(`Label ${rows.length} rows`) },
        { label: 'Delete', onClick: (rows) => alert(`Delete ${rows.length} rows`), color: 'error' },
      ]}
    />
  ),
}

export const BulkActionsInline: Story = {
  name: 'Bulk actions — inline position',
  render: () => (
    <DataTable
      columns={columns}
      data={filterData}
      selectable
      getRowId={(row) => row.id}
      bulkActionsPosition="inline"
      bulkActions={[
        { label: 'Archive', onClick: (rows) => alert(`Archive ${rows.length} rows`), icon: IconArchive },
        { label: 'Delete', onClick: (rows) => alert(`Delete ${rows.length} rows`), color: 'error' },
      ]}
    />
  ),
}

// --- Sticky Header ---

/**
 * Scrolls the element that actually scrolls the rows, then checks the header is
 * still pinned to its top edge. Reads real layout, so it fails if anything
 * between the header and the scroller becomes the sticky scrollport (the bug
 * where Table's own `overflow-auto` wrapper swallowed `sticky top-0`).
 */
async function expectHeaderSticksOnScroll(canvasElement: HTMLElement) {
  const thead = canvasElement.querySelector('thead')!
  let scroller: HTMLElement | null = thead.parentElement
  while (scroller && scroller.scrollHeight <= scroller.clientHeight) {
    scroller = scroller.parentElement
  }
  if (!scroller || scroller === canvasElement.ownerDocument.documentElement) {
    throw new Error('no bounded vertical scroll container around the table')
  }
  scroller.scrollTop = 200
  await waitFor(() => expect(scroller!.scrollTop).toBeGreaterThan(0))
  await waitFor(() => {
    const offset =
      thead.getBoundingClientRect().top - scroller!.getBoundingClientRect().top
    expect(Math.abs(offset)).toBeLessThanOrEqual(1)
  })
}

/**
 * `stickyHeader` + `maxHeight`: the table becomes its own scroll box, capped at
 * `maxHeight`, so the header sticks while wide tables keep their horizontal
 * scroll. (A height on an outer wrapper div cannot do this: Table's own
 * `overflow-auto` wrapper sits between it and the header.)
 */
export const StickyHeader: Story = {
  render: () => (
    <DataTable
      columns={columns}
      data={largeData.slice(0, 30)}
      stickyHeader
      maxHeight={300}
      sortable
    />
  ),
  play: async ({ canvasElement }) => {
    await expectHeaderSticksOnScroll(canvasElement)
  },
}

/** `stickyHeader` + `virtualRows`: the header stays put inside the virtual scroll box. */
export const StickyHeaderVirtualized: Story = {
  render: () => (
    <DataTable
      columns={plainColumns}
      data={hugeData}
      virtualRows
      maxHeight={300}
      stickyHeader
    />
  ),
  play: async ({ canvasElement }) => {
    await expectHeaderSticksOnScroll(canvasElement)
  },
}

// --- Single Expand ---

export const SingleExpand: Story = {
  render: () => (
    <DataTable
      columns={columns}
      data={filterData}
      expandable
      singleExpand
      getRowId={(row) => row.id}
      renderExpanded={(row) => (
        <div className="text-ds-sm space-y-ds-02">
          <p><strong>Task:</strong> {row.title}</p>
          <p><strong>Status:</strong> {row.status}</p>
          <p><strong>Priority:</strong> {row.priority}</p>
          <p>Only one row can be expanded at a time.</p>
        </div>
      )}
    />
  ),
}

// --- OnRowClick ---

export const OnRowClick: Story = {
  render: () => (
    <div className="space-y-ds-04">
      <p className="text-ds-sm text-surface-fg-muted">
        Click a row to see the alert. Interactive elements (checkboxes, buttons) do not trigger the row click.
      </p>
      <DataTable
        columns={columns}
        data={filterData}
        getRowId={(row) => row.id}
        onRowClick={(row) => alert(`Clicked: ${row.title}`)}
      />
    </div>
  ),
}

// --- Per-column filter control ---

/**
 * `filterableColumns` narrows which columns get a filter input without touching
 * `enableColumnFilter` on every `ColumnDef`.
 */
export const FilterableColumns: Story = {
  render: () => (
    <div className="space-y-ds-04">
      <p className="text-ds-sm text-surface-fg-muted">
        Only Title and Status get filter inputs — ID and Priority are filterable in
        the model but have no input.
      </p>
      <DataTable
        columns={columns}
        data={filterData}
        filterable
        filterableColumns={['title', 'status']}
      />
    </div>
  ),
}

// --- Conditional row styling ---

/**
 * `rowClassName` returns a class per row. Use the real error/warning scale steps
 * (`bg-error-3`, `bg-warning-3`) — a step-3 tint stays legible under the row hover
 * and selected states.
 */
export const ConditionalRowStyling: Story = {
  render: () => (
    <div className="space-y-ds-04">
      <p className="text-ds-sm text-surface-fg-muted">
        High-priority rows are tinted with <code>bg-error-3</code>, in-progress rows
        with <code>bg-warning-3</code>.
      </p>
      <DataTable
        columns={columns}
        data={filterData}
        rowClassName={(row) => {
          if (row.priority === 'high') return 'bg-error-3'
          if (row.status === 'in-progress') return 'bg-warning-3'
          return undefined
        }}
      />
    </div>
  ),
}

// --- Export control ---

/**
 * The toolbar's Export button renders whenever `toolbar` is on. `enableExport={false}`
 * hides it; `onExport` replaces the built-in CSV with your own handler and hands you
 * the currently visible (filtered) rows.
 */
function ExportControlDemo() {
  const [lastExport, setLastExport] = useState<string>('')

  return (
    <div className="space-y-ds-05">
      <div className="space-y-ds-03">
        <p className="text-ds-sm text-surface-fg-muted">
          Custom <code>onExport</code> — receives the visible filtered rows instead
          of downloading a CSV. Filter first, then export.
        </p>
        {lastExport && (
          <p className="text-ds-sm font-medium text-accent-11">{lastExport}</p>
        )}
        <DataTable
          columns={columns}
          data={filterData}
          toolbar
          globalFilter
          onExport={(rows) =>
            setLastExport(
              `Exported ${rows.length} row(s): ${rows.map((r) => r.id).join(', ')}`,
            )
          }
        />
      </div>

      <div className="space-y-ds-03">
        <p className="text-ds-sm text-surface-fg-muted">
          <code>enableExport={'{false}'}</code> — no Export button. Worth doing with
          server-side pagination, where the built-in CSV can only see one page.
        </p>
        <DataTable columns={columns} data={filterData} toolbar enableExport={false} />
      </div>
    </div>
  )
}

export const ExportControl: Story = {
  render: () => <ExportControlDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    // Only the first table has an Export button.
    const exportButtons = canvas.getAllByLabelText('Export table as CSV')
    expect(exportButtons).toHaveLength(1)
    await userEvent.click(exportButtons[0])
    await waitFor(() => expect(canvas.getByText(/Exported 10 row\(s\)/)).toBeVisible())
  },
}

// --- Mobile card view ---

/**
 * `mobileView="card"` swaps the table for stacked cards below the `sm` breakpoint.
 * With `filterable`, the per-column filter inputs move above the card list — card
 * mode renders no `<thead>` for them to live in.
 */
export const MobileCardView: Story = {
  globals: { viewport: 'mobile' },
  render: () => (
    <div className="space-y-ds-04">
      <p className="text-ds-sm text-surface-fg-muted">
        Below <code>sm</code> (640px) rows render as cards. Filter inputs sit above
        the list.
      </p>
      <DataTable
        columns={columns}
        data={filterData}
        mobileView="card"
        filterable
        filterableColumns={['title', 'status']}
        selectable
        getRowId={(row) => row.id}
        rowClassName={(row) => (row.priority === 'high' ? 'bg-error-3' : undefined)}
      />
    </div>
  ),
}

type Invoice = { id: string; client: string; number: string; amount: number; due: string; status: 'Paid' | 'Due' | 'Overdue' }

const invoices: Invoice[] = [
  { id: 'i1', client: 'Asha Textiles', number: 'INV-1042', amount: 184500, due: '2026-12-04', status: 'Paid' },
  { id: 'i2', client: 'कस्तूरी हस्तशिल्प सहकारी समिति, जयपुर', number: 'INV-1043', amount: 1234567, due: '2026-12-18', status: 'Due' },
  { id: 'i3', client: 'North Ridge Hospitality and Resorts Private Limited', number: 'INV-1044', amount: 48200, due: '2026-11-30', status: 'Overdue' },
  { id: 'i4', client: 'Meru Foods', number: 'INV-1045', amount: 9900, due: '2027-01-09', status: 'Due' },
  { id: 'i5', client: 'Lotus Clinics', number: 'INV-1046', amount: 320000, due: '2027-01-15', status: 'Due' },
]

const rupees = (value: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value)
const statusColor = { Paid: 'success', Due: 'neutral', Overdue: 'error' } as const
const sumOfAmounts = ({ table }: { table: TableInstance<Invoice> }) =>
  rupees(table.getFilteredRowModel().rows.reduce((sum, row) => sum + row.original.amount, 0))

const invoiceColumns: ColumnDef<Invoice>[] = [
  { accessorKey: 'client', header: 'Client', footer: 'Total' },
  { accessorKey: 'number', header: 'Number', enableSorting: false },
  {
    accessorKey: 'due',
    header: 'Due date',
    cell: ({ row }) =>
      new Date(row.original.due).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => <Badge size="sm" color={statusColor[row.original.status]}>{row.original.status}</Badge>,
  },
  {
    accessorKey: 'amount',
    header: 'Amount',
    cell: ({ row }) => rupees(row.original.amount),
    footer: sumOfAmounts,
    meta: { align: 'right' },
  },
]

function InvoiceListDemo({ mobileView = 'list' }: { mobileView?: 'choose' | 'list' | 'open' | 'slide' }) {
  const [rows, setRows] = useState(invoices)
  return (
    <DataTable
      columns={invoiceColumns}
      data={rows}
      getRowId={(row) => row.id}
      mobileView={mobileView}
      sortable
      filterable
      filterableColumns={['client', 'status']}
      globalFilter
      totals
      selectable
      bulkActions={[{ label: 'Archive', icon: <IconArchive />, onClick: () => {} }]}
      editable
      onCellEdit={(rowIndex, columnId, value) =>
        setRows(rows.map((row, i) => (i === rowIndex ? { ...row, [columnId]: columnId === 'amount' ? Number(value) : value } : row)))
      }
    />
  )
}

/**
 * `mobileView="list"` below the `sm` breakpoint: one row each, with the name, one
 * value on the right and small details below. Sorting and filters move into a
 * panel, and Select shows the checkboxes. Wider screens keep the table.
 */
export const MobileListView: Story = {
  globals: { viewport: 'mobile' },
  render: () => <InvoiceListDemo />,
}

/** A tap on a row opens its details. */
export const MobileListDetails: Story = {
  globals: { viewport: 'mobile' },
  // The test runner ignores the global above and takes the size from here.
  parameters: {
    viewport: {
      defaultViewport: 'phone390',
      options: { phone390: { name: 'Phone 390', styles: { width: '390px', height: '760px' } } },
    },
  },
  render: () => (
    <DataTable
      columns={invoiceColumns}
      data={invoices}
      getRowId={(row) => row.id}
      mobileView="list"
      sortable
      expandable
      renderExpanded={(row) => <p className="text-body-sm">Sent to {row.client} with 15 days to pay.</p>}
      paginated
      pageSize={3}
    />
  ),
  play: async ({ canvasElement }) => {
    const row = await within(canvasElement).findByRole('button', { name: 'Asha Textiles' })
    await userEvent.tab()
    await userEvent.tab()
    await expect(row).toHaveFocus()
    await expect(getComputedStyle(row).outlineStyle).toBe('solid')
  },
}

/** The total ends where the figures of the rows end, whatever stands after them. */
export const MobileListTotals: Story = {
  name: 'Test: the total of a list lines up with the rows',
  globals: { viewport: 'mobile' },
  parameters: MobileListDetails.parameters,
  render: () => {
    const details = { expandable: true, renderExpanded: () => <p>15 days to pay</p> }
    const menu: ColumnDef<(typeof invoices)[number]> = {
      id: 'menu',
      header: '',
      cell: () => <IconButton size="sm" variant="ghost" aria-label="More" icon={<IconArchive />} />,
      meta: { mobile: 'action' },
    }
    return (
      <div className="grid gap-ds-07">
        {[
          {},
          { editable: true, onCellEdit: () => {} },
          details,
          { ...details, onRowClick: () => {} },
          { ...details, editable: true, onCellEdit: () => {}, onRowClick: () => {}, columns: [...invoiceColumns, menu] },
        ].map((props, i) => (
          <DataTable key={i} columns={invoiceColumns} data={invoices.slice(0, 2)} mobileView="list" totals {...props} />
        ))}
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const totals = [...canvasElement.querySelectorAll('dd')]
    await expect(totals).toHaveLength(5)
    for (const total of totals) {
      const rows = total.closest('dl')!.parentElement!.parentElement!.parentElement!.querySelectorAll('[id$="-value"]')
      await expect(rows).toHaveLength(2)
      for (const row of rows) await expect(row.getBoundingClientRect().right).toBeCloseTo(total.getBoundingClientRect().right, 0)
    }
  },
}

/** The chosen mark on picked rows of a list. The ticked box needs no second tick. */
export const MobileListMarks: Story = {
  name: 'Test: picked rows of a list show the chosen mark',
  globals: { viewport: 'mobile' },
  parameters: MobileListDetails.parameters,
  render: () => (
    <div className="grid gap-ds-07">
      {(['icon', 'block', 'dot', 'tick'] as const).map((mark) => (
        <DataTable
          key={mark}
          columns={invoiceColumns}
          data={invoices.slice(0, 4)}
          getRowId={(row) => row.id}
          mobileView="list"
          selectable
          selectedMark={mark}
          selectedColor={mark === 'dot' ? 'accent' : undefined}
          selectedIds={new Set(['i2', 'i3'])}
        />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const list of canvasElement.querySelectorAll('[data-selected-mark]')) {
      const mark = list.getAttribute('data-selected-mark')
      const rows = [...list.querySelectorAll('li:has([data-row-name])')]
      // The mark stands at the end of this box, so the box ends with a short name, not at the amount.
      await expect(rows[0]!.querySelector('[data-row-name]')!.getBoundingClientRect().width).toBeLessThan(110)
      await expect(rows).toHaveLength(4)
      const [notPicked, picked] = rows.map((row) => getComputedStyle(row.querySelector('[data-row-name]')!).color)
      await expect(picked === notPicked).toBe(mark !== 'dot')
      for (const [index, row] of rows.entries()) {
        const picked = index === 1 || index === 2
        const name = row.querySelector('[data-row-name]')!
        const fill = getComputedStyle(row).backgroundImage
        await expect(row.getAttribute('data-state') === 'selected').toBe(picked)
        await expect(getComputedStyle(name).webkitTextStrokeWidth !== '0px').toBe(picked)
        await expect(getComputedStyle(name, '::before').content !== 'none', `${mark} row ${index} dot`).toBe(picked && mark === 'dot')
        await expect(/gradient/.test(fill) && !/, 0\)|\/ 0\)/.test(fill), `${mark} row ${index} fill`).toBe(picked && mark === 'block')
        await expect(getComputedStyle(row).boxShadow).toBe('none')
      }
    }
  },
}

const manyInvoices = Array.from({ length: 5000 }, (_, i) => ({ ...invoices[i % 5], id: `m${i}`, number: `INV-${i + 1}` }))

/** Only the rows in view are drawn. */
export const MobileListVirtualized: Story = {
  globals: { viewport: 'mobile' },
  render: () => (
    <DataTable columns={invoiceColumns} data={manyInvoices} getRowId={(row) => row.id} mobileView="list" virtualRows maxHeight={480} globalFilter totals />
  ),
}

export const MobileListLoading: Story = {
  globals: { viewport: 'mobile' },
  render: () => <DataTable columns={invoiceColumns} data={[]} mobileView="list" loading sortable globalFilter />,
}

export const MobileListEmpty: Story = {
  globals: { viewport: 'mobile' },
  render: () => <DataTable columns={invoiceColumns} data={[]} mobileView="list" sortable globalFilter noResultsText="No invoices yet." />,
}

/**
 * `mobileView="slide"`: the whole table. The name stays while the rest slides
 * sideways. For comparing many figures.
 */
export const MobileSlideView: Story = {
  globals: { viewport: 'mobile' },
  render: () => <InvoiceListDemo mobileView="slide" />,
}

/**
 * `mobileView="choose"`: the name and one or two columns, with arrows and a menu
 * to change them. For comparing one figure down the rows.
 */
export const MobileChooseView: Story = {
  globals: { viewport: 'mobile' },
  render: () => <InvoiceListDemo mobileView="choose" />,
}

/**
 * `mobileView="open"`: the name and the value. A tap opens the rest of the row in
 * place. For reading a few rows in full.
 */
export const MobileOpenView: Story = {
  globals: { viewport: 'mobile' },
  render: () => <InvoiceListDemo mobileView="open" />,
}

/** On a small phone the name gives way first, so the Edit button stays on the screen. */
export const MobileChooseNarrow: Story = {
  name: 'Test: choose keeps Edit on a small screen',
  globals: { viewport: 'mobile' },
  parameters: {
    viewport: {
      defaultViewport: 'phone320',
      options: { phone320: { name: 'Phone 320', styles: { width: '320px', height: '568px' } } },
    },
  },
  render: () => (
    // The story frame is wider than this phone.
    <div style={{ width: 288 }}>
      <DataTable columns={invoiceColumns} data={invoices} getRowId={(row) => row.id} mobileView="choose" selectable editable onCellEdit={() => {}} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const edit = await within(canvasElement).findByRole('button', { name: 'Edit Asha Textiles' })
    const box = canvasElement.querySelector('table')!.parentElement!
    await expect(edit.getBoundingClientRect().right).toBeLessThanOrEqual(box.getBoundingClientRect().right)
  },
}

/** Also with a checkbox, a menu and the arrow beside the name. */
export const MobileOpenNarrow: Story = {
  name: 'Test: open keeps the arrow on a small screen',
  globals: { viewport: 'mobile' },
  parameters: MobileChooseNarrow.parameters,
  render: () => (
    // The story frame is wider than this phone.
    <div style={{ width: 288 }}>
      <DataTable columns={invoiceColumns} data={invoices.map((row) => ({ ...row, amount: 12345678 }))} getRowId={(row) => row.id} mobileView="open" selectable />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const arrow = await within(canvasElement).findByRole('button', { name: 'Details Asha Textiles' })
    const box = canvasElement.querySelector('table')!.parentElement!
    await expect(box.scrollWidth).toBe(box.clientWidth)
    await expect(arrow.getBoundingClientRect().right).toBeLessThanOrEqual(box.getBoundingClientRect().right)
  },
}

/** Scrolled down, every heading is still in front of the rows. */
export const MobileSlideStickyHeader: Story = {
  name: 'Test: the pinned heading stays in front of the rows',
  globals: { viewport: 'mobile' },
  parameters: MobileListDetails.parameters,
  render: () => (
    <div className="grid gap-ds-06">
      <DataTable columns={invoiceColumns} data={manyInvoices.slice(0, 40)} getRowId={(row) => row.id} mobileView="slide" selectable stickyHeader maxHeight={260} />
      <DataTable columns={invoiceColumns} data={manyInvoices} getRowId={(row) => row.id} mobileView="slide" selectable totals stickyHeader virtualRows maxHeight={260} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const table of canvasElement.querySelectorAll('table')) {
      const box = table.parentElement!
      box.scrollTop = 500
      await waitFor(() => expect(box.scrollTop).toBe(500))
      box.scrollIntoView({ block: 'nearest' })
      await waitFor(async () => {
        const heads = [...table.querySelectorAll('thead th')].slice(0, 3)
        await expect(heads).toHaveLength(3)
        for (const head of heads) {
          const { left, top, width, height } = head.getBoundingClientRect()
          const front = document.elementFromPoint(left + Math.min(width, 60) / 2, top + height / 2)
          await expect(head.contains(front), head.textContent ?? '').toBe(true)
        }
      })
    }
  },
}

/** The pinned cells cover the ring of the row, so they draw their own part of it. */
export const MobileSlideFocusRing: Story = {
  name: 'Test: the focus ring of a sliding row goes around the pinned name',
  globals: { viewport: 'mobile' },
  parameters: MobileListDetails.parameters,
  render: () => (
    <DataTable columns={invoiceColumns} data={invoices} getRowId={(row) => row.id} mobileView="slide" selectable onRowClick={() => {}} />
  ),
  play: async ({ canvasElement }) => {
    const row = (await within(canvasElement).findByText('Asha Textiles')).closest('tr')!
    const rings = () => [...row.querySelectorAll('[data-pinned] > [aria-hidden]')].map((ring) => getComputedStyle(ring).display)
    await expect(rings()).toEqual(['none', 'none'])
    // The box in the header, then the row.
    await userEvent.tab()
    await userEvent.tab()
    await expect(row).toHaveFocus()
    await expect(rings()).toEqual(['block', 'block'])
  },
}
