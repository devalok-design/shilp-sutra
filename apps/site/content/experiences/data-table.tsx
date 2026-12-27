'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ColumnDef, RowData } from '@tanstack/react-table'
import { IconCheck, IconReceiptOff, IconTrash } from '@tabler/icons-react'
import { Badge } from '@devalok/shilp-sutra/ui/badge'
import { Button } from '@devalok/shilp-sutra/ui/button'
import { DataTable } from '@devalok/shilp-sutra/ui/data-table'
import { Switch } from '@devalok/shilp-sutra/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@devalok/shilp-sutra/ui/table'
import { toast } from '@devalok/shilp-sutra/ui/toast'
import { Toaster } from '@devalok/shilp-sutra/ui/toaster'
import { EmptyState } from '@devalok/shilp-sutra/composed/empty-state'
import { FramedDemo } from '@/components/workbench/framed-demo'
import { Workbench, useTry, type DemoProps } from '@/components/workbench/workbench'
import type { TryField, TryValues } from '@/lib/try-fields'
import { Choose, SectionTitle } from './choose'

export const fields: TryField[] = [
  {
    key: 'state',
    label: 'The data is',
    type: 'choice',
    default: 'here',
    options: [
      { id: 'here', text: 'Here' },
      { id: 'loading', text: 'Loading' },
      { id: 'empty', text: 'Empty' },
    ],
  },
  {
    key: 'many',
    label: '200 rows, shown as',
    type: 'choice',
    default: 'pages',
    options: [
      { id: 'pages', text: 'Pages' },
      { id: 'box', text: 'Scroll box' },
    ],
  },
  {
    key: 'phone',
    label: 'On a phone',
    type: 'choice',
    default: 'table',
    options: [
      { id: 'table', text: 'Table' },
      { id: 'card', text: 'Cards' },
    ],
  },
  { key: 'sort', label: 'Sort', type: 'switch', default: true },
  { key: 'search', label: 'Search everything', type: 'switch', default: false },
  { key: 'filter', label: 'Filter two columns', type: 'switch', default: false },
  { key: 'select', label: 'Select rows and act on them', type: 'switch', default: false },
  { key: 'edit', label: 'Edit in the table', type: 'switch', default: false },
  { key: 'open', label: 'Open a row for more', type: 'switch', default: false },
  { key: 'pin', label: 'Keep the first column in view', type: 'switch', default: false },
  { key: 'tools', label: 'Columns, density and export', type: 'switch', default: false },
]

// DataTable reads this, but its types do not have it yet.
declare module '@tanstack/react-table' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    enableEditing?: boolean
  }
}

type Status = 'paid' | 'sent' | 'late'
type Invoice = { id: string; client: string; project: string; status: Status; due: string; amount: number }

const CLIENTS = ['Asha Textiles', 'Bharat Tools', 'Chitra Films', 'Deepam Foods', 'Ekta Clinics', 'Falgun Press', 'Ganga Travels']
const PROJECTS = ['Packaging', 'Website', 'Brand identity', 'Annual report', 'Signage']
const STATUSES: Status[] = ['paid', 'sent', 'paid', 'late', 'paid', 'sent']
const STATUS: Record<Status, { label: string; color: 'success' | 'neutral' | 'error' }> = {
  paid: { label: 'Paid', color: 'success' },
  sent: { label: 'Sent', color: 'neutral' },
  late: { label: 'Late', color: 'error' },
}

/** The same rows on every visit, so that a shared link shows what its sender saw. */
function makeInvoices(count: number): Invoice[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `INV-${1200 - i}`,
    client: CLIENTS[(i * 5) % CLIENTS.length],
    project: PROJECTS[(i * 3 + 1) % PROJECTS.length],
    status: STATUSES[(i * 7) % STATUSES.length],
    due: new Date(Date.UTC(2027, 0, 28 - i * 2)).toISOString().slice(0, 10),
    amount: 18000 + ((i * 7919) % 97) * 2750,
  }))
}

const INVOICES = makeInvoices(200)
const NONE: Invoice[] = []

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const dayText = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

const columns: ColumnDef<Invoice>[] = [
  { accessorKey: 'client', header: 'Client' },
  { accessorKey: 'id', header: 'Invoice', meta: { enableEditing: false } },
  { accessorKey: 'project', header: 'Project' },
  {
    accessorKey: 'status',
    header: 'Status',
    meta: { enableEditing: false },
    cell: ({ row }) => (
      <Badge variant="soft" size="sm" color={STATUS[row.original.status].color}>
        {STATUS[row.original.status].label}
      </Badge>
    ),
  },
  {
    accessorKey: 'due',
    header: 'Due',
    meta: { enableEditing: false },
    cell: ({ row }) => <span className="whitespace-nowrap">{dayText.format(new Date(row.original.due))}</span>,
  },
  {
    accessorKey: 'amount',
    header: 'Amount',
    meta: { align: 'right', enableEditing: false },
    cell: ({ row }) => <span className="tabular-nums">{money.format(row.original.amount)}</span>,
  },
]

export function DataTableDemo({ values: v, report }: DemoProps) {
  const [rows, setRows] = useState(INVOICES)
  const pages = v.many === 'pages'

  const remove = (gone: Invoice[]) => {
    const before = rows
    const ids = new Set(gone.map((r) => r.id))
    setRows((list) => list.filter((r) => !ids.has(r.id)))
    report({ name: 'bulkActions', detail: `Delete, ${gone.length} rows` })
    toast.undo(gone.length === 1 ? '1 invoice deleted' : `${gone.length} invoices deleted`, {
      onUndo: () => {
        setRows(before)
        report({ name: 'onUndo', detail: 'the rows are back' })
      },
    })
  }

  return (
    <>
      <DataTable
        // A table keeps its page and its picked rows; these settings start it again.
        key={`${v.many}-${v.select}-${v.pin}`}
        columns={columns}
        data={v.state === 'empty' ? NONE : rows}
        loading={v.state === 'loading'}
        getRowId={(row) => row.id}
        emptyState={
          <EmptyState
            icon={<IconReceiptOff />}
            title="No invoices yet"
            description="The first one you send shows up here."
            action={
              <Button variant="soft" onClick={() => report({ name: 'onClick', detail: 'New invoice' })}>
                New invoice
              </Button>
            }
          />
        }
        sortable={v.sort === true}
        globalFilter={v.search === true}
        filterable={v.filter === true}
        filterableColumns={['client', 'project']}
        paginated={pages}
        pageSize={10}
        virtualRows={!pages}
        maxHeight={pages ? undefined : 480}
        stickyHeader={!pages}
        mobileView={v.phone === 'card' ? 'card' : 'table'}
        columnPinning={v.pin ? { left: ['client'] } : undefined}
        toolbar={v.tools === true}
        editable={v.edit === true}
        onCellEdit={(rowIndex, columnId, value) => {
          setRows((list) => list.map((r, i) => (i === rowIndex ? { ...r, [columnId]: value } : r)))
          report({ name: 'onCellEdit', detail: `(${rowIndex}, "${columnId}", ${JSON.stringify(value)})` })
        }}
        expandable={v.open === true}
        renderExpanded={(row) => (
          <p className="text-ds-md text-surface-fg">
            {row.project} for {row.client}, {money.format(row.amount)}, due on {dayText.format(new Date(row.due))}.
          </p>
        )}
        selectable={v.select === true}
        onSelectionChange={(picked) => report({ name: 'onSelectionChange', detail: picked.length === 1 ? '1 row' : `${picked.length} rows` })}
        bulkActionsPosition="inline"
        bulkActions={
          v.select
            ? [
                {
                  label: 'Mark as paid',
                  icon: IconCheck,
                  onClick: (picked) => {
                    const ids = new Set(picked.map((r) => r.id))
                    setRows((list) => list.map((r) => (ids.has(r.id) ? { ...r, status: 'paid' } : r)))
                    report({ name: 'bulkActions', detail: `Mark as paid, ${picked.length} rows` })
                  },
                },
                { label: 'Delete', icon: IconTrash, color: 'error', onClick: remove },
              ]
            : undefined
        }
      />
      <Toaster />
    </>
  )
}

export function code(v: TryValues): string {
  const data = v.state === 'empty' ? '[]' : 'invoices'
  const props = [
    'columns={columns}',
    `data={${data}}`,
    'getRowId={(row) => row.id}',
    v.state === 'loading' && 'loading',
    v.state === 'empty' && 'emptyState={<EmptyState title="No invoices yet" />}',
    v.sort && 'sortable',
    v.search && 'globalFilter',
    v.filter && "filterable\n  filterableColumns={['client', 'project']}",
    v.many === 'pages' ? 'paginated\n  pageSize={10}' : 'virtualRows\n  stickyHeader\n  maxHeight={480}',
    v.select &&
      `selectable
  onSelectionChange={(rows, ids) => setPicked(ids)}
  bulkActionsPosition="inline"
  bulkActions={[
    { label: 'Mark as paid', icon: IconCheck, onClick: markAsPaid },
    { label: 'Delete', icon: IconTrash, color: 'error', onClick: remove },
  ]}`,
    v.edit && 'editable\n  onCellEdit={(rowIndex, columnId, value) => save(rowIndex, columnId, value)}',
    v.open && 'expandable\n  renderExpanded={(row) => <InvoiceDetails invoice={row} />}',
    v.pin && "columnPinning={{ left: ['client'] }}",
    v.tools && 'toolbar',
    v.phone === 'card' && 'mobileView="card"',
  ].filter(Boolean)
  const imports = [
    v.select && "import { IconCheck, IconTrash } from '@tabler/icons-react'",
    "import type { ColumnDef } from '@tanstack/react-table'",
    "import { DataTable } from '@devalok/shilp-sutra/ui/data-table'",
    v.state === 'empty' && "import { EmptyState } from '@devalok/shilp-sutra/composed/empty-state'",
  ].filter(Boolean)
  const locked = v.edit ? ', meta: { enableEditing: false }' : ''
  return `${imports.join('\n')}

const columns: ColumnDef<Invoice>[] = [
  { accessorKey: 'client', header: 'Client' },
  { accessorKey: 'id', header: 'Invoice'${locked} },
  { accessorKey: 'project', header: 'Project' },
  { accessorKey: 'status', header: 'Status'${locked} },
  { accessorKey: 'due', header: 'Due'${locked} },
  { accessorKey: 'amount', header: 'Amount', meta: { align: 'right'${v.edit ? ', enableEditing: false' : ''} } },
]

<DataTable
  ${props.join('\n  ')}
/>`
}

type Sort = { key: keyof Invoice; dir: 'asc' | 'desc' } | null
const PAGE_SIZE = 5
const SERVER_ROWS = makeInvoices(1000)

/** A server that takes most of a second, and can lose a request. */
function answer(page: number, sort: Sort): Invoice[] {
  const rows = sort
    ? [...SERVER_ROWS].sort((a, b) => {
        const [x, y] = [a[sort.key], b[sort.key]]
        return (x < y ? -1 : x > y ? 1 : 0) * (sort.dir === 'asc' ? 1 : -1)
      })
    : SERVER_ROWS
  return rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
}

function address(page: number, sort: Sort) {
  return `/invoices?page=${page}&size=${PAGE_SIZE}${sort ? `&sort=${sort.key}&dir=${sort.dir}` : ''}`
}

const serverColumns = columns.filter((c) => 'accessorKey' in c && c.accessorKey !== 'project')

/** The table asks, the server sorts and cuts the page, and the table shows what comes back. */
function WithServer() {
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState<Sort>(null)
  const [rows, setRows] = useState(() => answer(1, null))
  const [status, setStatus] = useState<'done' | 'loading' | 'failed'>('done')
  const [fail, setFail] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const ask = useCallback((nextPage: number, nextSort: Sort, lose: boolean) => {
    setPage(nextPage)
    setSort(nextSort)
    setStatus('loading')
    // A later request replaces an earlier one that is still on its way.
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      if (lose) return setStatus('failed')
      setRows(answer(nextPage, nextSort))
      setStatus('done')
    }, 700)
  }, [])

  const pagination = useMemo(
    () => ({ page, pageSize: PAGE_SIZE, total: SERVER_ROWS.length, onPageChange: (p: number) => ask(p, sort, fail) }),
    [ask, fail, page, sort],
  )

  return (
    <div className="flex flex-col gap-ds-05">
      <div className="flex flex-wrap items-center justify-between gap-x-ds-06 gap-y-ds-03">
        <p className="font-mono text-ds-sm text-surface-fg wrap-anywhere">
          <span className="font-semibold">GET</span> {address(page, sort)}
        </p>
        <div className="flex min-h-11 items-center gap-ds-04 sm:min-h-9">
          <label htmlFor="server-fails" className="text-ds-md text-surface-fg">
            The next request fails
          </label>
          <Switch id="server-fails" size="sm" checked={fail} onCheckedChange={setFail} />
        </div>
      </div>
      <p role="status" className="min-h-6 text-ds-md text-surface-fg">
        {status === 'loading' && 'Waiting for the server.'}
        {status === 'done' && `Page ${page} of ${SERVER_ROWS.length / PAGE_SIZE}. The browser holds ${rows.length} rows of ${SERVER_ROWS.length.toLocaleString('en-IN')}.`}
        {status === 'failed' && 'That page did not load. Your place is kept.'}
      </p>
      {status === 'failed' ? (
        <EmptyState
          title="The invoices did not load"
          description="Check your connection, then try again."
          action={
            <Button
              variant="soft"
              onClick={() => {
                setFail(false)
                ask(page, sort, false)
              }}
            >
              Try again
            </Button>
          }
        />
      ) : (
        <DataTable
          columns={serverColumns}
          data={rows}
          getRowId={(row) => row.id}
          loading={status === 'loading'}
          sortable
          onSort={(key, dir) => ask(1, dir ? { key: key as keyof Invoice, dir } : null, fail)}
          pagination={pagination}
          pageSize={PAGE_SIZE}
        />
      )}
    </div>
  )
}

const WORK: { job: string; browser: string; server: string }[] = [
  { job: 'Sort', browser: 'sortable', server: 'sortable with onSort' },
  { job: 'Pages', browser: 'paginated', server: 'pagination' },
  { job: 'Search and filters', browser: 'globalFilter, filterable', server: 'Your own field above the table' },
  { job: 'Export', browser: 'toolbar', server: 'toolbar with onExport' },
]

export function DataTableExperience() {
  const { values, set, load } = useTry(fields)
  const show = (next: TryValues) => () => {
    load(next)
    document.getElementById('preview')?.scrollIntoView()
  }
  const setUp = (next: TryValues, name: string) => (
    <Button variant="soft" size="sm" aria-label={`Set it up: ${name}`} onClick={show(next)}>
      Set it up
    </Button>
  )
  const link = (href: string, name: string) => (
    <Button asChild variant="soft" size="sm">
      <a href={href}>Go to {name}</a>
    </Button>
  )

  return (
    <div className="mb-ds-09 flex flex-col gap-ds-09">
      <section aria-labelledby="preview" className="flex flex-col gap-ds-05">
        <SectionTitle id="preview">Try it</SectionTitle>
        <p className="max-w-prose text-body-md text-surface-fg-muted">
          200 invoices. Switch on what your table needs.
        </p>
        <Workbench
          slug="data-table"
          title="DataTable"
          fields={fields}
          values={values}
          onChange={set}
          onReset={() => load({})}
          Demo={DataTableDemo}
          code={code}
          hears="Select rows, act on them or edit a cell, and what your code gets is listed here."
          wide
        />
      </section>

      <section aria-labelledby="which-one" className="flex flex-col gap-ds-04">
        <SectionTitle id="which-one">What people do with it</SectionTitle>
        <Choose
          label="Which setup to start from"
          rows={[
            {
              need: 'Find one row among many',
              use: 'Sort, search and pages',
              why: 'Search looks in every column.',
              action: setUp({ search: true }, 'find one row'),
            },
            {
              need: 'Compare numbers across many columns',
              use: 'A first column that stays, in a scroll box',
              why: 'The name stays in view while the numbers scroll.',
              action: setUp({ many: 'box', pin: true }, 'compare numbers'),
            },
            {
              need: 'Clear a pile of work',
              use: 'Select rows and act on them',
              why: 'One action for many rows, and Undo after it.',
              action: setUp({ select: true, filter: true }, 'act on many rows'),
            },
            {
              need: 'Correct small mistakes',
              use: 'Edit in the table',
              why: 'Double-click a cell. The keyboard cannot do that, so give the row an edit form too.',
              action: setUp({ edit: true }, 'edit cells'),
            },
            {
              need: 'A few rows that nobody sorts',
              use: 'Table',
              why: 'Plain rows and cells, without the machinery.',
              action: link('/components/table', 'Table'),
            },
            {
              need: 'A list beside the thing it opens',
              use: 'MasterDetail',
              why: 'The list and the open row are on one screen.',
              action: link('/components/master-detail', 'MasterDetail'),
            },
          ]}
        />
      </section>

      <section aria-labelledby="server" className="flex flex-col gap-ds-05">
        <SectionTitle id="server">When the rows are on a server</SectionTitle>
        <p className="max-w-prose text-body-md text-surface-fg-muted">
          Sort a column or change the page. The table only asks: your server sorts all the rows and sends back one page.
        </p>
        <WithServer />
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Job</TableHead>
              <TableHead>In the browser</TableHead>
              <TableHead>On your server</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {WORK.map((w) => (
              <TableRow key={w.job}>
                <TableCell>{w.job}</TableCell>
                <TableCell className="font-mono text-ds-sm">{w.browser}</TableCell>
                <TableCell className={w.server.startsWith('Your') ? '' : 'font-mono text-ds-sm'}>{w.server}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
    </div>
  )
}

export function DataTableFrame() {
  return <FramedDemo fields={fields} Demo={DataTableDemo} />
}
